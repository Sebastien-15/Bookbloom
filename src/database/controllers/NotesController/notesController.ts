import { useSQLiteContext } from "expo-sqlite";

export interface BookNote {
  id: number;
  book_id: number;
  title: string;
  content: string;
  registration_date: string;
}

export interface NewBookNote {
  book_id: number;
  title: string;
  content: string;
}

export interface UpdatedBookNote {
  id: number;
  title: string;
  content: string;
}

const useBookNotesController = () => {
  const db = useSQLiteContext();

  // Fetch all notes associated with a book
  const fetchBookNotes = async (bookId: number): Promise<BookNote[]> => {
    try {
      const notes = await db.getAllAsync<BookNote>(
        `SELECT *
                 FROM book_notes
                 WHERE book_id = ?
                 ORDER BY registration_date DESC, id DESC`,
        bookId,
      );

      return notes;
    } catch (error) {
      console.error("Error fetching book notes:", error);
      return [];
    }
  };

  // Create a new note
  const createBookNote = async (
    note: NewBookNote,
  ): Promise<{ result: boolean; note_id?: number }> => {
    try {
      const response = await db.runAsync(
        `INSERT INTO book_notes (book_id, title, content)
                 VALUES (?, ?, ?)`,
        note.book_id,
        note.title,
        note.content,
      );

      return {
        result: response.changes > 0,
        note_id: response.lastInsertRowId,
      };
    } catch (error) {
      console.error("Error creating book note:", error);
      return { result: false };
    }
  };

  // Edit an existing note
  const editBookNote = async (
    note: UpdatedBookNote,
  ): Promise<{ result: boolean }> => {
    try {
      const response = await db.runAsync(
        `UPDATE book_notes
                 SET title = ?, content = ?
                 WHERE id = ?`,
        note.title,
        note.content,
        note.id,
      );

      return {
        result: response.changes > 0,
      };
    } catch (error) {
      console.error("Error editing book note:", error);
      return { result: false };
    }
  };

  // Delete an individual note
  const deleteBookNote = async (
    noteId: number,
  ): Promise<{ result: boolean }> => {
    try {
      const response = await db.runAsync(
        `DELETE FROM book_notes
                 WHERE id = ?`,
        noteId,
      );

      return {
        result: response.changes > 0,
      };
    } catch (error) {
      console.error("Error deleting book note:", error);
      return { result: false };
    }
  };

  // Delete multiple notes
  const deleteMultipleBookNotes = async (
    noteIds: number[],
  ): Promise<{ result: boolean; deleted_count?: number }> => {
    try {
      if (noteIds.length === 0) {
        return { result: false };
      }

      // Remove duplicate IDs
      const uniqueIds = [...new Set(noteIds)];

      const placeholders = uniqueIds.map(() => "?").join(",");

      let deletedCount = 0;

      await db.withTransactionAsync(async () => {
        const response = await db.runAsync(
          `DELETE FROM book_notes
                     WHERE id IN (${placeholders})`,
          ...uniqueIds,
        );

        deletedCount = response.changes;
      });

      return {
        result: deletedCount > 0,
        deleted_count: deletedCount,
      };
    } catch (error) {
      console.error("Error deleting multiple book notes:", error);
      return { result: false };
    }
  };

  return {
    fetchBookNotes,
    createBookNote,
    editBookNote,
    deleteBookNote,
    deleteMultipleBookNotes,
  };
};

export default useBookNotesController;
