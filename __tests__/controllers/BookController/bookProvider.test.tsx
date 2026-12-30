
import React from "react";
import { renderHook, act } from "@testing-library/react-native";

import useBookContext from "../../../src/database/controllers/BookController/bookController";
import { BookProvider, useBookUiController } from "../../../src/database/controllers/BookController/bookProvider";

import { useGenreUiContext } from "../../../src/database/controllers/GenreController/genreProvider";
import { useBookshelfUiContext } from "../../../src/database/controllers/BookshelfController/bookshelfProvider";
import { useStatUiContext } from "../../../src/database/controllers/StatController/statProvider";
import { useMessageModal } from "../../../src/components/messageModal";

import { Book } from "../../../src/database/utils/types";

jest.mock("../../../src/database/controllers/BookController/bookController", () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock("../../../src/database/controllers/GenreController/genreProvider", () => ({
  useGenreUiContext: jest.fn(),
}));

jest.mock("../../../src/database/controllers/BookshelfController/bookshelfProvider", () => ({
  useBookshelfUiContext: jest.fn(),
}));

jest.mock("../../../src/database/controllers/StatController/statProvider", () => ({
  useStatUiContext: jest.fn(),
}));

jest.mock("../../../src/components/messageModal", () => ({
  useMessageModal: jest.fn(),
}));

describe("Book Provider", () => {
  const mockBook = {
    id: 1,
    title: "Dune",
    author: "Frank Herbert",
  } as Book;

  const mockBookController = {
    fetchBooks: jest.fn(),
    fetchBookById: jest.fn(),
    fetchRecommendedBooks: jest.fn(),
    addBook: jest.fn(),
    editBook: jest.fn(),
    deleteBook: jest.fn(),
    deleteMultipleBooks: jest.fn(),
    addReadingEntry: jest.fn(),
    modifyReadingEntry: jest.fn(),
    deleteReadingEntry: jest.fn(),
    bookCount: jest.fn(),
  };

  const mockGenreContext = {
    addBookToGenre: jest.fn(),
    clearBookGenre: jest.fn(),
  };

  const mockBookshelfContext = {
    addBookToBookshelf: jest.fn(),
  };

  const mockStatContext = {
    fetchStats: jest.fn(),
  };

  const mockShowMessage = jest.fn();

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <BookProvider>{children}</BookProvider>
  );

  beforeEach(() => {
    jest.clearAllMocks();

    (useBookContext as jest.Mock).mockReturnValue(mockBookController);

    (useGenreUiContext as jest.Mock).mockReturnValue(mockGenreContext);

    (useBookshelfUiContext as jest.Mock).mockReturnValue(mockBookshelfContext);

    (useStatUiContext as jest.Mock).mockReturnValue(mockStatContext);

    (useMessageModal as jest.Mock).mockReturnValue({
      showMessage: mockShowMessage,
    });

    mockBookController.fetchBooks.mockResolvedValue([]);
    mockBookController.bookCount.mockResolvedValue(0);
    mockBookController.fetchBookById.mockResolvedValue(null);
    mockBookController.fetchRecommendedBooks.mockResolvedValue([]);

    mockStatContext.fetchStats.mockResolvedValue(undefined);
    mockGenreContext.addBookToGenre.mockResolvedValue(undefined);
    mockGenreContext.clearBookGenre.mockResolvedValue(undefined);
    mockBookshelfContext.addBookToBookshelf.mockResolvedValue(undefined);
  });

  // Tests go below.

it("should initialize with the correct default state", async () => {
  const { result } = await renderHook(
    () => useBookUiController(),
    { wrapper },
  );

  expect(result.current.booksList).toEqual([]);
  expect(result.current.bookCount).toBe(0);
  expect(result.current.sortBy).toBe("Recently Added");
  expect(result.current.order).toBe("Descending");
  expect(result.current.filters).toEqual({});
  expect(result.current.currentBook.id).toBeUndefined();
});

it("should fetch books when the provider mounts", async () => {
  await renderHook(
    () => useBookUiController(),
    { wrapper },
  );

  expect(mockBookController.fetchBooks).toHaveBeenCalledWith({
    sortBy: "Recently Added",
    order: "Descending",
    filters: {},
  });
});

it("should fetch the book count when the provider mounts", async () => {
  await renderHook(
    () => useBookUiController(),
    { wrapper },
  );

  expect(mockBookController.bookCount).toHaveBeenCalledTimes(1);
});

it("should update the books list after fetching books", async () => {
 mockBookController.fetchBooks.mockResolvedValue([mockBook]);

  const { result } = await renderHook(
    () => useBookUiController(),
    { wrapper },
  );

  await act(async () => {
    await result.current.fetchBooks();
  });

  expect(result.current.booksList).toEqual([mockBook]);
});

it("should support custom sorting and filtering options", async () => {
  const { result } = await renderHook(
    () => useBookUiController(),
    { wrapper },
  );

  const filters = { search: "Dune" };

  await act(async () => {
    await result.current.fetchBooks({
      sortBy: "Title",
      order: "Ascending",
      filters,
    });
  });

  expect(mockBookController.fetchBooks).toHaveBeenLastCalledWith({
    sortBy: "Title",
    order: "Ascending",
    filters,
  });
});


it("should update the sorting option", async () => {
  const { result } = await renderHook(
    () => useBookUiController(),
    { wrapper },
  );

  await act(async () => {
    result.current.setSortBy("Title");
  });

  expect(result.current.sortBy).toBe("Title");
});

it("should update the sort order", async () => {
  const { result } = await renderHook(
    () => useBookUiController(),
    { wrapper },
  );

  await act(async () => {
    result.current.setOrder("Ascending");
  });

  expect(result.current.order).toBe("Ascending");
});

it("should update the filters", async () => {
  const { result } = await renderHook(
    () => useBookUiController(),
    { wrapper },
  );

  const filters = { search: "Dune" };

  await act(async () => {
    result.current.setFilters(filters);
  });

  expect(result.current.filters).toEqual(filters);
});

it("should automatically fetch books when the sorting option changes", async () => {
  const { result } = await renderHook(
    () => useBookUiController(),
    { wrapper },
  );

  mockBookController.fetchBooks.mockClear();

  await act(async () => {
    result.current.setSortBy("Title");
  });

  expect(mockBookController.fetchBooks).toHaveBeenCalledWith({
    sortBy: "Title",
    order: "Descending",
    filters: {},
  });
});

it("should automatically fetch books when the sort order changes", async () => {
  const { result } = await renderHook(
    () => useBookUiController(),
    { wrapper },
  );

  mockBookController.fetchBooks.mockClear();

  await act(async () => {
    result.current.setOrder("Ascending");
  });

  expect(mockBookController.fetchBooks).toHaveBeenCalledWith({
    sortBy: "Recently Added",
    order: "Ascending",
    filters: {},
  });
});

it("should automatically fetch books when the filters change", async () => {
  const { result } = await renderHook(
    () => useBookUiController(),
    { wrapper },
  );

  mockBookController.fetchBooks.mockClear();

  const filters = { search: "Dune" };

  await act(async () => {
    result.current.setFilters(filters);
  });

  expect(mockBookController.fetchBooks).toHaveBeenCalledWith({
    sortBy: "Recently Added",
    order: "Descending",
    filters,
  });
});


describe("fetchBookById", () => {
  it("should return the requested book", async () => {
    mockBookController.fetchBookById.mockResolvedValue(mockBook);

    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    let response;

    await act(async () => {
      response = await result.current.fetchBookById(1);
    });

    expect(mockBookController.fetchBookById).toHaveBeenCalledWith(1);
    expect(response).toEqual(mockBook);
  });

  it("should return null when the book does not exist", async () => {
    mockBookController.fetchBookById.mockResolvedValue(null);

    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    let response;

    await act(async () => {
      response = await result.current.fetchBookById(999);
    });

    expect(response).toBeNull();
  });

  it("should return null when fetching the book fails", async () => {
    mockBookController.fetchBookById.mockRejectedValue(
      new Error("Database error"),
    );

    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    let response;

    await act(async () => {
      response = await result.current.fetchBookById(1);
    });

    expect(response).toBeNull();

    consoleError.mockRestore();
  });
});

describe("fetchRecommendedBooks", () => {
  it("should return recommended books", async () => {
    const recommendations = [mockBook];

    mockBookController.fetchRecommendedBooks.mockResolvedValue(
      recommendations,
    );

    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    let response;

    await act(async () => {
      response = await result.current.fetchRecommendedBooks(1);
    });

    expect(
      mockBookController.fetchRecommendedBooks,
    ).toHaveBeenCalledWith(1);

    expect(response).toEqual(recommendations);
  });

  it("should return an empty array when fetching recommendations fails", async () => {
    mockBookController.fetchRecommendedBooks.mockRejectedValue(
      new Error("Database error"),
    );

    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    let response;

    await act(async () => {
      response = await result.current.fetchRecommendedBooks(1);
    });

    expect(response).toEqual([]);

    consoleError.mockRestore();
  });
});

describe("setCurrentBook", () => {
  it("should update the currently selected book", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      result.current.setCurrentBook(mockBook);
    });

    expect(result.current.currentBook.id).toBe(1);
    expect(result.current.currentBook.title).toBe("Dune");
    expect(result.current.currentBook.author).toBe("Frank Herbert");
  });

  it("should reset unspecified fields when setting a new current book", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      result.current.setCurrentBook(mockBook);
    });

    await act(async () => {
      result.current.setCurrentBook({
        id: 2,
        title: "The Hobbit",
      });
    });

    expect(result.current.currentBook.id).toBe(2);
    expect(result.current.currentBook.title).toBe("The Hobbit");
    expect(result.current.currentBook.author).toBeUndefined();
  });
});


