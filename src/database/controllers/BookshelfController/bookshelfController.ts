import { useSQLiteContext } from "expo-sqlite";
import { Bookshelf } from "../../utils/types";

export default function useBookshelfContext() {
  const db = useSQLiteContext();

  const fetchBookshelves = async (): Promise<{
    result: boolean;
    data: Bookshelf[];
  }> => {
    try {
      const query = `
        SELECT 
          id, 
          name, 
          description
        FROM bookshelf
        ORDER BY id ASC
      `;

      const rows = await db.getAllAsync<{
        id: number;
        name: string;
        description: string;
      }>(query);

      const data = rows.map(
        (row) => new Bookshelf(row.id, row.name, row.description),
      );
      return { result: true, data: data };
    } catch (error) {
      console.error("❌ Controller error during fetchGenres execution:", error);
      return { result: false, data: [] };
    }
  };

  const addBookToBookshelf = async (book_id: number, bookshelf_id: number) => {
    try {
      const query = `
          INSERT INTO book_on_bookshelf (book_id, bookshelf_id)
          VALUES (?, ?);
        `;

      const result = await db.runAsync(query, [book_id, bookshelf_id]);

      console.log(
        `✨ Book successfully on bookshelf inserted with local ID: ${result.lastInsertRowId}`,
      );
      return { result: true };
    } catch (error) {
      console.error(
        "❌ Controller error during addBookToBookshelf execution:",
        error,
      );
      return { result: false };
    }
  };

  const CreateBookshelf = async (bookshelf: Bookshelf) => {
    try {
      const query = `
          INSERT INTO bookshelf (name, description)
          VALUES (?, ?);
        `;

      const result = await db.runAsync(query, [
        bookshelf.value,
        bookshelf.description,
      ]);

      console.log(
        `✨ Bookshelf successfully created with local ID: ${result.lastInsertRowId}`,
      );
      return { result: true };
    } catch (error) {
      console.error(
        "❌ Controller error during CreateBookshelf execution:",
        error,
      );
      return { result: false };
    }
  };

  return { fetchBookshelves, addBookToBookshelf, CreateBookshelf };
}
