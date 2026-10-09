import { useSQLiteContext } from "expo-sqlite";
import { Book, InsertBookPayload } from "../../utils/types";

export default function useBookContext() {
  const db = useSQLiteContext();

  const addBook = async (book: InsertBookPayload) => {
    try {
      const query = `
        INSERT INTO books (title, author, publication_year, synopsis, page_count)
        VALUES (?, ?, ?, ?, ?);
      `;

      const result = await db.runAsync(query, [
        book.title ?? null,
        book.author ?? null,
        book.publicationYear ?? null,
        book.synopsis ?? null,
        book.pageCount ?? null,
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
GROUP BY books.id;
      `;

      const rows = await db.getAllAsync<Book>(query);
      return rows;
    } catch (error) {
      console.error("❌ Controller error during fetchBooks execution:", error);
      return [];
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

  return { addBook, fetchBooks, deleteBook };
}
