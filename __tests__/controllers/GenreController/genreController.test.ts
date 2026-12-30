
import { renderHook, act } from "@testing-library/react-native";
import { useSQLiteContext } from "expo-sqlite";
import useGenreContext from "../../../src/database/controllers/GenreController/genreController";
import { Genre } from "../../../src/database/utils/types";

jest.mock("expo-sqlite", () => ({
  useSQLiteContext: jest.fn(),
}));

const mockGetAllAsync = jest.fn();
const mockGetFirstAsync = jest.fn();
const mockRunAsync = jest.fn();

const mockDatabase = {
  getAllAsync: mockGetAllAsync,
  getFirstAsync: mockGetFirstAsync,
  runAsync: mockRunAsync,
};

describe("Genre Controller", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (useSQLiteContext as jest.Mock).mockReturnValue(mockDatabase);

    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // -----------------------------------------
  // fetchGenres
  // -----------------------------------------

  describe("fetchGenres", () => {
    it("should retrieve genres and return Genre instances", async () => {
      mockGetAllAsync.mockResolvedValue([
        { id: 1, name: "Fantasy" },
        { id: 2, name: "Mystery" },
      ]);

      const { result } = await renderHook(() => useGenreContext());

      let genres: Genre[] = [];

      await act(async () => {
        genres = await result.current.fetchGenres();
      });

      expect(genres).toHaveLength(2);
      expect(genres[0]).toBeInstanceOf(Genre);
      expect(genres[0]._id).toBe(1);
      expect(genres[0].value).toBe("Fantasy");
      expect(genres[1].value).toBe("Mystery");

      expect(mockGetAllAsync).toHaveBeenCalledTimes(1);
      expect(mockGetAllAsync).toHaveBeenCalledWith(
        expect.stringContaining("ORDER BY name ASC"),
      );
    });

    it("should return an empty array when the database query fails", async () => {
      mockGetAllAsync.mockRejectedValue(new Error("Database error"));

      const { result } = await renderHook(() => useGenreContext());

      let genres: Genre[] = [];

      await act(async () => {
        genres = await result.current.fetchGenres();
      });

      expect(genres).toEqual([]);
      expect(console.error).toHaveBeenCalled();
    });
  });

  // -----------------------------------------
  // addBookToGenre
  // -----------------------------------------

  describe("addBookToGenre", () => {
    it("should successfully associate a book with a genre", async () => {
      mockRunAsync.mockResolvedValue({
        lastInsertRowId: 10,
        changes: 1,
      });

      const { result } = await renderHook(() => useGenreContext());

      let response: { result: boolean } | undefined;

      await act(async () => {
        response = await result.current.addBookToGenre(5, 2);
      });

      expect(response).toEqual({ result: true });
      expect(mockRunAsync).toHaveBeenCalledTimes(1);

      expect(mockRunAsync).toHaveBeenCalledWith(
        expect.stringContaining(
          "INSERT INTO book_genres (book_id, genre_id)",
        ),
        [5, 2],
      );
    });

    it("should return false when insertion fails", async () => {
      mockRunAsync.mockRejectedValue(new Error("Insert failed"));

      const { result } = await renderHook(() => useGenreContext());

      let response: { result: boolean } | undefined;

      await act(async () => {
        response = await result.current.addBookToGenre(5, 2);
      });

      expect(response).toEqual({ result: false });
      expect(console.error).toHaveBeenCalled();
    });
  });

  // -----------------------------------------
  // clearBookGenre
  // -----------------------------------------

  describe("clearBookGenre", () => {
    it("should successfully clear genres associated with a book", async () => {
      mockRunAsync.mockResolvedValue({
        changes: 2,
        lastInsertRowId: 0,
      });

      const { result } = await renderHook(() => useGenreContext());

      let response: { result: boolean } | undefined;

      await act(async () => {
        response = await result.current.clearBookGenre(5);
      });

      expect(response).toEqual({ result: true });

      expect(mockRunAsync).toHaveBeenCalledWith(
        expect.stringContaining("DELETE FROM book_genres"),
        [5],
      );

      expect(mockRunAsync.mock.calls[0][0]).toContain(
        "WHERE book_id = ?",
      );
    });

    it("should return false when deletion fails", async () => {
      mockRunAsync.mockRejectedValue(new Error("Delete failed"));

      const { result } = await renderHook(() => useGenreContext());

      let response: { result: boolean } | undefined;

      await act(async () => {
        response = await result.current.clearBookGenre(5);
      });

      expect(response).toEqual({ result: false });
      expect(console.error).toHaveBeenCalled();
    });
  });

  // -----------------------------------------
  // getOrCreateGenre
  // -----------------------------------------

  describe("getOrCreateGenre", () => {
    it("should return an existing genre without inserting another", async () => {
      mockGetFirstAsync.mockResolvedValue({
        id: 1,
        name: "Fantasy",
      });

      const { result } = await renderHook(() => useGenreContext());

      let genre: Genre | null = new Genre(-10, "null");

      await act(async () => {
        genre = await result.current.getOrCreateGenre("Fantasy");
      });

      expect(genre).toBeInstanceOf(Genre)
      expect(genre._id || null).toBe(1);
      expect(genre?.value).toBe("Fantasy");

      expect(mockGetFirstAsync).toHaveBeenCalledTimes(1);
      expect(mockRunAsync).not.toHaveBeenCalled();
    });

    it("should create a genre when it does not exist", async () => {
      mockGetFirstAsync.mockResolvedValue(null);

      mockRunAsync.mockResolvedValue({
        lastInsertRowId: 15,
        changes: 1,
      });

      const { result } = await renderHook(() => useGenreContext());

      let genre: Genre | null = new Genre(-10, "null");

      await act(async () => {
        genre = await result.current.getOrCreateGenre("Western");
      });

      expect(genre).toBeInstanceOf(Genre);
      expect(genre?._id).toBe(15);
      expect(genre?.value).toBe("Western");

      expect(mockRunAsync).toHaveBeenCalledWith(
        "INSERT INTO genres (name) VALUES (?)",
        ["Western"],
      );
    });

    it("should trim whitespace before searching and inserting", async () => {
      mockGetFirstAsync.mockResolvedValue(null);

      mockRunAsync.mockResolvedValue({
        lastInsertRowId: 20,
        changes: 1,
      });

      const { result } = await renderHook(() => useGenreContext());

      let genre: Genre | null = new Genre(-10, "null");

      await act(async () => {
        genre = await result.current.getOrCreateGenre("  Horror  ");
      });

      expect(mockGetFirstAsync).toHaveBeenCalledWith(
        expect.stringContaining("COLLATE NOCASE"),
        ["Horror"],
      );

      expect(mockRunAsync).toHaveBeenCalledWith(
        expect.any(String),
        ["Horror"],
      );

      expect(genre?.value).toBe("Horror");
    });

    it("should perform a case-insensitive lookup", async () => {
      mockGetFirstAsync.mockResolvedValue({
        id: 1,
        name: "Fantasy",
      });

      const { result } = await renderHook(() => useGenreContext());

      let genre: Genre | null = new Genre(-10, "null");

      await act(async () => {
        genre = await result.current.getOrCreateGenre("fantasy");
      });

      expect(mockGetFirstAsync).toHaveBeenCalledWith(
        expect.stringContaining("COLLATE NOCASE"),
        ["fantasy"],
      );

      expect(genre?.value).toBe("Fantasy");
      expect(mockRunAsync).not.toHaveBeenCalled();
    });

    it("should return null for an empty genre name", async () => {
      const { result } = await renderHook(() => useGenreContext());

      let genre: Genre | null = null;

      await act(async () => {
        genre = await result.current.getOrCreateGenre("   ");
      });

      expect(genre).toBeNull();
      expect(mockGetFirstAsync).not.toHaveBeenCalled();
      expect(mockRunAsync).not.toHaveBeenCalled();
    });

    it("should return null when the database lookup fails", async () => {
      mockGetFirstAsync.mockRejectedValue(
        new Error("Database lookup failed"),
      );

      const { result } = await renderHook(() => useGenreContext());

      let genre: Genre | null = null;

      await act(async () => {
        genre = await result.current.getOrCreateGenre("Fantasy");
      });

      expect(genre).toBeNull();
      expect(console.error).toHaveBeenCalled();
    });

    it("should return null when genre insertion fails", async () => {
      mockGetFirstAsync.mockResolvedValue(null);
      mockRunAsync.mockRejectedValue(new Error("Insert failed"));

      const { result } = await renderHook(() => useGenreContext());

      let genre: Genre | null = null;

      await act(async () => {
        genre = await result.current.getOrCreateGenre("Western");
      });

      expect(genre).toBeNull();
      expect(console.error).toHaveBeenCalled();
    });
  });

  // -----------------------------------------
  // getOrCreateGenres
  // -----------------------------------------

  describe("getOrCreateGenres", () => {
    it("should retrieve multiple genres", async () => {
      mockGetFirstAsync
        .mockResolvedValueOnce({ id: 1, name: "Fantasy" })
        .mockResolvedValueOnce({ id: 2, name: "Mystery" })
        .mockResolvedValueOnce({ id: 3, name: "Romance" });

      const { result } = await renderHook(() => useGenreContext());

      let genres: Genre[] = [];

      await act(async () => {
        genres = await result.current.getOrCreateGenres([
          "Fantasy",
          "Mystery",
          "Romance",
        ]);
      });

      expect(genres).toHaveLength(3);
      expect(genres.map((genre) => genre.value)).toEqual([
        "Fantasy",
        "Mystery",
        "Romance",
      ]);

      expect(mockGetFirstAsync).toHaveBeenCalledTimes(3);
    });

    it("should remove duplicate genres based on their IDs", async () => {
      mockGetFirstAsync
        .mockResolvedValueOnce({ id: 1, name: "Fantasy" })
        .mockResolvedValueOnce({ id: 1, name: "Fantasy" })
        .mockResolvedValueOnce({ id: 2, name: "Mystery" });

      const { result } = await renderHook(() => useGenreContext());

      let genres: Genre[] = [];

      await act(async () => {
        genres = await result.current.getOrCreateGenres([
          "Fantasy",
          "fantasy",
          "Mystery",
        ]);
      });

      expect(genres).toHaveLength(2);
      expect(genres.map((genre) => genre._id)).toEqual([1, 2]);
    });

    it("should skip genres that could not be retrieved or created", async () => {
      mockGetFirstAsync
        .mockRejectedValueOnce(new Error("Lookup failed"))
        .mockResolvedValueOnce({ id: 2, name: "Mystery" });

      const { result } = await renderHook(() => useGenreContext());

      let genres: Genre[] = [];

      await act(async () => {
        genres = await result.current.getOrCreateGenres([
          "Fantasy",
          "Mystery",
        ]);
      });

      expect(genres).toHaveLength(1);
      expect(genres[0].value).toBe("Mystery");
    });

    it("should return an empty array when given no genre names", async () => {
      const { result } = await renderHook(() => useGenreContext());

      let genres: Genre[] = [];

      await act(async () => {
        genres = await result.current.getOrCreateGenres([]);
      });

      expect(genres).toEqual([]);
      expect(mockGetFirstAsync).not.toHaveBeenCalled();
    });
  });
});
