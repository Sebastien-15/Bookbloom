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
import { useMessageModal } from "../../../components/messageModal";

interface BookshelfContextType {
  bookshelves: Bookshelf[];
  dictBookshelves: Record<number, Bookshelf>;
  fetchBookshelves: () => Promise<boolean>;
  addBookToBookshelf: (
    book_id: number,
    bookshelf_id: number,
  ) => Promise<boolean>;
  addMultipleBooksToBookshelf: (
    book_ids: number[],
    bookshelf_id: number,
  ) => Promise<boolean>;
  removeMultipleBooksFromBookshelf: (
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
  const [dictBookshelves, setDictBookshelves] = useState<
    Record<number, Bookshelf>
  >({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const context = useBookshelfContext();
  const bookContext = useBookContext();
  const { showMessage } = useMessageModal();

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
      let dict = Object();

      res.data.map((item) => {
        if (item._id) dict[item._id] = item;
      });
      setDictBookshelves(dict);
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

    if (!res.result) {
      showMessage({
        title: "Error",
        message: `An error occured while trying to add those books to a bookshelf. Please try again`,
        duration: 5000,
        type: "error",
      });
      return false;
    } else {
      showMessage({
        title: `${book_ids.length} ${book_ids.length > 1 ? "Books" : "Book"} Added to Bookshelf`,
        message: `${book_ids.length} ${book_ids.length > 1 ? "Books have" : "Book has"} been added successfully.`,
        type: "success",
      });
    }

    return await fetchBookshelves();
  };

  const createBookshelf = (bookshelf: Bookshelf) => {
    return context.createBookshelf(bookshelf).then((res) => {
      return fetchBookshelves().then((result) => {
        if (res) {
          showMessage({
            title: "Bookshelf Created!",
            message: `Bookshelf ${bookshelf.value} was created successfully.`,
            type: "success",
          });
        } else {
          showMessage({
            title: "Error",
            message: `An error occured while trying to create this bookshelf. Please try again`,
            duration: 5000,
            type: "error",
          });
        }
        return res;
      });
    });
  };

  const editBookshelf = (bookshelf: Bookshelf) => {
    return context.editBookshelf(bookshelf).then((res) => {
      return fetchBookshelves().then((result) => {
        if (res) {
          showMessage({
            title: "Bookshelf Edited!",
            message: `Bookshelf ${bookshelf.value} was edited successfully.`,
            type: "success",
          });
        } else {
          showMessage({
            title: "Error",
            message: `An error occured while trying to edit this bookshelf. Please try again`,
            duration: 5000,
            type: "error",
          });
        }
        return res;
      });
    });
  };

  const removeMultipleBooksFromBookshelf = async (
    book_ids: number[],
    bookshelf_id: number,
  ): Promise<boolean> => {
    const res = await context.removeMultipleBooksFromBookshelf(
      book_ids,
      bookshelf_id,
    );

    if (!res.result) {
      showMessage({
        title: "Error",
        message:
          "An error occurred while trying to remove those books from the bookshelf. Please try again.",
        duration: 5000,
        type: "error",
      });

      return false;
    }

    // Refresh the displayed books if this is the currently selected bookshelf
    if (currentBookshelf?._id === bookshelf_id) {
      await fetchBookshelfBooks();
    }

    showMessage({
      title: `${book_ids.length} ${book_ids.length > 1 ? "Books" : "Book"} Removed`,
      message: `${book_ids.length > 1 ? "Books have" : "Book has"} been successfully removed from the bookshelf.`,
      type: "success",
    });

    return true;
  };

  const deleteBookshelf = (bookshelf_id: number) => {
    return context.deleteBookshelf(bookshelf_id).then((res) => {
      return fetchBookshelves().then((result) => {
        if (res) {
          showMessage({
            title: "Bookshelf Deleted!",
            message: `Bookshelf ${currentBookshelf?.value} was deleted successfully.`,
            type: "success",
          });
        } else {
          showMessage({
            title: "Error",
            message: `An error occured while trying to delete this bookshelf. Please try again`,
            duration: 5000,
            type: "error",
          });
        }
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
        dictBookshelves,
        fetchBookshelves,
        isLoading,
        addBookToBookshelf,
        addMultipleBooksToBookshelf,
        removeMultipleBooksFromBookshelf,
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