describe("addBook", () => {
  const newBook = {
    title: "Dune",
    author: "Frank Herbert",
    genres: [
      { _id: 1, value: "Science Fiction" },
      { _id: 2, value: "Fantasy" },
    ],
  };

  beforeEach(() => {
    mockBookController.addBook.mockResolvedValue({
      result: true,
      book_id: 10,
    });

    mockBookController.fetchBooks.mockResolvedValue([]);
    mockBookController.bookCount.mockResolvedValue(5);
  });

  it("should call the controller to add the book", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.addBook(newBook);
    });

    expect(mockBookController.addBook).toHaveBeenCalledWith(newBook);
  });

  it("should associate the book with its genres after successful insertion", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.addBook(newBook);
    });

    expect(mockGenreContext.addBookToGenre).toHaveBeenCalledTimes(2);
    expect(mockGenreContext.addBookToGenre).toHaveBeenCalledWith(10, 1);
    expect(mockGenreContext.addBookToGenre).toHaveBeenCalledWith(10, 2);
  });

  it("should update the book count after successful insertion", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.addBook(newBook);
    });

    expect(mockBookController.bookCount).toHaveBeenCalled();
    expect(result.current.bookCount).toBe(5);
  });

  it("should associate the book with a bookshelf when a bookshelf ID is provided", async () => {
    const bookWithBookshelf = {
      ...newBook,
      bookshelfId: 3,
    };

    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.addBook(bookWithBookshelf);
    });

    expect(
      mockBookshelfContext.addBookToBookshelf,
    ).toHaveBeenCalledWith(10, 3);
  });

  it("should display a success message after adding the book", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.addBook(newBook);
    });

    expect(mockShowMessage).toHaveBeenCalledWith({
      title: "Book Added!",
      message: "Dune has been added to your library successfully",
      type: "success",
    });
  });

  it("should display an error message when adding the book fails", async () => {
    mockBookController.addBook.mockResolvedValue({
      result: false,
    });

    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.addBook(newBook);
    });

    expect(mockShowMessage).toHaveBeenCalledWith({
      title: "Error",
      message:
        "An error occured while trying to add Dune to your library. Please try again",
      duration: 5000,
      type: "error",
    });

    expect(mockGenreContext.addBookToGenre).not.toHaveBeenCalled();
  });

  it("should refresh books and statistics after attempting to add a book", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    mockBookController.fetchBooks.mockClear();
    mockStatContext.fetchStats.mockClear();

    await act(async () => {
      await result.current.addBook(newBook);
    });

    expect(mockBookController.fetchBooks).toHaveBeenCalled();
    expect(mockStatContext.fetchStats).toHaveBeenCalledTimes(1);
  });
});


