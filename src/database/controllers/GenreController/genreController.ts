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
        ORDER BY name ASC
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

  const clearBookGenre = async (book_id: number) => {
    try {
      const query = `
      DELETE FROM book_genres
      WHERE book_id = ?;
    `;

      const result = await db.runAsync(query, [book_id]);

      console.log(
        `✨ Successfully cleared genres for book ID: ${book_id}. ` +
          `Relationships removed: ${result.changes}`,
      );

      return { result: true };
    } catch (error) {
      console.error(
        "❌ Controller error during clearBookGenre execution:",
        error,
      );

      return { result: false };
    }
  };

  const getOrCreateGenre = async (rawName: string): Promise<Genre | null> => {
    try {
      const name = rawName.trim();
      if (!name) return null;

      // Case-insensitive match, so "fantasy" and "Fantasy" are the same genre
      const existing = await db.getFirstAsync<{ id: number; name: string }>(
        `SELECT id, name FROM genres WHERE name = ? COLLATE NOCASE`,
        [name],
      );

      if (existing) return new Genre(existing.id, existing.name);

      const result = await db.runAsync(`INSERT INTO genres (name) VALUES (?)`, [
        name,
      ]);

      console.log(
        `✨ Genre "${name}" created with local ID: ${result.lastInsertRowId}`,
      );
      return new Genre(result.lastInsertRowId, name);
    } catch (error) {
      console.error(
        "❌ Controller error during getOrCreateGenre execution:",
        error,
      );
      return null;
    }
  };

  const getOrCreateGenres = async (names: string[]): Promise<Genre[]> => {
    const genres: Genre[] = [];
    const seen = new Set<number>();

    for (const name of names) {
      const genre = await getOrCreateGenre(name);
      if (genre && !seen.has(genre._id)) {
        seen.add(genre._id);
        genres.push(genre);
      }
    }
    return genres;
  };
  return {
    fetchGenres,
    addBookToGenre,
    clearBookGenre,
    getOrCreateGenre,
    getOrCreateGenres,
  };
}
