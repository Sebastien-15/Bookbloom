
import React from "react";
import { renderHook, act, waitFor } from "@testing-library/react-native";
import { Genre } from "../../../src/database/utils/types";
import { GenreProvider, useGenreUiContext } from "../../../src/database/controllers/GenreController/genreProvider";
import useGenreContext from "../../../src/database/controllers/GenreController/genreController";

jest.mock("../../../src/database/controllers/GenreController/genreController", () => ({
  __esModule: true,
  default: jest.fn(),
}));

const mockFetchGenres = jest.fn();
const mockAddBookToGenre = jest.fn();
const mockClearBookGenre = jest.fn();
const mockGetOrCreateGenres = jest.fn();

const mockController = {
  fetchGenres: mockFetchGenres,
  addBookToGenre: mockAddBookToGenre,
  clearBookGenre: mockClearBookGenre,
  getOrCreateGenres: mockGetOrCreateGenres,
};

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <GenreProvider>{children}</GenreProvider>
);

describe("Genre Provider", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (useGenreContext as jest.Mock).mockReturnValue(mockController);

    mockFetchGenres.mockResolvedValue([]);
    mockAddBookToGenre.mockResolvedValue({ result: true });
    mockClearBookGenre.mockResolvedValue({ result: true });
    mockGetOrCreateGenres.mockResolvedValue([]);
  });

  describe("initialization", () => {
    it("should fetch genres when the provider mounts", async () => {
      const genres = [
        new Genre(1, "Fantasy"),
        new Genre(2, "Mystery"),
      ];

      mockFetchGenres.mockResolvedValue(genres);

      const { result } = await renderHook(
        () => useGenreUiContext(),
        { wrapper },
      );

      await waitFor(() => {
        expect(result.current.genres).toEqual(genres);
      });

      expect(mockFetchGenres).toHaveBeenCalledTimes(1);
    });

    it("should initially indicate that genres are loading", async () => {
      let resolveFetch!: (genres: Genre[]) => void;

      mockFetchGenres.mockReturnValue(
        new Promise<Genre[]>((resolve) => {
          resolveFetch = resolve;
        }),
      );

      const { result } = await renderHook(
        () => useGenreUiContext(),
        { wrapper },
      );

      expect(result.current.isLoading).toBe(true);

      await act(async () => {
        resolveFetch([new Genre(1, "Fantasy")]);
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe("fetchGenres", () => {
    it("should refresh the genre list when called", async () => {
      const initialGenres = [new Genre(1, "Fantasy")];
      const updatedGenres = [
        new Genre(1, "Fantasy"),
        new Genre(2, "Mystery"),
      ];

      mockFetchGenres
        .mockResolvedValueOnce(initialGenres)
        .mockResolvedValueOnce(updatedGenres);

      const { result } = await renderHook(
        () => useGenreUiContext(),
        { wrapper },
      );

      await waitFor(() => {
        expect(result.current.genres).toEqual(initialGenres);
      });

      await act(async () => {
        await result.current.fetchGenres();
      });

      expect(result.current.genres).toEqual(updatedGenres);
      expect(mockFetchGenres).toHaveBeenCalledTimes(2);
    });

    it("should clear genres if fetching unexpectedly rejects", async () => {
      mockFetchGenres.mockRejectedValueOnce(
        new Error("Database unavailable"),
      );

      const { result } = await renderHook(
        () => useGenreUiContext(),
        { wrapper },
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
        expect(result.current.genres).toEqual([]);
      });
    });
  });

  describe("addBookToGenre", () => {
    it("should delegate the operation to the controller", async () => {
      const { result } = await renderHook(
        () => useGenreUiContext(),
        { wrapper },
      );

      let response;

      await act(async () => {
        response = await result.current.addBookToGenre(5, 2);
      });

      expect(response).toEqual({ result: true });
      expect(mockAddBookToGenre).toHaveBeenCalledWith(5, 2);
    });

    it("should return the controller's failure response", async () => {
      mockAddBookToGenre.mockResolvedValue({ result: false });

      const { result } = await renderHook(
        () => useGenreUiContext(),
        { wrapper },
      );

      let response;

      await act(async () => {
        response = await result.current.addBookToGenre(5, 2);
      });

      expect(response).toEqual({ result: false });
    });
  });

  describe("clearBookGenre", () => {
    it("should delegate the operation to the controller", async () => {
      const { result } = await renderHook(
        () => useGenreUiContext(),
        { wrapper },
      );

      let response;

      await act(async () => {
        response = await result.current.clearBookGenre(5);
      });

      expect(response).toEqual({ result: true });
      expect(mockClearBookGenre).toHaveBeenCalledWith(5);
    });

    it("should return the controller's failure response", async () => {
      mockClearBookGenre.mockResolvedValue({ result: false });

      const { result } = await renderHook(
        () => useGenreUiContext(),
        { wrapper },
      );

      let response;

      await act(async () => {
        response = await result.current.clearBookGenre(5);
      });

      expect(response).toEqual({ result: false });
    });
  });

  describe("getOrCreateGenres", () => {
    it("should delegate genre creation and refresh the genre list", async () => {
      const createdGenres = [new Genre(2, "Mystery")];
      const refreshedGenres = [
        new Genre(1, "Fantasy"),
        new Genre(2, "Mystery"),
      ];

      mockGetOrCreateGenres.mockResolvedValue(createdGenres);
      mockFetchGenres
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce(refreshedGenres);

      const { result } = await renderHook(
        () => useGenreUiContext(),
        { wrapper },
      );

      let response: Genre[] = [];

      await act(async () => {
        response = await result.current.getOrCreateGenres(["Mystery"]);
      });

      expect(response).toEqual(createdGenres);
      expect(mockGetOrCreateGenres).toHaveBeenCalledWith(["Mystery"]);

      await waitFor(() => {
        expect(result.current.genres).toEqual(refreshedGenres);
      });

      expect(mockFetchGenres).toHaveBeenCalledTimes(2);
    });
  });

  describe("useGenreUiContext", () => {
    it("should throw an error when used outside GenreProvider", async () => {
  const consoleError = jest
    .spyOn(console, "error")
    .mockImplementation(() => {});

  await expect(
    renderHook(() => useGenreUiContext()),
  ).rejects.toThrow(
    "useGenreContext must be used within a GenreProvider",
  );

  consoleError.mockRestore();
});
  });
});
