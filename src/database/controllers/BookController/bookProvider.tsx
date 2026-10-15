import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { Book, Genre, InsertBookPayload } from "../../utils/types";
import useBookContext from "./bookController";
import { useGenreUiContext } from "../GenreController/genreProvider";
import { useBookshelfUiContext } from "../BookshelfController/bookshelfProvider";

interface BookContextType {
  booksList: Book[];
  fetchBooks: () => void;
  addBook: (book: InsertBookPayload) => Promise<{ result: boolean }>;
  editBook: (book: InsertBookPayload) => Promise<{ result: boolean }>;
  deleteBook: (bookId: number) => Promise<{ result: boolean }>;
  currentBook: Book | undefined;
  setCurrentBook: (book: Partial<Book>) => void;
}

const BookContext = createContext<BookContextType | null>(null);

export function BookProvider({ children }: { children: React.ReactNode }) {
  const [booksList, setBooksList] = useState<Book[]>([]);
  const [currentBook, setCurrentBookState] = useState<Book>(
    new Book(
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ),
  );
  const context = useBookContext();
  const genreContext = useGenreUiContext();
  const bookshelfContext = useBookshelfUiContext();

  const setCurrentBook = (book: Partial<Book>) => {
    setCurrentBookState(
      Object.assign(
        new Book(
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
        ),
        book,
      ),
    );
  };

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
    const res = await context.addBook(book);

    if (res.book_id) {
      await Promise.all(
        book.genres.map((genre) =>
          genreContext.addBookToGenre(res.book_id, genre._id),
        ),
      );

      if (book.bookshelfId) {
        await bookshelfContext.addBookToBookshelf(
          res.book_id,
          book.bookshelfId,
        );
      }
    }

    await fetchBooks();

    return { result: res.result };
  };

  const editBook = async (book: InsertBookPayload) => {
    const res = await context.editBook(book);

    if (res.book_id) {
      await genreContext.clearBookGenre(res.book_id);

      if (book.genres?.length) {
        console.log(currentBook.genres);
        try {
          await Promise.all(
            JSON.parse(String(book.genres)).map((genre: Genre) => {
              if (genre._id)
                genreContext.addBookToGenre(res.book_id!, genre._id);
            }),
          );
        } catch (error) {
          if (error instanceof SyntaxError) {
            await Promise.all(
              book.genres.map((genre: Genre) => {
                if (genre._id)
                  genreContext.addBookToGenre(res.book_id!, genre._id);
              }),
            );
          } else {
            throw error;
          }
        }
      }

      if (book.bookshelfId) {
        await bookshelfContext.addBookToBookshelf(
          res.book_id,
          book.bookshelfId,
        );
      }
    }

    await fetchBooks();

    return { result: res.result };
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
        editBook,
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
