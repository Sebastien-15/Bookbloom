import { useSQLiteContext } from "expo-sqlite";
import { Genre } from "../../utils/types";

export default function useGenreContext() {
  const db = useSQLiteContext();

  const fetchGenres = async (): Promise<Genre[]> => {
    try {
      const query = `
        SELECT 
          id, 
          name 
        FROM genres
        ORDER BY id ASC
      `;

      const rows = await db.getAllAsync<{ id: number; name: string }>(query);

      return rows.map((row) => new Genre(row.id, row.name));
    } catch (error) {
      console.error("❌ Controller error during fetchGenres execution:", error);
      return [];
    }
  };

  const addBookToGenre = async (book_id: number, genre_id: number) => {
    try {
      const query = `
          INSERT INTO book_genres (book_id, genre_id)
          VALUES (?, ?);
        `;

      const result = await db.runAsync(query, [book_id, genre_id]);

      console.log(
        `✨ Book genre successfully inserted with local ID: ${result.lastInsertRowId}`,
      );
      return { result: true };
    } catch (error) {
      console.error(
        "❌ Controller error during addBookToGenre execution:",
        error,
      );
      return { result: false };
    }
  };

  return { fetchGenres, addBookToGenre };
}