describe("editBook", () => {
  const editedBook = {
    id: 10,
    title: "Dune: Revised",
    author: "Frank Herbert",
    genres: [
      { _id: 1, value: "Science Fiction" },
      { _id: 2, value: "Fantasy" },
    ],
  };

  beforeEach(() => {
    mockBookController.editBook.mockResolvedValue({
      result: true,
      book_id: 10,
    });

    mockBookController.fetchBooks.mockResolvedValue([]);
    mockBookController.fetchBookById.mockResolvedValue(null);
  });

  it("should call the controller to edit the book", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.editBook(editedBook);
    });

    expect(mockBookController.editBook).toHaveBeenCalledWith(editedBook);
  });

  it("should clear existing genre associations after a successful edit", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.editBook(editedBook);
    });

    expect(mockGenreContext.clearBookGenre).toHaveBeenCalledWith(10);
  });

  it("should associate the edited book with its new genres", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.editBook(editedBook);
    });

    expect(mockGenreContext.addBookToGenre).toHaveBeenCalledTimes(2);
    expect(mockGenreContext.addBookToGenre).toHaveBeenCalledWith(10, 1);
    expect(mockGenreContext.addBookToGenre).toHaveBeenCalledWith(10, 2);
  });

  it("should parse genre JSON strings before associating genres", async () => {
    const bookWithJsonGenres = {
      ...editedBook,
      genres: JSON.stringify([
        { _id: 3, value: "Mystery" },
      ]) as any,
    };

    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.editBook(bookWithJsonGenres);
    });

    expect(mockGenreContext.addBookToGenre).toHaveBeenCalledWith(10, 3);
  });

  it("should ignore genres without an ID", async () => {
    const bookWithInvalidGenre = {
  ...editedBook,
  genres: [
    { _id: 1, value: "Science Fiction" },
    { _id: undefined, value: "Unknown" },
  ] as any,
};

    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.editBook(bookWithInvalidGenre);
    });

    expect(mockGenreContext.addBookToGenre).toHaveBeenCalledTimes(1);
    expect(mockGenreContext.addBookToGenre).toHaveBeenCalledWith(10, 1);
  });

  it("should associate the edited book with a bookshelf when provided", async () => {
    const bookWithBookshelf = {
      ...editedBook,
      bookshelfId: 3,
    };

    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.editBook(bookWithBookshelf);
    });

    expect(
      mockBookshelfContext.addBookToBookshelf,
    ).toHaveBeenCalledWith(10, 3);
  });

  it("should display a success message after editing the book", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.editBook(editedBook);
    });

    expect(mockShowMessage).toHaveBeenCalledWith({
      title: "Book Edited!",
      message: "Dune: Revised has been edited successfully",
      type: "success",
    });
  });

  
