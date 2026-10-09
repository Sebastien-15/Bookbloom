import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import useBookshelfContext from "./bookshelfController";
import { Bookshelf } from "../../utils/types";

interface BookshelfContextType {
  bookshelves: Bookshelf[];
  fetchBookshelves: () => Promise<boolean>;
  addBookToBookshelf: (
    book_id: number,
    bookshelf_id: number,
  ) => Promise<boolean>;
  createBookshelf: (bookshelf: Bookshelf) => Promise<boolean>;
  isLoading: boolean;
}

const BookshelfContext = createContext<BookshelfContextType | undefined>(
  undefined,
);

export function BookshelfProvider({ children }: { children: ReactNode }) {
  const [bookshelves, setBookshelves] = useState<Bookshelf[]>([]);
  const [currentBookshelf, setCurrentBookshelf] = useState<Bookshelf>();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const context = useBookshelfContext();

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

  const createBookshelf = (bookshelf: Bookshelf) => {
    return context.CreateBookshelf(bookshelf).then((res) => {
      return fetchBookshelves();
    });
  };

  useEffect(() => {
    fetchBookshelves();
  }, []);

  return (
    <BookshelfContext.Provider
      value={{
        bookshelves,
        fetchBookshelves,
        isLoading,
        addBookToBookshelf,
        createBookshelf,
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
