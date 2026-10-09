import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { Book, InsertBookPayload } from "../../utils/types";
import useBookContext from "./bookController";
import { useGenreUiContext } from "../GenreController/genreProvider";

interface BookContextType {
  booksList: Book[];
  fetchBooks: () => void;
  addBook: (book: InsertBookPayload) => Promise<{ result: boolean }>;
  deleteBook: (bookId: number) => Promise<{ result: boolean }>;
  currentBook: Book | undefined;
  setCurrentBook: React.Dispatch<React.SetStateAction<Book | undefined>>;
}

const BookContext = createContext<BookContextType | null>(null);

export function BookProvider({ children }: { children: React.ReactNode }) {
  const [booksList, setBooksList] = useState<Book[]>([]);
  const [currentBook, setCurrentBook] = useState<Book>();
  const context = useBookContext();
  const genreContext = useGenreUiContext();

  const fetchBooks = useCallback(() => {
    context.fetchBooks().then((result) => {
      console.log("📊 Global state sync: Books loaded from database.");
      setBooksList(result);
    });
  }, [context]);

  useEffect(() => {
    fetchBooks();
  }, []);

  const addBook = async (book: InsertBookPayload) => {
    const result = await context.addBook(book).then((res) => {
      console.log(book);
      book.genres.map((genre) => {
        if (res.book_id) genreContext.addBookToGenre(res.book_id, genre._id);
      });
      return { result: res.result };
    });
    fetchBooks();
    return result;
  };

  const deleteBook = async (bookId: number) => {
    const result = await context.deleteBook(bookId);
    fetchBooks();
    return result;
  };

  return (
    <BookContext.Provider
      value={{
        booksList,
        fetchBooks,
        addBook,
        deleteBook,
        currentBook,
        setCurrentBook,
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
