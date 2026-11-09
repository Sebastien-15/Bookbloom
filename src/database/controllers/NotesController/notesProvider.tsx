import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";

import useBookNotesController, {
  BookNote,
  NewBookNote,
  UpdatedBookNote,
} from "./notesController";

import { useMessageModal } from "../../../components/messageModal";

interface BookNotesContextType {
  bookNotes: BookNote[];
  isLoading: boolean;
  currentBookId: number | null;

  fetchBookNotes: (bookId: number) => Promise<boolean>;
  addBookNote: (note: NewBookNote) => Promise<boolean>;
  editBookNote: (note: UpdatedBookNote) => Promise<boolean>;
  deleteBookNote: (noteId: number) => Promise<boolean>;
  deleteMultipleBookNotes: (noteIds: number[]) => Promise<boolean>;
}

const BookNotesContext = createContext<BookNotesContextType | undefined>(
  undefined,
);

export function BookNotesProvider({ children }: { children: ReactNode }) {
  const [bookNotes, setBookNotes] = useState<BookNote[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentBookId, setCurrentBookId] = useState<number | null>(null);

  const context = useBookNotesController();
  const { showMessage } = useMessageModal();

  // Fetch notes associated with a book
  const fetchBookNotes = useCallback(
    async (bookId: number) => {
      try {
        setIsLoading(true);

        const notes = await context.fetchBookNotes(bookId);

        setBookNotes(notes);
        setCurrentBookId(bookId);

        return true;
      } catch (error) {
        console.error("Error fetching book notes:", error);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [context],
  );

  // Create a note
  const addBookNote = async (note: NewBookNote): Promise<boolean> => {
    const res = await context.createBookNote(note);

    if (!res.result) {
      showMessage({
        title: "Error",
        message:
          "An error occurred while trying to create this note. Please try again.",
        duration: 5000,
        type: "error",
      });

      return false;
    }

    await fetchBookNotes(note.book_id);

    showMessage({
      title: "Note Created!",
      message: `Your note "${note.title}" was created successfully.`,
      type: "success",
    });

    return true;
  };

  // Edit a note
  const editBookNote = async (note: UpdatedBookNote): Promise<boolean> => {
    const res = await context.editBookNote(note);

    if (!res.result) {
      showMessage({
        title: "Error",
        message:
          "An error occurred while trying to edit this note. Please try again.",
        duration: 5000,
        type: "error",
      });

      return false;
    }

    if (currentBookId !== null) {
      await fetchBookNotes(currentBookId);
    }

    showMessage({
      title: "Note Edited!",
      message: `Your note "${note.title}" was updated successfully.`,
      type: "success",
    });

    return true;
  };

  // Delete an individual note
  const deleteBookNote = async (noteId: number): Promise<boolean> => {
    const note = bookNotes.find((item) => item.id === noteId);

    const res = await context.deleteBookNote(noteId);

    if (!res.result) {
      showMessage({
        title: "Error",
        message:
          "An error occurred while trying to delete this note. Please try again.",
        duration: 5000,
        type: "error",
      });

      return false;
    }

    if (currentBookId !== null) {
      await fetchBookNotes(currentBookId);
    }

    showMessage({
      title: "Note Deleted!",
      message: `Your note "${note?.title ?? "Note"}" was deleted successfully.`,
      type: "success",
    });

    return true;
  };

  // Delete multiple notes
  const deleteMultipleBookNotes = async (
    noteIds: number[],
  ): Promise<boolean> => {
    if (noteIds.length === 0) return false;

    const res = await context.deleteMultipleBookNotes(noteIds);

    if (!res.result) {
      showMessage({
        title: "Error",
        message:
          "An error occurred while trying to delete the selected notes. Please try again.",
        duration: 5000,
        type: "error",
      });

      return false;
    }

    if (currentBookId !== null) {
      await fetchBookNotes(currentBookId);
    }

    showMessage({
      title: `${res.deleted_count ?? noteIds.length} Notes Deleted!`,
      message: `${res.deleted_count ?? noteIds.length} notes were successfully deleted.`,
      type: "success",
    });

    return true;
  };

  return (
    <BookNotesContext.Provider
      value={{
        bookNotes,
        isLoading,
        currentBookId,
        fetchBookNotes,
        addBookNote,
        editBookNote,
        deleteBookNote,
        deleteMultipleBookNotes,
      }}
    >
      {children}
    </BookNotesContext.Provider>
  );
}

export function useBookNotesContext() {
  const context = useContext(BookNotesContext);

  if (context === undefined) {
    throw new Error(
      "useBookNotesContext must be used within a BookNotesProvider",
    );
  }

  return context;
}
