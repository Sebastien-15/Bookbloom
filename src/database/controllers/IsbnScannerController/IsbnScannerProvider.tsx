import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import ISBNController, {
  ISBNBookData,
  ISBNLookupError,
} from "./IsbnScannerController";

import { downloadCover } from "../../../../utils/dowloadBookImage";
import { Book } from "../../utils/types";

import { useBookUiController } from "../BookController/bookProvider";
import { useGenreUiContext } from "../GenreController/genreProvider";
import { HardcoverProvider } from "./APIs/Hardcover";

export type ISBNErrorCode = "NETWORK" | "API" | "QUERY" | "UNKNOWN";

interface ISBNLookupResult {
  book: Book | null;
  error: ISBNErrorCode | null;
}

interface ISBNContextType {
  isLoading: boolean;
  loaderText: string;
  fetchBookDetails: (isbn: string) => Promise<ISBNLookupResult>;
}

const ISBNContext = createContext<ISBNContextType | undefined>(undefined);

export function ISBNProvider({ children }: { children: React.ReactNode }) {
  const { setCurrentBook } = useBookUiController();
  const { getOrCreateGenres } = useGenreUiContext();

  const controller = useMemo(
    () =>
      new ISBNController([
        new HardcoverProvider(),
        // Add future API providers here, in fallback order.
      ]),
    [],
  );

  const [isLoading, setIsLoading] = useState(false);
  const [loaderText, setLoaderText] = useState("Fetching book information...");

  const fetchBookDetails = useCallback(
    async (isbn: string): Promise<ISBNLookupResult> => {
      try {
        setIsLoading(true);
        setLoaderText("Fetching book information...");

        const result: ISBNBookData | null =
          await controller.fetchBookDetails(isbn);

        // No API found a matching book.
        if (!result) {
          return { book: null, error: null };
        }

        setLoaderText("Downloading book cover...");
        const coverFile = await downloadCover(isbn, result.coverUrl);

        setLoaderText("Processing book genres...");
        const genres = await getOrCreateGenres(result.genres);

        setLoaderText("Formatting book information...");

        const newBook = new Book(
          undefined,
          result.title,
          result.authors.join(", "),
          result.releaseDate || undefined,
          result.description || undefined,
          result.pages || undefined,
          undefined,
          coverFile || undefined,
          result.rating,
          undefined,
          genres,
          undefined,
          undefined,
        );

        setCurrentBook(newBook);

        return { book: newBook, error: null };
      } catch (error) {
        console.error("Error processing ISBN lookup:", error);

        const errorCode: ISBNErrorCode =
          error instanceof ISBNLookupError ? error.code : "UNKNOWN";

        return { book: null, error: errorCode };
      } finally {
        setIsLoading(false);
      }
    },
    [controller, getOrCreateGenres, setCurrentBook],
  );

  return (
    <ISBNContext.Provider
      value={{
        isLoading,
        loaderText,
        fetchBookDetails,
      }}
    >
      {children}
    </ISBNContext.Provider>
  );
}

export function useISBNProvider() {
  const context = useContext(ISBNContext);

  if (!context) {
    throw new Error("useISBNProvider must be used within an ISBNProvider");
  }

  return context;
}
