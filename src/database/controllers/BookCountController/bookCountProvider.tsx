import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import useBookContext from "../BookController/bookController";

interface BookCountContextType {
  bookCount: number;
  refreshBookCount: () => Promise<void>;
}

const BookCountContext = createContext<BookCountContextType | null>(null);

export function BookCountProvider({ children }: { children: React.ReactNode }) {
  const bookController = useBookContext();
  const [bookCount, setBookCount] = useState(0);

  const refreshBookCount = useCallback(async () => {
    try {
      const count = await bookController.bookCount();
      setBookCount(count);
    } catch (error) {
      console.error("Error fetching book count:", error);
    }
  }, [bookController]);

  useEffect(() => {
    void refreshBookCount();
  }, [refreshBookCount]);

  const value = useMemo(
    () => ({ bookCount, refreshBookCount }),
    [bookCount, refreshBookCount],
  );

  return (
    <BookCountContext.Provider value={value}>
      {children}
    </BookCountContext.Provider>
  );
}

export function useBookCountContext() {
  const context = useContext(BookCountContext);

  if (!context) {
    throw new Error(
      "useBookCountContext must be used within a BookCountProvider.",
    );
  }

  return context;
}
