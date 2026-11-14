import { useSQLiteContext } from "expo-sqlite";
import { Book, Bookshelf } from "../../utils/types";
import { deleteBookshelfCover } from "../../../../utils/saveBookshelfCover";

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
          description,
          image_path
        FROM bookshelf
        ORDER BY id ASC
      `;

      const rows = await db.getAllAsync<{
        id: number;
        name: string;
        description: string;
        image_path: string;
      }>(query);

      const data = rows.map(
        (row) =>
          new Bookshelf(row.id, row.name, row.description, row.image_path),
      );
      return { result: true, data: data };
    } catch (error) {
      console.error("❌ Controller error during fetchGenres execution:", error);
      return { result: false, data: [] };
    }
  };

  const fetchBookshelfBooks = async (
    bookshelfId: number,
  ): Promise<{
    result: boolean;
    data: { id: number; book_id: number }[];
  }> => {
    try {
      const query = `
        SELECT 
          entry_id,
          book_id
        FROM books_on_bookshelf
        WHERE bookshelf_id = ?
        ORDER BY entry_id ASC
      `;

      const data = await db.getAllAsync<{ id: number; book_id: number }>(
        query,
        [bookshelfId],
      );

      return { result: true, data: data };
    } catch (error) {
      console.error(
        "❌ Controller error during fetchBookshelfBooks execution:",
        error,
      );
      return { result: false, data: [] };
    }
  };

  const fetchBookshelfById = async (
    bookshelfId: number,
  ): Promise<{
    result: boolean;
    data: Bookshelf | null;
  }> => {
    try {
      const query = `
      SELECT
        id,
        name,
        description,
        image_path
      FROM bookshelf
      WHERE id = ?
      LIMIT 1
    `;

      const row = await db.getFirstAsync<{
        id: number;
        name: string;
        description: string;
        image_path: string;
      }>(query, [bookshelfId]);

      if (!row) {
        return { result: true, data: null };
      }

      const data = new Bookshelf(
        row.id,
        row.name,
        row.description,
        row.image_path,
      );

      return { result: true, data };
    } catch (error) {
      console.error(
        "❌ Controller error during fetchBookshelfById execution:",
        error,
      );

      return { result: false, data: null };
    }
  };

  const addBookToBookshelf = async (book_id: number, bookshelf_id: number) => {
    try {
      const query = `
          INSERT INTO books_on_bookshelf (book_id, bookshelf_id)
          VALUES (?, ?);
        `;

      await db.runAsync(`DELETE FROM books_on_bookshelf WHERE book_id = ?`, [
        book_id,
      ]);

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

  const addMultipleBooksToBookshelf = async (
    book_ids: number[],
    bookshelf_id: number,
  ): Promise<{ result: boolean }> => {
    try {
      await db.withTransactionAsync(async () => {
        for (const book_id of book_ids) {
          // Remove the book from any existing bookshelf
          await db.runAsync(
            `DELETE FROM books_on_bookshelf WHERE book_id = ?`,
            [book_id],
          );

          // Add the book to the requested bookshelf
          await db.runAsync(
            `INSERT INTO books_on_bookshelf (book_id, bookshelf_id)
           VALUES (?, ?)`,
            [book_id, bookshelf_id],
          );
        }
      });

      console.log(
        `✨ Successfully moved ${book_ids.length} books to bookshelf ${bookshelf_id}`,
      );

      return { result: true };
    } catch (error) {
      console.error(
        "❌ Controller error during addMultipleBooksToBookshelf execution:",
        error,
      );

      return { result: false };
    }
  };

  const editBookshelf = async (bookshelf: Bookshelf) => {
    try {
      const query = `
          UPDATE bookshelf
          SET
            name = ?,
            description = ?,
            image_path = ?
          WHERE id = ?
        `;

      if (bookshelf.value && bookshelf._id) {
        const result = await db.runAsync(query, [
          bookshelf.value,
          bookshelf.description ? bookshelf.description : null,
          bookshelf.image_path ? bookshelf.image_path : null,
          bookshelf._id,
        ]);

        console.log(
          `✨ Bookshelf successfully edited with local ID: ${result.lastInsertRowId}`,
        );

        return { result: true };
      }
      throw Error("Error with editing a bookshelf");
    } catch (error) {
      console.error(
        "❌ Controller error during editBookshelf execution:",
        error,
      );
      return { result: false };
    }
  };

  const removeMultipleBooksFromBookshelf = async (
    book_ids: number[],
    bookshelf_id: number,
  ): Promise<{ result: boolean }> => {
    try {
      if (book_ids.length === 0) {
        return { result: false };
      }

      await db.withTransactionAsync(async () => {
        for (const book_id of book_ids) {
          await db.runAsync(
            `DELETE FROM books_on_bookshelf
           WHERE book_id = ? AND bookshelf_id = ?`,
            [book_id, bookshelf_id],
          );
        }
      });

      console.log(
        `✨ Successfully removed ${book_ids.length} books from bookshelf ${bookshelf_id}`,
      );

      return { result: true };
    } catch (error) {
      console.error(
        "❌ Controller error during removeMultipleBooksFromBookshelf execution:",
        error,
      );

      return { result: false };
    }
  };

  const createBookshelf = async (bookshelf: Bookshelf) => {
    try {
      const query = `
          INSERT INTO bookshelf (name, description, image_path)
          VALUES (?, ?, ?);
        `;

      if (bookshelf.value) {
        const result = await db.runAsync(query, [
          bookshelf.value,
          bookshelf.description ? bookshelf.description : null,
          bookshelf.image_path ? bookshelf.image_path : null,
        ]);

        console.log(
          `✨ Bookshelf successfully created with local ID: ${result.lastInsertRowId}`,
        );

        return { result: true };
      }
      throw Error("Error with creating a bookshelf");
    } catch (error) {
      console.error(
        "❌ Controller error during CreateBookshelf execution:",
        error,
      );
      return { result: false };
    }
  };

  const deleteBookshelf = async (bookshelf_id: number) => {
    try {
      await fetchBookshelfById(bookshelf_id).then((res) => {
        res?.data?.image_path && deleteBookshelfCover(res?.data.image_path);
      });

      const query = `DELETE FROM bookshelf WHERE id = ?;`;
      const result = await db.runAsync(query, [bookshelf_id]);

      if (result.changes === 0) {
        console.warn(
          `⚠️ No bookshelf record was found matching ID: ${bookshelf_id}`,
        );
        return { result: false };
      }

      console.log(`🗑️ Successfully deleted bookshelf ID: ${bookshelf_id}`);
      return { result: true };
    } catch (error) {
      console.error(
        "❌ Controller error during deleteBookshelf execution:",
        error,
      );
      return { result: false };
    }
  };

  return {
    fetchBookshelves,
    addBookToBookshelf,
    addMultipleBooksToBookshelf,
    createBookshelf,
    fetchBookshelfBooks,
    editBookshelf,
    removeMultipleBooksFromBookshelf,
    deleteBookshelf,
  };
}