it("should refresh the currently selected book after editing it", async () => {
  const selectedBook = {
    ...mockBook,
    id: 10,
  } as Book;

  const updatedBook = {
    ...selectedBook,
    title: "Dune: Revised",
  } as Book;

  mockBookController.fetchBookById.mockResolvedValue(updatedBook);

  const { result } = await renderHook(
    () => useBookUiController(),
    { wrapper },
  );

  await act(async () => {
    result.current.setCurrentBook(selectedBook);
  });

  await act(async () => {
    await result.current.editBook(editedBook);
  });

  expect(mockBookController.fetchBookById).toHaveBeenCalledWith(10);
  expect(result.current.currentBook.title).toBe("Dune: Revised");
});


  it("should display an error message when editing the book fails", async () => {
    mockBookController.editBook.mockResolvedValue({
      result: false,
    });

    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.editBook(editedBook);
    });

    expect(mockShowMessage).toHaveBeenCalledWith({
      title: "Error",
      message:
        "An error occured while trying to edit Dune: Revised. Please try again",
      duration: 5000,
      type: "error",
    });

    expect(mockGenreContext.clearBookGenre).not.toHaveBeenCalled();
  });

  it("should refresh statistics after attempting to edit a book", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    mockStatContext.fetchStats.mockClear();

    await act(async () => {
      await result.current.editBook(editedBook);
    });

    expect(mockStatContext.fetchStats).toHaveBeenCalledTimes(1);
  });
});



