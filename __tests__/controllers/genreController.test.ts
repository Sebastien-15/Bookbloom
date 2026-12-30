
import { renderHook, act } from "@testing-library/react-native";
import { useSQLiteContext } from "expo-sqlite";
import useGenreContext from "../../src/database/controllers/GenreController/genreController";
import { Genre } from "../../src/database/utils/types";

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
  });

  describe("fetchGenres", () => {
    test("should retrieve genres and return Genre instances", async () => {
      mockGetAllAsync.mockResolvedValue([
        { id: 1, name: "Fantasy" },
        { id: 2, name: "Mystery" },
      ]);

      const { result } = await renderHook(() => useGenreContext());

      let genres: Genre[] = [];

      await act(async () => {
        genres = await result.current.fetchGenres();
      });

      expect(mockGetAllAsync).toHaveBeenCalledTimes(1);
      expect(genres).toHaveLength(2);
      expect(genres[0]).toBeInstanceOf(Genre);
      expect(genres[0]._id).toBe(1);
      expect(genres[0].value).toBe("Fantasy");
    });

    test("should return an empty array when the database query fails", async () => {
      mockGetAllAsync.mockRejectedValue(new Error("Database error"));

      const { result } = await renderHook(() => useGenreContext());

      let genres: Genre[] = [];

      await act(async () => {
        genres = await result.current.fetchGenres();
      });

      expect(genres).toEqual([]);
    });
  });

  describe("addBookToGenre", () => {
    test("should successfully associate a book with a genre", async () => {
      mockRunAsync.mockResolvedValue({
        lastInsertRowId: 10,
        changes: 1,
      });

      const { result } = await renderHook(() => useGenreContext());

      let response;

      await act(async () => {
        response = await result.current.addBookToGenre(1, 2);
      });

      expect(mockRunAsync).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO book_genres"),
        [1, 2],
      );

      expect(response).toEqual({ result: true });
    });

    test("should return false when insertion fails", async () => {
      mockRunAsync.mockRejectedValue(new Error("Insert failed"));

      const { result } = await renderHook(() => useGenreContext());

      let response;

      await act(async () => {
        response = await result.current.addBookToGenre(1, 2);
      });

      expect(response).toEqual({ result: false });
    });
  });

  describe("clearBookGenre", () => {
    test("should successfully clear genres associated with a book", async () => {
      mockRunAsync.mockResolvedValue({
        changes: 2,
      });

      const { result } = await renderHook(() => useGenreContext());

      let response;

      await act(async () => {
        response = await result.current.clearBookGenre(1);
      });

      expect(mockRunAsync).toHaveBeenCalledWith(
        expect.stringContaining("DELETE FROM book_genres"),
        [1],
      );

      expect(response).toEqual({ result: true });
    });

    test("should return false when deletion fails", async () => {
      mockRunAsync.mockRejectedValue(new Error("Delete failed"));

      const { result } = await renderHook(() => useGenreContext());

      let response;

      await act(async () => {
        response = await result.current.clearBookGenre(1);
      });

      expect(response).toEqual({ result: false });
    });
  });

  describe("getOrCreateGenre", () => {
    test("should return an existing genre without inserting another", async () => {
      mockGetFirstAsync.mockResolvedValue({
        id: 1,
        name: "Fantasy",
      });

      const { result } = await renderHook(() => useGenreContext());

      let genre;

      await act(async () => {
        genre = await result.current.getOrCreateGenre("Fantasy");
      });

      expect(genre).toBeInstanceOf(Genre);
      expect(genre?._id).toBe(1);
      expect(mockRunAsync).not.toHaveBeenCalled();
    });

    test("should create a genre when it does not exist", async () => {
      mockGetFirstAsync.mockResolvedValue(null);
      mockRunAsync.mockResolvedValue({
        lastInsertRowId: 50,
      });

      const { result } = await renderHook(() => useGenreContext());

      let genre;

      await act(async () => {
        genre = await result.current.getOrCreateGenre("Science Fiction");
      });

      expect(mockRunAsync).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO genres"),
        ["Science Fiction"],
      );

      expect(genre).toBeInstanceOf(Genre);
      expect(genre?._id).toBe(50);
    });

    test("should trim whitespace before searching and inserting", async () => {
      mockGetFirstAsync.mockResolvedValue(null);
      mockRunAsync.mockResolvedValue({
        lastInsertRowId: 51,
      });

      const { result } = await renderHook(() => useGenreContext());

      await act(async () => {
        await result.current.getOrCreateGenre("  Fantasy  ");
      });

      expect(mockGetFirstAsync).toHaveBeenCalledWith(
        expect.stringContaining("COLLATE NOCASE"),
        ["Fantasy"],
      );

      expect(mockRunAsync).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO genres"),
        ["Fantasy"],
      );
    });

    test("should return null for an empty genre name", async () => {
      const { result } = await renderHook(() => useGenreContext());

      let genre;

      await act(async () => {
        genre = await result.current.getOrCreateGenre("   ");
      });

      expect(genre).toBeNull();
      expect(mockGetFirstAsync).not.toHaveBeenCalled();
      expect(mockRunAsync).not.toHaveBeenCalled();
    });

    test("should return null when the database operation fails", async () => {
      mockGetFirstAsync.mockRejectedValue(new Error("Database error"));

      const { result } = await renderHook(() => useGenreContext());

      let genre;

      await act(async () => {
        genre = await result.current.getOrCreateGenre("Fantasy");
      });

      expect(genre).toBeNull();
    });
  });

  describe("getOrCreateGenres", () => {
    test("should retrieve multiple genres", async () => {
      mockGetFirstAsync
        .mockResolvedValueOnce({ id: 1, name: "Fantasy" })
        .mockResolvedValueOnce({ id: 2, name: "Mystery" });

      const { result } = await renderHook(() => useGenreContext());

      let genres: Genre[] = [];

      await act(async () => {
        genres = await result.current.getOrCreateGenres([
          "Fantasy",
          "Mystery",
        ]);
      });

      expect(genres).toHaveLength(2);
      expect(genres[0]._id).toBe(1);
      expect(genres[1]._id).toBe(2);
    });

    test("should remove duplicate genres based on their IDs", async () => {
      mockGetFirstAsync
        .mockResolvedValueOnce({ id: 1, name: "Fantasy" })
        .mockResolvedValueOnce({ id: 1, name: "Fantasy" });

      const { result } = await renderHook(() => useGenreContext());

      let genres: Genre[] = [];

      await act(async () => {
        genres = await result.current.getOrCreateGenres([
          "Fantasy",
          "fantasy",
        ]);
      });

      expect(genres).toHaveLength(1);
      expect(genres[0]._id).toBe(1);
    });

    test("should skip genres that could not be retrieved or created", async () => {
      mockGetFirstAsync
        .mockResolvedValueOnce({ id: 1, name: "Fantasy" })
        .mockRejectedValueOnce(new Error("Database error"));

      const { result } = await renderHook(() => useGenreContext());

      let genres: Genre[] = [];

      await act(async () => {
        genres = await result.current.getOrCreateGenres([
          "Fantasy",
          "Mystery",
        ]);
      });

      expect(genres).toHaveLength(1);
      expect(genres[0]._id).toBe(1);
    });
  });
});
