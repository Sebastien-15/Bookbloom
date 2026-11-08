import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  Book,
  Genre,
  InsertBookPayload,
  ReadingEntry,
} from "../../utils/types";
import useBookContext from "./bookController";
import { useGenreUiContext } from "../GenreController/genreProvider";
import { useBookshelfUiContext } from "../BookshelfController/bookshelfProvider";
import { useStatUiContext } from "../StatController/statProvider";
import { useMessageModal } from "../../../components/messageModal";

// Sorting options
export const SORT_OPTIONS = [
  "Recently Added",
  "Title",
  "Author",
  "Rating",
  "Page Count",
] as const;

export const ORDER = ["Ascending", "Descending"] as const;

export type SortOption = (typeof SORT_OPTIONS)[number];
export type SortOrder = (typeof ORDER)[number];

// Search and filter options
export interface BookFilters {
  search?: string;
  genreIds?: number[];
  minPageCount?: number;
  maxPageCount?: number;
  minRating?: number;
  maxRating?: number;
}

export interface BookSearchOptions {
  sortBy?: SortOption;
  order?: SortOrder;
  filters?: BookFilters;
}

interface BookContextType {
  booksList: Book[];

  sortBy: SortOption;
  setSortBy: (value: SortOption) => void;

  order: SortOrder;
  setOrder: (value: SortOrder) => void;

  filters: BookFilters;
  setFilters: React.Dispatch<React.SetStateAction<BookFilters>>;

  fetchBooks: (options?: BookSearchOptions) => Promise<void>;
  fetchBookById: (bookId: number) => Promise<Book | null>;

  // Recommendations
  fetchRecommendedBooks: (bookId: number) => Promise<Book[]>;

  addBook: (book: InsertBookPayload) => Promise<{ result: boolean }>;
  editBook: (book: InsertBookPayload) => Promise<{ result: boolean }>;
  deleteBook: (bookId: number) => Promise<{ result: boolean }>;
  deleteMultipleBooks: (book_ids: number[]) => Promise<boolean>;

  addReadingEntry: (
    entry: Omit<ReadingEntry, "id" | "status">,
  ) => Promise<{ result: boolean; entry_id?: number }>;

  modifyReadingEntry: (entry: ReadingEntry) => Promise<{ result: boolean }>;

  deleteReadingEntry: (entryId: number) => Promise<{ result: boolean }>;

  bookCount: number;

  currentBook: Book;
  setCurrentBook: (book: Partial<Book>) => void;
}

const BookContext = createContext<BookContextType | null>(null);

const createEmptyBook = () =>
  new Book(
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    null,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
  );

