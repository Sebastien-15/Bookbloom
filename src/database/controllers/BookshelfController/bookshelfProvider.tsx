import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import useBookshelfContext from "./bookshelfController";
import { Book, Bookshelf } from "../../utils/types";
import useBookContext from "../BookController/bookController";

interface BookshelfContextType {
  bookshelves: Bookshelf[];
  fetchBookshelves: () => Promise<boolean>;
  addBookToBookshelf: (
    book_id: number,
    bookshelf_id: number,
  ) => Promise<boolean>;
  addMultipleBooksToBookshelf: (
    book_ids: number[],
    bookshelf_id: number,
  ) => Promise<boolean>;
  createBookshelf: (bookshelf: Bookshelf) => Promise<{
    result: boolean;
  }>;
  editBookshelf: (bookshelf: Bookshelf) => Promise<{
    result: boolean;
  }>;
  deleteBookshelf: (bookshelf_id: number) => Promise<{
    result: boolean;
  }>;
  isLoading: boolean;
  currentBookshelf: Bookshelf | undefined;
  setCurrentBookshelf: (bookshelf: Partial<Bookshelf>) => void;
  currentBookshelfBooks: Book[] | undefined;
}

const BookshelfContext = createContext<BookshelfContextType | undefined>(
  undefined,
);

export function BookshelfProvider({ children }: { children: ReactNode }) {
  const [bookshelves, setBookshelves] = useState<Bookshelf[]>([]);
  const [currentBookshelf, setCurrentBookshelfState] = useState<Bookshelf>();
  const [currentBookshelfBooks, setCurrentBookshelfBooks] = useState<Book[]>();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const context = useBookshelfContext();
  const bookContext = useBookContext();

  const setCurrentBookshelf = (bookshelf: Partial<Bookshelf>) => {
    setCurrentBookshelfState(
      Object.assign(
        new Bookshelf(undefined, undefined, undefined, undefined),
        bookshelf,
      ),
    );
  };

  const fetchBookshelves = () => {
    return context.fetchBookshelves().then((res) => {
      setBookshelves(res.data);
      return res.result;
    });
  };

  const addBookToBookshelf = (book_id: number, bookshelf_id: number) => {
    return context.addBookToBookshelf(book_id, bookshelf_id).then((res) => {
      return fetchBookshelves();
    });
  };

  const addMultipleBooksToBookshelf = async (
    book_ids: number[],
    bookshelf_id: number,
  ): Promise<boolean> => {
    const res = await context.addMultipleBooksToBookshelf(
      book_ids,
      bookshelf_id,
    );

    if (!res.result) return false;

    return await fetchBookshelves();
  };

  const createBookshelf = (bookshelf: Bookshelf) => {
    return context.createBookshelf(bookshelf).then((res) => {
      return fetchBookshelves().then((result) => {
        return res;
      });
    });
  };

  const editBookshelf = (bookshelf: Bookshelf) => {
    return context.editBookshelf(bookshelf).then((res) => {
      return fetchBookshelves().then((result) => {
        return res;
      });
    });
  };

  const deleteBookshelf = (bookshelf_id: number) => {
    return context.deleteBookshelf(bookshelf_id).then((res) => {
      return fetchBookshelves().then((result) => {
        return res;
      });
    });
  };

  const fetchBookshelfBooks = async () => {
    if (currentBookshelf?._id) {
      setCurrentBookshelfBooks([]);

      try {
        const res = await context.fetchBookshelfBooks(currentBookshelf._id);
        const bookPromises = res.data.map((entry: any) =>
          bookContext.fetchBookById(entry.book_id),
        );

        const resolvedBooks = await Promise.all(bookPromises);

        const validBooks = resolvedBooks.filter((book): book is Book => !!book);

        setCurrentBookshelfBooks(validBooks);
      } catch (error) {
        console.error("Failed to fetch bookshelf books:", error);
      }
    } else {
      setCurrentBookshelfBooks(undefined);
    }
  };

  useEffect(() => {
    fetchBookshelves();
  }, []);

  useEffect(() => {
    fetchBookshelfBooks();
  }, [currentBookshelf]);

  return (
    <BookshelfContext.Provider
      value={{
        bookshelves,
        fetchBookshelves,
        isLoading,
        addBookToBookshelf,
        addMultipleBooksToBookshelf,
        createBookshelf,
        currentBookshelf,
        setCurrentBookshelf,
        currentBookshelfBooks,
        editBookshelf,
        deleteBookshelf,
      }}
    >
      {children}
    </BookshelfContext.Provider>
  );
}

export function useBookshelfUiContext() {
  const context = useContext(BookshelfContext);

  if (context === undefined) {
    throw new Error(
      "useBookshelfContext must be used within a BookshelfProvider",
    );
  }

  return context;
}
