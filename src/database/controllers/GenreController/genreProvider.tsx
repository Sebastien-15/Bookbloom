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
  fetchGenres: () => void;
  addBookToGenre: (book_id: number, genre_id: number) => void;
  isLoading: boolean;
}

const GenreContext = createContext<GenreContextType | undefined>(undefined);

export function GenreProvider({ children }: { children: ReactNode }) {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const context = useGenreContext();

  const fetchGenres = () => {
    context.fetchGenres().then((res: Genre[]) => {
      setGenres(res);
    });
  };

  const addBookToGenre = (book_id: number, genre_id: number) => {
    context.addBookToGenre(book_id, genre_id);
  };

  useEffect(() => {
    fetchGenres();
  }, []);

  return (
    <GenreContext.Provider
      value={{ genres, fetchGenres, isLoading, addBookToGenre }}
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
