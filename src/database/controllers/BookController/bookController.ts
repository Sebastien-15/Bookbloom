import { useSQLiteContext } from "expo-sqlite";
import {
  Book,
  BookFilters,
  BookSearchOptions,
  Genre,
  InsertBookPayload,
  ReadingEntry,
  SortOption,
} from "../../utils/types";
import { deleteBookCover } from "../../../../utils/saveBookCover";

export default function useBookContext() {
  const db = useSQLiteContext();

  const SORT_COLUMNS: Record<SortOption, string> = {
    "Recently Added": "books.id",
    Title: "books.title",
    Author: "books.author",
    Rating: "books.personal_rating",
    "Page Count": "books.page_count",
  };

  type FilterDefinition = {
    build: (value: unknown) => {
      sql: string;
      params: (string | number)[];
    } | null;
  };

  const FILTERS: Partial<Record<keyof BookFilters, FilterDefinition>> = {
    search: {
      build: (value) => {
        if (typeof value !== "string" || !value.trim()) return null;

        return {
          sql: "(books.title LIKE ? OR books.author LIKE ?)",
          params: [`%${value.trim()}%`, `%${value.trim()}%`],
        };
      },
    },

    genreIds: {
      build: (value) => {
        if (!Array.isArray(value) || value.length === 0) return null;

        const ids = [
          ...new Set(
            value.filter(
              (id): id is number =>
                typeof id === "number" && Number.isInteger(id),
            ),
          ),
        ];

        if (ids.length === 0) return null;

        return {
          sql: `(
            SELECT COUNT(DISTINCT bg.genre_id)
            FROM book_genres bg
            WHERE bg.book_id = books.id
              AND bg.genre_id IN (${ids.map(() => "?").join(", ")})
          ) = ?`,
          params: [...ids, ids.length],
        };
      },
    },

    minPageCount: {
      build: (value) => {
        if (typeof value !== "number" || !Number.isFinite(value)) {
          return null;
        }

        return {
          sql: "books.page_count >= ?",
          params: [value],
        };
      },
    },

    maxPageCount: {
      build: (value) => {
        if (typeof value !== "number" || !Number.isFinite(value)) {
          return null;
        }

        return {
          sql: "books.page_count <= ?",
          params: [value],
        };
      },
    },
    personalRatings: {
      build: (value) => {
        if (!Array.isArray(value) || value.length === 0) return null;

        const ratings = [
          ...new Set(
            value.filter(
              (rating): rating is number =>
                typeof rating === "number" &&
                Number.isFinite(rating) &&
                Number.isInteger(rating) &&
                rating >= 0 &&
                rating <= 5,
            ),
          ),
        ];

        if (ratings.length === 0) return null;

        return {
          sql: `(${ratings
            .map(() => "books.personal_rating BETWEEN ? AND ?")
            .join(" OR ")})`,
          params: ratings.flatMap((rating) => [rating, rating + 0.99]),
        };
      },
    },

    publicRatings: {
      build: (value) => {
        if (!Array.isArray(value) || value.length === 0) return null;

        const ratings = [
          ...new Set(
            value.filter(
              (rating): rating is number =>
                typeof rating === "number" &&
                Number.isFinite(rating) &&
                Number.isInteger(rating) &&
                rating >= 0 &&
                rating <= 5,
            ),
          ),
        ];

        if (ratings.length === 0) return null;

        return {
          sql: `(${ratings
            .map(() => "books.public_rating BETWEEN ? AND ?")
            .join(" OR ")})`,
          params: ratings.flatMap((rating) => [rating, rating + 0.99]),
        };
      },
    },
  };

  /**
   * Parse a JSON array returned by SQLite.
   */
  const parseJsonArray = <T>(value: unknown): T[] => {
    if (Array.isArray(value)) {
      return value as T[];
    }

    if (typeof value === "string") {
      try {
        const parsed: unknown = JSON.parse(value);
        return Array.isArray(parsed) ? (parsed as T[]) : [];
      } catch {
        return [];
      }
    }

    return [];
  };

  /**
   * Convert a SQLite result row into a Book instance.
   */
  const mapRowToBook = (row: any): Book => {
    const genres = parseJsonArray<Genre>(row.genres);
    const readingEntries = parseJsonArray<ReadingEntry>(row.readingEntries);

    return new Book(
      row.id,
      row.title,
      row.author,
      row.publication_year,
      row.synopsis,
      row.page_count,
      row.bookshelfId ?? null,
      row.image_path,
      row.public_rating,
      row.personal_rating,
      genres,
      readingEntries,
      row.registration_date,
    );
  };

  /**
   * Fetch book information, genres, and reading history.
   *
   * Correlated subqueries prevent genres and reading entries
   * from multiplying each other in the result.
   */
  const BOOK_SELECT = `
    SELECT
      books.*,

      (
        SELECT bookshelf_id
        FROM books_on_bookshelf
        WHERE book_id = books.id
        ORDER BY entry_id ASC
        LIMIT 1
    ) AS bookshelfId,

      COALESCE(
        (
          SELECT JSON_GROUP_ARRAY(
            JSON_OBJECT(
              '_id', genres.id,
              'value', genres.name
            )
          )
          FROM book_genres
          INNER JOIN genres
            ON genres.id = book_genres.genre_id
          WHERE book_genres.book_id = books.id
        ),
        JSON_ARRAY()
      ) AS genres,

      COALESCE(
        (
          SELECT JSON_GROUP_ARRAY(
            JSON_OBJECT(
              'id', rh.id,
              'book_id', rh.book_id,
              'start_time', rh.start_time,
              'end_time', rh.end_time,
              'status', rh.status
            )
          )
          FROM reading_history rh
          WHERE rh.book_id = books.id
        ),
        JSON_ARRAY()
      ) AS readingEntries

    FROM books
  `;

  const fetchBooks = async (
    options: BookSearchOptions = {},
  ): Promise<Book[]> => {
    try {
      const {
        sortBy = "Recently Added",
        order = "Descending",
        filters = {},
      } = options;

      const conditions: string[] = [];
      const params: (string | number)[] = [];

      for (const [key, value] of Object.entries(filters)) {
        const definition = FILTERS[key as keyof BookFilters];
        if (!definition) continue;

        const condition = definition.build(value);
        if (!condition) continue;

        conditions.push(condition.sql);
        params.push(...condition.params);
      }

      const whereClause =
        conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

      const sortColumn = SORT_COLUMNS[sortBy] ?? "books.id";
      const sortDirection = order === "Ascending" ? "ASC" : "DESC";

      const query = `
        ${BOOK_SELECT}
        ${whereClause}
        ORDER BY ${sortColumn} ${sortDirection};
      `;

      const rows = await db.getAllAsync<any>(query, ...params);

      return rows.map(mapRowToBook);
    } catch (error) {
      console.error("Error during fetchBooks execution:", error);
      return [];
    }
  };

  const fetchBookById = async (bookId: number): Promise<Book | null> => {
    try {
      const query = `
        ${BOOK_SELECT}
        WHERE books.id = ?;
      `;

      const row = await db.getFirstAsync<any>(query, bookId);

      if (!row) {
        console.warn(`No book found with ID: ${bookId}`);
        return null;
      }

      return mapRowToBook(row);
    } catch (error) {
      console.error("Error during fetchBookById execution:", error);
      return null;
    }
  };

  /**
   * Fetch the top 3 recommended books based on genre similarity.
   *
   * Uses Jaccard similarity:
   * matching genres / total unique genres across both books.
   *
   * Public rating is used as the secondary sorting criterion.
   */
  const fetchRecommendedBooks = async (bookId: number): Promise<Book[]> => {
    try {
      const query = `
        WITH source_genres AS (
          SELECT DISTINCT genre_id
          FROM book_genres
          WHERE book_id = ?
        ),

        source_genre_count AS (
          SELECT COUNT(*) AS total
          FROM source_genres
        ),

        candidate_scores AS (
          SELECT
            bg.book_id,

            COUNT(DISTINCT bg.genre_id) AS matching_genres,

            (
              SELECT COUNT(DISTINCT candidate_bg.genre_id)
              FROM book_genres candidate_bg
              WHERE candidate_bg.book_id = bg.book_id
            ) AS candidate_genre_count

          FROM book_genres bg

          INNER JOIN source_genres sg
            ON sg.genre_id = bg.genre_id

          WHERE bg.book_id != ?

          GROUP BY bg.book_id
        ),

        ranked_books AS (
          SELECT
            book_id,

            CAST(matching_genres AS REAL) /
            NULLIF(
              (
                SELECT total
                FROM source_genre_count
              ) + candidate_genre_count - matching_genres,
              0
            ) AS similarity

          FROM candidate_scores
        )

        SELECT
          books.*,

          ranked_books.similarity,

          COALESCE(
            (
              SELECT JSON_GROUP_ARRAY(
                JSON_OBJECT(
                  '_id', genres.id,
                  'value', genres.name
                )
              )
              FROM book_genres
              INNER JOIN genres
                ON genres.id = book_genres.genre_id
              WHERE book_genres.book_id = books.id
            ),
            JSON_ARRAY()
          ) AS genres,

          COALESCE(
            (
              SELECT JSON_GROUP_ARRAY(
                JSON_OBJECT(
                  'id', rh.id,
                  'book_id', rh.book_id,
                  'start_time', rh.start_time,
                  'end_time', rh.end_time,
                  'status', rh.status
                )
              )
              FROM reading_history rh
              WHERE rh.book_id = books.id
            ),
            JSON_ARRAY()
          ) AS readingEntries

        FROM books

        INNER JOIN ranked_books
          ON ranked_books.book_id = books.id

        ORDER BY
          ranked_books.similarity DESC,

          CASE
            WHEN TRIM(COALESCE(books.public_rating, '')) = ''
              THEN -1
            ELSE CAST(books.public_rating AS REAL)
          END DESC,

          books.id ASC

        LIMIT 3;
      `;

      const rows = await db.getAllAsync<any>(query, bookId, bookId);

      return rows.map(mapRowToBook);
    } catch (error) {
      console.error("Error during fetchRecommendedBooks execution:", error);

      return [];
    }
  };

  const addBook = async (book: InsertBookPayload) => {
    try {
      const query = `
        INSERT INTO books (
          title,
          author,
          publication_year,
          synopsis,
          page_count,
          image_path,
          personal_rating,
          public_rating
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?);
      `;

      const result = await db.runAsync(query, [
        book.title ?? null,
        book.author ?? null,
        book.publicationYear ?? null,
        book.synopsis ?? null,
        book.pageCount ?? null,
        book.image_path ?? null,
        book.personal_rating ?? null,
        book.public_rating ?? null,
      ]);

      return {
        result: true,
        book_id: result.lastInsertRowId,
      };
    } catch (error) {
      console.error("Error during addBook execution:", error);
      return { result: false };
    }
  };

  const editBook = async (book: InsertBookPayload) => {
    try {
      if (book.id == null) {
        throw new Error("Book ID was not provided");
      }

      const query = `
        UPDATE books
        SET
          title = ?,
          author = ?,
          publication_year = ?,
          synopsis = ?,
          page_count = ?,
          image_path = ?,
          public_rating = ?,
          personal_rating = ?
        WHERE id = ?;
      `;

      const result = await db.runAsync(query, [
        book.title ?? null,
        book.author ?? null,
        book.publicationYear ?? null,
        book.synopsis ?? null,
        book.pageCount ?? null,
        book.image_path ?? null,
        book.public_rating ?? null,
        book.personal_rating ?? null,
        book.id,
      ]);

      if (result.changes === 0) {
        console.warn(`No book found with ID: ${book.id}`);
        return { result: false };
      }

      return {
        result: true,
        book_id: book.id,
      };
    } catch (error) {
      console.error("Error during editBook execution:", error);
      return { result: false };
    }
  };

  const deleteBook = async (bookId: number) => {
    try {
      await fetchBookById(bookId).then((res) => {
        res?.image_path && deleteBookCover(res?.image_path);
      });

      const result = await db.runAsync("DELETE FROM books WHERE id = ?;", [
        bookId,
      ]);

      if (result.changes === 0) {
        console.warn(`No book found with ID: ${bookId}`);
        return { result: false };
      }

      return { result: true };
    } catch (error) {
      console.error("Error during deleteBook execution:", error);
      return { result: false };
    }
  };

  const deleteMultipleBooks = async (
    book_ids: number[],
  ): Promise<{ result: boolean }> => {
    try {
      if (book_ids.length === 0) return { result: false };

      await db.withTransactionAsync(async () => {
        for (const book_id of book_ids) {
          await fetchBookById(book_id).then((res) => {
            res?.image_path && deleteBookCover(res?.image_path);
          });
          const result = await db.runAsync(`DELETE FROM books WHERE id = ?`, [
            book_id,
          ]);

          if (result.changes === 0) {
            throw new Error(`Book with ID ${book_id} was not found.`);
          }
        }
      });

      console.log(`🗑️ Successfully deleted ${book_ids.length} books`);

      return { result: true };
    } catch (error) {
      console.error(
        "❌ Controller error during deleteMultipleBooks execution:",
        error,
      );

      return { result: false };
    }
  };

  /**
   * Add a reading-history entry.
   *
   * The generated status column is calculated by SQLite.
   * Do not insert status manually.
   */
  const addReadingEntry = async (
    entry: Omit<ReadingEntry, "id" | "status">,
  ): Promise<{ result: boolean; entry_id?: number }> => {
    try {
      const query = `
        INSERT INTO reading_history (
          book_id,
          start_time,
          end_time
        )
        VALUES (?, ?, ?);
      `;

      const result = await db.runAsync(query, [
        entry.book_id,
        entry.start_time ?? null,
        entry.end_time ?? null,
      ]);

      return {
        result: true,
        entry_id: result.lastInsertRowId,
      };
    } catch (error) {
      console.error("Error adding reading entry:", error);
      return { result: false };
    }
  };

  /**
   * Modify an existing reading-history entry.
   *
   * SQLite automatically recalculates status when dates change.
   */
  const modifyReadingEntry = async (
    entry: ReadingEntry,
  ): Promise<{ result: boolean }> => {
    try {
      if (entry.id == null) {
        console.warn("Cannot modify a reading entry without an ID.");
        return { result: false };
      }

      const query = `
        UPDATE reading_history
        SET
          start_time = ?,
          end_time = ?
        WHERE id = ?
          AND book_id = ?;
      `;

      const result = await db.runAsync(query, [
        entry.start_time ?? null,
        entry.end_time ?? null,
        entry.id,
        entry.book_id,
      ]);

      if (result.changes === 0) {
        console.warn(`No reading entry found with ID: ${entry.id}`);
        return { result: false };
      }

      return { result: true };
    } catch (error) {
      console.error("Error modifying reading entry:", error);
      return { result: false };
    }
  };

  /**
   * Delete a reading-history entry.
   */
  const deleteReadingEntry = async (
    entryId: number,
  ): Promise<{ result: boolean; book_id?: number }> => {
    try {
      // Get the associated book ID so the provider can refresh it.
      const entry = await db.getFirstAsync<{ book_id: number }>(
        "SELECT book_id FROM reading_history WHERE id = ?;",
        entryId,
      );

      if (!entry) {
        console.warn(`No reading entry found with ID: ${entryId}`);
        return { result: false };
      }

      const result = await db.runAsync(
        "DELETE FROM reading_history WHERE id = ?;",
        entryId,
      );

      return {
        result: result.changes > 0,
        book_id: entry.book_id,
      };
    } catch (error) {
      console.error("Error deleting reading entry:", error);
      return { result: false };
    }
  };

  const bookCount = async (): Promise<number> => {
    const result = await db.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) AS count FROM books;",
    );

    return result?.count ?? 0;
  };

  return {
    addBook,
    fetchBooks,
    fetchBookById,
    fetchRecommendedBooks,
    editBook,
    deleteBook,
    deleteMultipleBooks,
    bookCount,
    addReadingEntry,
    modifyReadingEntry,
    deleteReadingEntry,
  };
}
