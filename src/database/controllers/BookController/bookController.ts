import { useSQLiteContext } from "expo-sqlite";
import { Book, InsertBookPayload } from "../../utils/types";

export default function useBookContext() {
  const db = useSQLiteContext();

  const addBook = async (book: InsertBookPayload) => {
    try {
      const query = `
        INSERT INTO books (title, author, publication_year, synopsis, page_count, image_path, personal_rating, public_rating)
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

      console.log(
        `✨ Book successfully inserted with local ID: ${result.lastInsertRowId}`,
      );
      return { result: true, book_id: result.lastInsertRowId };
    } catch (error) {
      console.error("❌ Controller error during addBook execution:", error);
      return { result: false };
    }
  };

  const editBook = async (book: InsertBookPayload) => {
    try {
      if (book.id) {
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
          console.warn(`⚠️ No book found with ID: ${book.id}`);
          return { result: false };
        }

        console.log(`✨ Book successfully updated with ID: ${book.id}`);

        return { result: true, book_id: book.id };
      }
      throw "Book id was not found";
    } catch (error) {
      console.error("❌ Controller error during editBook execution:", error);
      return { result: false };
    }
  };

  const fetchBooks = async (): Promise<Book[]> => {
    try {
      const query = `
        SELECT
            books.*,
            JSON_GROUP_ARRAY(
                JSON_OBJECT(
                    '_id', genres.id,
                    'value', genres.name
                )
            ) AS genres
        FROM books
        LEFT JOIN book_genres
            ON books.id = book_genres.book_id
        LEFT JOIN genres
            ON book_genres.genre_id = genres.id
        GROUP BY books.id
        ORDER BY books.id DESC;
      `;

      const rows = await db.getAllAsync<Book>(query);
      return rows;
    } catch (error) {
      console.error("❌ Controller error during fetchBooks execution:", error);
      return [];
    }
  };

  const fetchBookById = async (book_id: number): Promise<Book | null> => {
    try {
      const query = `
          SELECT
            books.*,
            JSON_GROUP_ARRAY(
                JSON_OBJECT(
                    '_id', genres.id,
                    'value', genres.name
                )
            ) AS genres
          FROM books
          LEFT JOIN book_genres
            ON books.id = book_genres.book_id
          LEFT JOIN genres
            ON book_genres.genre_id = genres.id
          WHERE books.id = ?
          GROUP BY books.id;
      `;

      const rows = await db.getAllAsync<Book>(query, [book_id]);
      if (rows) return rows[0];
      else throw `Book with id ${book_id} does not exist on books table`;
    } catch (error) {
      console.error(
        "❌ Controller error during fetchBookById execution:",
        error,
      );
      return null;
    }
  };

  const deleteBook = async (bookId: number) => {
    try {
      const query = `DELETE FROM books WHERE id = ?;`;
      const result = await db.runAsync(query, [bookId]);

      if (result.changes === 0) {
        console.warn(`⚠️ No book record was found matching ID: ${bookId}`);
        return { result: false };
      }

      console.log(`🗑️ Successfully deleted book ID: ${bookId}`);
      return { result: true };
    } catch (error) {
      console.error("❌ Controller error during deleteBook execution:", error);
      return { result: false };
    }
  };

  return { addBook, fetchBooks, deleteBook, fetchBookById, editBook };
}