describe("deleteBook", () => {
  beforeEach(() => {
    mockBookController.deleteBook.mockResolvedValue({
      result: true,
    });

    mockBookController.fetchBooks.mockResolvedValue([]);
    mockBookController.bookCount.mockResolvedValue(4);
  });

  it("should call the controller to delete the book", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.deleteBook(1);
    });

    expect(mockBookController.deleteBook).toHaveBeenCalledWith(1);
  });

  it("should update the book count after successful deletion", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      await result.current.deleteBook(1);
    });

    expect(mockBookController.bookCount).toHaveBeenCalled();
  });

  it("should refresh books and statistics after successful deletion", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    mockStatContext.fetchStats.mockClear();

    await act(async () => {
      await result.current.deleteBook(1);
    });

    expect(mockBookController.fetchBooks).toHaveBeenCalled();
    expect(mockStatContext.fetchStats).toHaveBeenCalledTimes(1);
  });

  
it("should display a success message after deleting the book", async () => {
  const { result } = await renderHook(
    () => useBookUiController(),
    { wrapper },
  );

  await act(async () => {
    result.current.setCurrentBook(mockBook);
  });

  await act(async () => {
    await result.current.deleteBook(1);
  });

  expect(mockShowMessage).toHaveBeenCalledWith({
    title: "Book Deleted!",
    message: "Dune has been deleted successfully",
    type: "success",
  });
});


  it("should clear the current book when the deleted book is selected", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      result.current.setCurrentBook(mockBook);
    });

    await act(async () => {
      await result.current.deleteBook(1);
    });

    expect(result.current.currentBook.id).toBeUndefined();
  });

  it("should not clear the current book when deleting a different book", async () => {
    const { result } = await renderHook(
      () => useBookUiController(),
      { wrapper },
    );

    await act(async () => {
      result.current.setCurrentBook(mockBook);
    });

    await act(async () => {
      await result.current.deleteBook(2);
    });

    expect(result.current.currentBook.id).toBe(1);
  });

  
it("should display an error message when deletion fails", async () => {
  mockBookController.deleteBook.mockResolvedValue({
    result: false,
  });

  const { result } = await renderHook(
    () => useBookUiController(),
    { wrapper },
  );

  await act(async () => {
    result.current.setCurrentBook(mockBook);
  });

  await act(async () => {
    await result.current.deleteBook(1);
  });

  expect(mockShowMessage).toHaveBeenCalledWith({
    title: "Error",
    message:
      "An error occured while trying to delete Dune. Please try again",
    duration: 5000,
    type: "error",
  });
});

});

});
