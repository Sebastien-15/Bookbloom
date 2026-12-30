import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { Genre } from "../../utils/types";
import useGenreContext from "./genreController";

interface GenreContextType {
  genres: Genre[];
  fetchGenres: () => Promise<void>,
  addBookToGenre: (
    book_id: number,
    genre_id: number,
  ) => Promise<{
    result: boolean;
  }>;
  clearBookGenre: (book_id: number) => Promise<{
    result: boolean;
  }>;
  getOrCreateGenres: (names: string[]) => Promise<Genre[]>;
  isLoading: boolean;
}

const GenreContext = createContext<GenreContextType | undefined>(undefined);

export function GenreProvider({ children }: { children: ReactNode }) {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const context = useGenreContext();

  const fetchGenres = async () => {
  setIsLoading(true);

  try {
    const res = await context.fetchGenres();
    setGenres(res);
  } catch (error) {
    console.error("Error fetching genres in provider:", error);
    setGenres([]);
  } finally {
    setIsLoading(false);
  }
};

  const addBookToGenre = (book_id: number, genre_id: number) => {
    return context.addBookToGenre(book_id, genre_id);
  };

  const clearBookGenre = (book_id: number) => {
    return context.clearBookGenre(book_id);
  };

  const getOrCreateGenres = async (names: string[]) => {
  const res = await context.getOrCreateGenres(names);
  await fetchGenres();
  return res;
};

  useEffect(() => {
    fetchGenres();
  }, []);

  return (
    <GenreContext.Provider
      value={{
        genres,
        fetchGenres,
        isLoading,
        addBookToGenre,
        clearBookGenre,
        getOrCreateGenres,
      }}
    >
      {children}
    </GenreContext.Provider>
  );
}

export function useGenreUiContext() {
  const context = useContext(GenreContext);

  if (context === undefined) {
    throw new Error("useGenreContext must be used within a GenreProvider");
  }

  return context;
}