export function BookProvider({ children }: { children: React.ReactNode }) {
  const [booksList, setBooksList] = useState<Book[]>([]);
  const [bookCount, setBookCount] = useState<number>(0);
  const [currentBook, setCurrentBookState] = useState<Book>(createEmptyBook);

  const context = useBookContext();
  const genreContext = useGenreUiContext();
  const bookshelfContext = useBookshelfUiContext();
  const statContext = useStatUiContext();
  const { showMessage } = useMessageModal();

  const [sortBy, setSortBy] = useState<SortOption>("Recently Added");
  const [order, setOrder] = useState<SortOrder>("Descending");
  const [filters, setFilters] = useState<BookFilters>({});

  const setCurrentBook = (book: Partial<Book>) => {
    setCurrentBookState(Object.assign(createEmptyBook(), book));
  };

  const fetchBookCount = async () => {
    console.log("FetchBookCount\n");
    try {
      const count = await context.bookCount();
      setBookCount(count);
    } catch (error) {
      console.error("Error fetching book count:", error);
    }
  };

  // Fetch books with optional sorting and filters.
  const fetchBooks = useCallback(
    async (options: BookSearchOptions = {}) => {
      console.log("FetchBooks\n");
      try {
        const result = await context.fetchBooks({
          sortBy: options.sortBy ?? sortBy,
          order: options.order ?? order,
          filters: options.filters ?? filters,
        });

        setBooksList(result);
      } catch (error) {
        console.error("Error loading books:", error);
      }
    },
    [context, sortBy, order, filters],
  );

  // Fetch one book, including its genres and reading history.
  const fetchBookById = useCallback(
    async (bookId: number): Promise<Book | null> => {
      console.log("FetchBookById\n");
      try {
        return await context.fetchBookById(bookId);
      } catch (error) {
        console.error("Error fetching book by ID:", error);
        return null;
      }
    },
    [context],
  );

  // Fetch the top 3 recommended books for a given book.
  const fetchRecommendedBooks = useCallback(
    async (bookId: number): Promise<Book[]> => {
      console.log("FetchRecommendedBooks\n");

      try {
        return await context.fetchRecommendedBooks(bookId);
      } catch (error) {
        console.error("Error fetching recommended books:", error);
        return [];
      }
    },
    [context],
  );

  /**
   * Refresh the book list and the selected book, if applicable.
   */
  const refreshBookData = async (bookId: number) => {
    console.log("RefreshBookData\n");
    await fetchBooks();

    if (currentBook.id === bookId) {
      const updatedBook = await fetchBookById(bookId);

      if (updatedBook) {
        setCurrentBookState(updatedBook);
      }
    }
  };

  useEffect(() => {
    fetchBookCount();
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [filters, sortBy, order]);

  const addBook = async (book: InsertBookPayload) => {
    console.log("AddBook\n");
    const res = await context.addBook(book);

    if (res.result && res.book_id != null) {
      await Promise.all([
        Promise.all(
          (book.genres ?? []).map((genre) =>
            genreContext.addBookToGenre(res.book_id!, genre._id),
          ),
        ),
        fetchBookCount(),
      ]);

      if (book.bookshelfId) {
        await bookshelfContext.addBookToBookshelf(
          res.book_id,
          book.bookshelfId,
        );
      }

      showMessage({
        title: "Book Added!",
        message: `${book.title} has been added to your library successfully`,
        type: "success",
      });
    } else {
      showMessage({
        title: "Error",
        message: `An error occured while trying to add ${book.title} to your library. Please try again`,
        duration: 5000,
        type: "error",
      });
    }

    await fetchBooks();
    await statContext.fetchStats();

    return { result: res.result };
  };

  const editBook = async (book: InsertBookPayload) => {
    console.log("EditBook\n");
    const res = await context.editBook(book);

    if (res.result && res.book_id != null) {
      await genreContext.clearBookGenre(res.book_id);

      if (book.genres?.length) {
        let genres: Genre[];

        if (typeof book.genres === "string") {
          genres = JSON.parse(book.genres) as Genre[];
        } else {
          genres = book.genres;
        }

        await Promise.all(
          genres
            .filter((genre) => genre._id != null)
            .map((genre) =>
              genreContext.addBookToGenre(res.book_id!, genre._id),
            ),
        );
      }

      if (book.bookshelfId) {
        await bookshelfContext.addBookToBookshelf(
          res.book_id,
          book.bookshelfId,
        );
      }

      showMessage({
        title: "Book Edited!",
        message: `${book.title} has been edited successfully`,
        type: "success",
      });

      await refreshBookData(res.book_id);
    } else {
      await fetchBooks();

      showMessage({
        title: "Error",
        message: `An error occured while trying to edit ${book.title}. Please try again`,
        duration: 5000,
        type: "error",
      });
    }

    await statContext.fetchStats();

    return { result: res.result };
  };

  const deleteBook = async (bookId: number) => {
    console.log("DeleteBook\n");
    const result = await context.deleteBook(bookId);

    if (result.result) {
      await Promise.all([
        fetchBookCount(),
        fetchBooks(),
        statContext.fetchStats(),
      ]);

      showMessage({
        title: "Book Deleted!",
        message: `${currentBook.title} has been deleted successfully`,
        type: "success",
      });

      if (currentBook.id === bookId) {
        setCurrentBookState(createEmptyBook());
      }
    } else {
      showMessage({
        title: "Error",
        message: `An error occured while trying to delete ${currentBook.title}. Please try again`,
        duration: 5000,
        type: "error",
      });
    }

    return result;
  };

  const deleteMultipleBooks = async (book_ids: number[]): Promise<boolean> => {
    const res = await context.deleteMultipleBooks(book_ids);

    if (!res.result) {
      showMessage({
        title: "Error",
        message: `An error occured while trying to delete those books. Please try again`,
        duration: 5000,
        type: "error",
      });
      return false;
    } else {
      await fetchBooks();
      await fetchBookCount();

      showMessage({
        title: `${book_ids.length} ${book_ids.length > 1 ? "Books" : "Book"} Deleted`,
        message: `${book_ids.length} ${book_ids.length > 1 ? "Books" : "Book"} have been deleted successfully`,
        type: "success",
      });
      return res.result;
    }
  };

  // Add a reading-history entry.
  const addReadingEntry = async (
    entry: Omit<ReadingEntry, "id" | "status">,
  ) => {
    console.log("AddReadingEntry\n");
    const result = await context.addReadingEntry(entry);

    if (result.result) {
      await refreshBookData(entry.book_id);

      showMessage({
        title: "Entry Added!",
        message: `New reading entry added for ${currentBook.title}.`,
        type: "success",
      });
    } else {
      showMessage({
        title: "Error",
        message: `An error occured while trying to add this reading entry. Please try again`,
        duration: 5000,
        type: "error",
      });
    }

    return result;
  };

  // Modify an existing reading-history entry.
  const modifyReadingEntry = async (entry: ReadingEntry) => {
    console.log("ModifyReadEntry\n");
    const result = await context.modifyReadingEntry(entry);

    if (result.result && entry.id) {
      await refreshBookData(entry.book_id);

      showMessage({
        title: "Entry Edited!",
        message: `A reading entry for ${currentBook.title} has been edited successfully.`,
        type: "success",
      });
    } else {
      showMessage({
        title: "Error",
        message: `An error occured while trying to edit this reading entry. Please try again`,
        duration: 5000,
        type: "error",
      });
    }

    return result;
  };

  // Delete a reading-history entry and refresh its associated book.
  const deleteReadingEntry = async (entryId: number) => {
    console.log("DeleteReadEntry\n");
    const result = await context.deleteReadingEntry(entryId);

    if (result.result && result.book_id != null) {
      await refreshBookData(result.book_id);

      showMessage({
        title: "Entry Deleted!",
        message: `A reading entry for ${currentBook.title} has been deleted successfully.`,
        type: "success",
      });
    } else {
      showMessage({
        title: "Error",
        message: `An error occured while trying to delete this reading entry. Please try again`,
        duration: 5000,
        type: "error",
      });
    }

    return { result: result.result };
  };

  return (
    <BookContext.Provider
      value={{
        booksList,

        sortBy,
        setSortBy,
        order,
        setOrder,
        filters,
        setFilters,

        fetchBooks,
        fetchBookById,
        fetchRecommendedBooks,

        addBook,
        editBook,
        deleteBook,
        deleteMultipleBooks,

        addReadingEntry,
        modifyReadingEntry,
        deleteReadingEntry,

        currentBook,
        setCurrentBook,
        bookCount,
      }}
    >
      {children}
    </BookContext.Provider>
  );
}

export function useBookUiController() {
  const contextInstance = useContext(BookContext);

  if (!contextInstance) {
    throw new Error(
      "useBookUiController must be used within a nested <BookProvider /> tree.",
    );
  }

  return contextInstance;
}
