
import { renderHook, act } from "@testing-library/react-native";
import { useSQLiteContext } from "expo-sqlite";
import useBookContext from "../../../src/database/controllers/BookController/bookController";
import { Book, Genre } from "../../../src/database/utils/types";

jest.mock("expo-sqlite", () => ({
  useSQLiteContext: jest.fn(),
}));

jest.mock("../../../utils/saveBookCover", () => ({
  deleteBookCover: jest.fn(),
}));

describe("Book Controller - fetchBooks", () => {
  const mockGetAllAsync = jest.fn();
  const mockGetFirstAsync = jest.fn();
  const mockRunAsync = jest.fn();
  const mockWithTransactionAsync = jest.fn();

  const mockDatabase = {
    getAllAsync: mockGetAllAsync,
    getFirstAsync: mockGetFirstAsync,
    runAsync: mockRunAsync,
    withTransactionAsync: mockWithTransactionAsync,
  };

  const normalizeSql = (sql: string) =>
    sql.replace(/\s+/g, " ").trim();

  beforeEach(() => {
    jest.clearAllMocks();

    (useSQLiteContext as jest.Mock).mockReturnValue(mockDatabase);

    mockGetAllAsync.mockResolvedValue([]);
  });

  it("should fetch books with the default sorting options", async () => {
    const { result } = await renderHook(() => useBookContext());

    let books;

    await act(async () => {
      books = await result.current.fetchBooks();
    });

    expect(mockGetAllAsync).toHaveBeenCalledTimes(1);

    const query = normalizeSql(mockGetAllAsync.mock.calls[0][0]);

    expect(query).toContain("FROM books");
    expect(query).toContain("ORDER BY books.id DESC");
    expect(books).toEqual([]);
  });

  it("should sort books by title in ascending order", async () => {
    const { result } = await renderHook(() => useBookContext());

    await act(async () => {
      await result.current.fetchBooks({
        sortBy: "Title",
        order: "Ascending",
      });
    });

    const query = normalizeSql(mockGetAllAsync.mock.calls[0][0]);

    expect(query).toContain("ORDER BY books.title ASC");
  });

  it("should sort books by author in descending order", async () => {
    const { result } = await renderHook(() => useBookContext());

    await act(async () => {
      await result.current.fetchBooks({
        sortBy: "Author",
        order: "Descending",
      });
    });

    const query = normalizeSql(mockGetAllAsync.mock.calls[0][0]);

    expect(query).toContain("ORDER BY books.author DESC");
  });

  it("should sort books by personal rating", async () => {
    const { result } = await renderHook(() => useBookContext());

    await act(async () => {
      await result.current.fetchBooks({
        sortBy: "Rating",
        order: "Ascending",
      });
    });

    const query = normalizeSql(mockGetAllAsync.mock.calls[0][0]);

    expect(query).toContain("ORDER BY books.personal_rating ASC");
  });

  it("should sort books by page count", async () => {
    const { result } = await renderHook(() => useBookContext());

    await act(async () => {
      await result.current.fetchBooks({
        sortBy: "Page Count",
        order: "Descending",
      });
    });

    const query = normalizeSql(mockGetAllAsync.mock.calls[0][0]);

    expect(query).toContain("ORDER BY books.page_count DESC");
  });

  it("should filter books by title or author", async () => {
    const { result } = await renderHook(() => useBookContext());

    await act(async () => {
      await result.current.fetchBooks({
        filters: {
          search: "Dune",
        },
      });
    });

    const [query, ...params] = mockGetAllAsync.mock.calls[0];
    const normalizedQuery = normalizeSql(query);

    expect(normalizedQuery).toContain(
      "(books.title LIKE ? OR books.author LIKE ?)",
    );
    expect(params).toEqual(["%Dune%", "%Dune%"]);
  });

  it("should trim whitespace from search input", async () => {
    const { result } = await renderHook(() => useBookContext());

    await act(async () => {
      await result.current.fetchBooks({
        filters: {
          search: "  Dune  ",
        },
      });
    });

    const [, ...params] = mockGetAllAsync.mock.calls[0];

    expect(params).toEqual(["%Dune%", "%Dune%"]);
  });

  it("should filter by all selected genre IDs", async () => {
    const { result } = await renderHook(() => useBookContext());

    await act(async () => {
      await result.current.fetchBooks({
        filters: {
          genreIds: [1, 2],
        },
      });
    });

    const [query, ...params] = mockGetAllAsync.mock.calls[0];
    const normalizedQuery = normalizeSql(query);

    expect(normalizedQuery).toContain(
      "bg.genre_id IN (?, ?)",
    );
    expect(normalizedQuery).toContain(") = ?");

    expect(params).toEqual([1, 2, 2]);
  });

  it("should remove duplicate genre IDs", async () => {
    const { result } = await renderHook(() => useBookContext());

    await act(async () => {
      await result.current.fetchBooks({
        filters: {
          genreIds: [1, 2, 1, 2],
        },
      });
    });

    const [, ...params] = mockGetAllAsync.mock.calls[0];

    expect(params).toEqual([1, 2, 2]);
  });

  it("should filter by minimum page count", async () => {
    const { result } = await renderHook(() => useBookContext());

    await act(async () => {
      await result.current.fetchBooks({
        filters: {
          minPageCount: 300,
        },
      });
    });

    const [query, ...params] = mockGetAllAsync.mock.calls[0];

    expect(normalizeSql(query)).toContain("books.page_count >= ?");
    expect(params).toEqual([300]);
  });

  it("should filter by maximum page count", async () => {
    const { result } = await renderHook(() => useBookContext());

    await act(async () => {
      await result.current.fetchBooks({
        filters: {
          maxPageCount: 500,
        },
      });
    });

    const [query, ...params] = mockGetAllAsync.mock.calls[0];

    expect(normalizeSql(query)).toContain("books.page_count <= ?");
    expect(params).toEqual([500]);
  });

  it("should filter by personal ratings", async () => {
    const { result } = await renderHook(() => useBookContext());

    await act(async () => {
      await result.current.fetchBooks({
        filters: {
          personalRatings: [4],
        },
      });
    });

    const [query, ...params] = mockGetAllAsync.mock.calls[0];

    expect(normalizeSql(query)).toContain(
      "books.personal_rating BETWEEN ? AND ?",
    );
    expect(params).toEqual([4, 4.99]);
  });

  it("should filter by public ratings", async () => {
    const { result } = await renderHook(() => useBookContext());

    await act(async () => {
      await result.current.fetchBooks({
        filters: {
          publicRatings: [5],
        },
      });
    });

    const [query, ...params] = mockGetAllAsync.mock.calls[0];

    expect(normalizeSql(query)).toContain(
      "books.public_rating BETWEEN ? AND ?",
    );
    expect(params).toEqual([5, 5.99]);
  });

  it("should support multiple selected ratings", async () => {
    const { result } = await renderHook(() => useBookContext());

    await act(async () => {
      await result.current.fetchBooks({
        filters: {
          personalRatings: [3, 5],
        },
      });
    });

    const [query, ...params] = mockGetAllAsync.mock.calls[0];
    const normalizedQuery = normalizeSql(query);

    expect(normalizedQuery).toContain(
      "books.personal_rating BETWEEN ? AND ? OR books.personal_rating BETWEEN ? AND ?",
    );
    expect(params).toEqual([3, 3.99, 5, 5.99]);
  });

  it("should combine multiple filters using AND", async () => {
    const { result } = await renderHook(() => useBookContext());

    await act(async () => {
      await result.current.fetchBooks({
        filters: {
          search: "Dune",
          minPageCount: 300,
          maxPageCount: 600,
        },
      });
    });

    const [query, ...params] = mockGetAllAsync.mock.calls[0];
    const normalizedQuery = normalizeSql(query);

    expect(normalizedQuery).toContain("WHERE");
    expect(normalizedQuery).toContain(" AND ");
    expect(params).toEqual([
      "%Dune%",
      "%Dune%",
      300,
      600,
    ]);
  });

  it("should ignore invalid or empty filters", async () => {
    const { result } = await renderHook(() => useBookContext());

    await act(async () => {
      await result.current.fetchBooks({
        filters: {
          search: "   ",
          genreIds: [],
          minPageCount: NaN,
          maxPageCount: Infinity,
          personalRatings: [7, -1],
          publicRatings: [],
        },
      });
    });

    const [query, ...params] = mockGetAllAsync.mock.calls[0];
    const normalizedQuery = normalizeSql(query);

    expect(normalizedQuery).not.toContain("FROM books WHERE");
    expect(params).toEqual([]);
  });

  it("should return an empty array when the database query fails", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    mockGetAllAsync.mockRejectedValueOnce(
      new Error("Database failure"),
    );

    const { result } = await renderHook(() => useBookContext());

    let books;

    await act(async () => {
      books = await result.current.fetchBooks();
    });

    expect(books).toEqual([]);
    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });
});


describe("Book Controller - fetchBookById", () => {
  const mockGetAllAsync = jest.fn();
  const mockGetFirstAsync = jest.fn();
  const mockRunAsync = jest.fn();
  const mockWithTransactionAsync = jest.fn();

  const mockDatabase = {
    getAllAsync: mockGetAllAsync,
    getFirstAsync: mockGetFirstAsync,
    runAsync: mockRunAsync,
    withTransactionAsync: mockWithTransactionAsync,
  };

  const mockBookRow = {
    id: 1,
    title: "Dune",
    author: "Frank Herbert",
    publication_year: "1965",
    synopsis: "A science fiction novel.",
    page_count: 412,
    bookshelfId: 2,
    image_path: "dune.jpg",
    public_rating: 4.5,
    personal_rating: 5,
    registration_date: "2026-12-01",
    genres: JSON.stringify([
      { _id: 1, value: "Science Fiction" },
      { _id: 2, value: "Fantasy" },
    ]),
    readingEntries: JSON.stringify([
      {
        id: 10,
        book_id: 1,
        start_time: "2026-11-01",
        end_time: "2026-11-15",
        status: "Read",
      },
    ]),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (useSQLiteContext as jest.Mock).mockReturnValue(mockDatabase);
  });

  it("should fetch a book using its ID", async () => {
    mockGetFirstAsync.mockResolvedValueOnce(mockBookRow);

    const { result } = await renderHook(() => useBookContext());

    const book = await result.current.fetchBookById(1);

    expect(mockGetFirstAsync).toHaveBeenCalledTimes(1);

    const [query, bookId] = mockGetFirstAsync.mock.calls[0];

    expect(query).toContain("WHERE books.id = ?");
    expect(bookId).toBe(1);
    expect(book).toBeInstanceOf(Book);
  });

  it("should correctly map database fields to a Book instance", async () => {
    mockGetFirstAsync.mockResolvedValueOnce(mockBookRow);

    const { result } = await renderHook(() => useBookContext());

    const book = await result.current.fetchBookById(1);

    expect(book).toMatchObject({
      id: 1,
      title: "Dune",
      author: "Frank Herbert",
      publicationYear: "1965",
      synopsis: "A science fiction novel.",
      pageCount: 412,
      bookshelfId: 2,
      image_path: "dune.jpg",
      public_rating: 4.5,
      personal_rating: 5,
      registration_date: "2026-12-01",
    });
  });

  it("should convert genre JSON into Genre instances", async () => {
    mockGetFirstAsync.mockResolvedValueOnce(mockBookRow);

    const { result } = await renderHook(() => useBookContext());

    const book = await result.current.fetchBookById(1);

    expect(book?.genres).toHaveLength(2);
    expect(book?.genres[0]).toEqual({
      _id: 1,
      value: "Science Fiction",
    });
    expect(book?.genres[1]).toEqual({
      _id: 2,
      value: "Fantasy",
    });

    expect(book?.genres[0]).toBeInstanceOf(Genre);
  });

  it("should correctly map reading history entries", async () => {
    mockGetFirstAsync.mockResolvedValueOnce(mockBookRow);

    const { result } = await renderHook(() => useBookContext());

    const book = await result.current.fetchBookById(1);

    expect(book?.readingEntries).toHaveLength(1);

    expect(book?.readingEntries[0]).toEqual({
      id: 10,
      book_id: 1,
      start_time: "2026-11-01",
      end_time: "2026-11-15",
      status: "Read",
    });
  });

  it("should return null when the book does not exist", async () => {
    const consoleWarn = jest
      .spyOn(console, "warn")
      .mockImplementation(() => {});

    mockGetFirstAsync.mockResolvedValueOnce(null);

    const { result } = await renderHook(() => useBookContext());

    let book: Book | null = null;

    await act(async () => {
      book = await result.current.fetchBookById(999);
    });

    expect(book).toBeNull();
    expect(consoleWarn).toHaveBeenCalled();

    consoleWarn.mockRestore();
  });

  it("should return null when the database query fails", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    mockGetFirstAsync.mockRejectedValueOnce(
      new Error("Database failure"),
    );

    const { result } = await renderHook(() => useBookContext());

    const book = await result.current.fetchBookById(1);

    expect(book).toBeNull();
    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });
});


describe("Book Controller - fetchRecommendedBooks", () => {
  const mockGetAllAsync = jest.fn();
  const mockGetFirstAsync = jest.fn();
  const mockRunAsync = jest.fn();
  const mockWithTransactionAsync = jest.fn();

  const mockDatabase = {
    getAllAsync: mockGetAllAsync,
    getFirstAsync: mockGetFirstAsync,
    runAsync: mockRunAsync,
    withTransactionAsync: mockWithTransactionAsync,
  };

  const mockRecommendedBooks = [
    {
      id: 2,
      title: "Foundation",
      author: "Isaac Asimov",
      publication_year: "1951",
      synopsis: "A science fiction novel.",
      page_count: 255,
      bookshelfId: null,
      image_path: "foundation.jpg",
      public_rating: 4.5,
      personal_rating: 5,
      registration_date: "2026-12-01",
      similarity: 0.75,
      genres: JSON.stringify([
        { _id: 1, value: "Science Fiction" },
      ]),
      readingEntries: JSON.stringify([]),
    },
    {
      id: 3,
      title: "Hyperion",
      author: "Dan Simmons",
      publication_year: "1989",
      synopsis: "A science fiction novel.",
      page_count: 482,
      bookshelfId: null,
      image_path: "hyperion.jpg",
      public_rating: 4.2,
      personal_rating: 4,
      registration_date: "2026-12-02",
      similarity: 0.5,
      genres: JSON.stringify([
        { _id: 1, value: "Science Fiction" },
      ]),
      readingEntries: JSON.stringify([]),
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();

    (useSQLiteContext as jest.Mock).mockReturnValue(mockDatabase);

    mockGetAllAsync.mockResolvedValue([]);
  });

  it("should fetch recommendations using the supplied book ID", async () => {
    mockGetAllAsync.mockResolvedValueOnce(mockRecommendedBooks);

    const { result } = await renderHook(() => useBookContext());

    const books = await result.current.fetchRecommendedBooks(1);

    expect(mockGetAllAsync).toHaveBeenCalledTimes(1);

    const [query, ...params] = mockGetAllAsync.mock.calls[0];

    expect(query).toContain("WHERE book_id = ?");
    expect(params).toEqual([1, 1]);
    expect(books).toHaveLength(2);
  });

  it("should exclude the source book from recommendations", async () => {
    mockGetAllAsync.mockResolvedValueOnce(mockRecommendedBooks);

    const { result } = await renderHook(() => useBookContext());

    await result.current.fetchRecommendedBooks(1);

    const query = mockGetAllAsync.mock.calls[0][0];

    expect(query).toContain("WHERE bg.book_id != ?");
  });

  it("should calculate genre similarity using Jaccard similarity", async () => {
    mockGetAllAsync.mockResolvedValueOnce(mockRecommendedBooks);

    const { result } = await renderHook(() => useBookContext());

    await result.current.fetchRecommendedBooks(1);

    const query = mockGetAllAsync.mock.calls[0][0];

    expect(query).toContain("matching_genres");
    expect(query).toContain("candidate_genre_count");
    expect(query).toContain("CAST(matching_genres AS REAL)");
    expect(query).toContain("NULLIF");
  });

  it("should rank recommendations by similarity in descending order", async () => {
    mockGetAllAsync.mockResolvedValueOnce(mockRecommendedBooks);

    const { result } = await renderHook(() => useBookContext());

    await result.current.fetchRecommendedBooks(1);

    const query = mockGetAllAsync.mock.calls[0][0];

    expect(query).toContain("ranked_books.similarity DESC");
  });

  it("should use public rating as a secondary ranking criterion", async () => {
    mockGetAllAsync.mockResolvedValueOnce(mockRecommendedBooks);

    const { result } = await renderHook(() => useBookContext());

    await result.current.fetchRecommendedBooks(1);

    const query = mockGetAllAsync.mock.calls[0][0];

    expect(query).toContain("books.public_rating");
    expect(query).toContain("CAST(books.public_rating AS REAL)");
    expect(query).toContain("THEN -1");
  });

  it("should use book ID as the final ranking tiebreaker", async () => {
    mockGetAllAsync.mockResolvedValueOnce(mockRecommendedBooks);

    const { result } = await renderHook(() => useBookContext());

    await result.current.fetchRecommendedBooks(1);

    const query = mockGetAllAsync.mock.calls[0][0];

    expect(query).toContain("books.id ASC");
  });

  it("should limit recommendations to three books", async () => {
    mockGetAllAsync.mockResolvedValueOnce(mockRecommendedBooks);

    const { result } = await renderHook(() => useBookContext());

    await result.current.fetchRecommendedBooks(1);

    const query = mockGetAllAsync.mock.calls[0][0];

    expect(query).toContain("LIMIT 3");
  });

  it("should map recommended rows into Book instances", async () => {
    mockGetAllAsync.mockResolvedValueOnce(mockRecommendedBooks);

    const { result } = await renderHook(() => useBookContext());

    const books = await result.current.fetchRecommendedBooks(1);

    expect(books).toHaveLength(2);
    expect(books[0]).toBeInstanceOf(Book);

    expect(books[0]).toMatchObject({
      id: 2,
      title: "Foundation",
      author: "Isaac Asimov",
      public_rating: 4.5,
      personal_rating: 5,
    });
  });

  it("should return an empty array when no recommendations are found", async () => {
    mockGetAllAsync.mockResolvedValueOnce([]);

    const { result } = await renderHook(() => useBookContext());

    const books = await result.current.fetchRecommendedBooks(1);

    expect(books).toEqual([]);
  });

  it("should return an empty array when the database query fails", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    mockGetAllAsync.mockRejectedValueOnce(
      new Error("Database failure"),
    );

    const { result } = await renderHook(() => useBookContext());

    const books = await result.current.fetchRecommendedBooks(1);

    expect(books).toEqual([]);
    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });
});


describe("Book Controller - addBook", () => {
  const mockGetAllAsync = jest.fn();
  const mockGetFirstAsync = jest.fn();
  const mockRunAsync = jest.fn();
  const mockWithTransactionAsync = jest.fn();

  const mockDatabase = {
    getAllAsync: mockGetAllAsync,
    getFirstAsync: mockGetFirstAsync,
    runAsync: mockRunAsync,
    withTransactionAsync: mockWithTransactionAsync,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (useSQLiteContext as jest.Mock).mockReturnValue(mockDatabase);
  });

  it("should insert a book with the correct SQL statement", async () => {
    mockRunAsync.mockResolvedValueOnce({
      lastInsertRowId: 10,
    });

    const { result } = await renderHook(() => useBookContext());

    await result.current.addBook({
      title: "Dune",
      author: "Frank Herbert",
      genres: [],
    });

    const [query] = mockRunAsync.mock.calls[0];

    expect(query).toContain("INSERT INTO books");
    expect(query).toContain("title");
    expect(query).toContain("author");
    expect(query).toContain("publication_year");
    expect(query).toContain("page_count");
  });

  it("should pass the correct book properties to SQLite", async () => {
    mockRunAsync.mockResolvedValueOnce({
      lastInsertRowId: 10,
    });

    const { result } = await renderHook(() => useBookContext());

    await result.current.addBook({
      title: "Dune",
      author: "Frank Herbert",
      publicationYear: "1965",
      synopsis: "A science fiction novel.",
      pageCount: 412,
      image_path: "dune.jpg",
      personal_rating: 5,
      public_rating: 4.5,
      genres: [],
    });

    const [, params] = mockRunAsync.mock.calls[0];

    expect(params).toEqual([
      "Dune",
      "Frank Herbert",
      "1965",
      "A science fiction novel.",
      412,
      "dune.jpg",
      5,
      4.5,
    ]);
  });

  it("should replace missing optional fields with null", async () => {
    mockRunAsync.mockResolvedValueOnce({
      lastInsertRowId: 10,
    });

    const { result } = await renderHook(() => useBookContext());

    await result.current.addBook({
      genres: [],
    });

    const [, params] = mockRunAsync.mock.calls[0];

    expect(params).toEqual([
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
    ]);
  });

  it("should return the generated book ID after a successful insertion", async () => {
    mockRunAsync.mockResolvedValueOnce({
      lastInsertRowId: 42,
    });

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.addBook({
      title: "Dune",
      author: "Frank Herbert",
      genres: [],
    });

    expect(response).toEqual({
      result: true,
      book_id: 42,
    });
  });

  it("should return false when the database insertion fails", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    mockRunAsync.mockRejectedValueOnce(
      new Error("Database insertion failed"),
    );

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.addBook({
      title: "Dune",
      author: "Frank Herbert",
      genres: [],
    });

    expect(response).toEqual({
      result: false,
    });

    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });
});


describe("Book Controller - editBook", () => {
  const mockGetAllAsync = jest.fn();
  const mockGetFirstAsync = jest.fn();
  const mockRunAsync = jest.fn();
  const mockWithTransactionAsync = jest.fn();

  const mockDatabase = {
    getAllAsync: mockGetAllAsync,
    getFirstAsync: mockGetFirstAsync,
    runAsync: mockRunAsync,
    withTransactionAsync: mockWithTransactionAsync,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (useSQLiteContext as jest.Mock).mockReturnValue(mockDatabase);
  });

  const validBook = {
    id: 10,
    title: "Dune",
    author: "Frank Herbert",
    publicationYear: "1965",
    synopsis: "A science fiction novel.",
    pageCount: 412,
    image_path: "dune.jpg",
    personal_rating: 5,
    public_rating: 4.5,
    genres: [],
  };

  it("should update a book using the correct SQL statement", async () => {
    mockRunAsync.mockResolvedValueOnce({
      changes: 1,
    });

    const { result } = await renderHook(() => useBookContext());

    await result.current.editBook(validBook);

    const [query] = mockRunAsync.mock.calls[0];

    expect(query).toContain("UPDATE books");
    expect(query).toContain("SET");
    expect(query).toContain("WHERE id = ?");
  });

  it("should pass book properties in the correct parameter order", async () => {
    mockRunAsync.mockResolvedValueOnce({
      changes: 1,
    });

    const { result } = await renderHook(() => useBookContext());

    await result.current.editBook(validBook);

    const [, params] = mockRunAsync.mock.calls[0];

    expect(params).toEqual([
      "Dune",
      "Frank Herbert",
      "1965",
      "A science fiction novel.",
      412,
      "dune.jpg",
      4.5,
      5,
      10,
    ]);
  });

  it("should return the existing book ID after a successful update", async () => {
    mockRunAsync.mockResolvedValueOnce({
      changes: 1,
    });

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.editBook(validBook);

    expect(response).toEqual({
      result: true,
      book_id: 10,
    });
  });

  it("should return false when the book ID is missing", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.editBook({
      title: "Dune",
      author: "Frank Herbert",
      genres: [],
    });

    expect(response).toEqual({
      result: false,
    });

    expect(mockRunAsync).not.toHaveBeenCalled();
    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });

  it("should return false when no database rows are updated", async () => {
    const consoleWarn = jest
      .spyOn(console, "warn")
      .mockImplementation(() => {});

    mockRunAsync.mockResolvedValueOnce({
      changes: 0,
    });

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.editBook(validBook);

    expect(response).toEqual({
      result: false,
    });

    expect(consoleWarn).toHaveBeenCalled();

    consoleWarn.mockRestore();
  });

  it("should replace missing optional fields with null", async () => {
    mockRunAsync.mockResolvedValueOnce({
      changes: 1,
    });

    const { result } = await renderHook(() => useBookContext());

    await result.current.editBook({
      id: 10,
      genres: [],
    });

    const [, params] = mockRunAsync.mock.calls[0];

    expect(params).toEqual([
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      10,
    ]);
  });

  it("should return false when the database update fails", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    mockRunAsync.mockRejectedValueOnce(
      new Error("Database update failed"),
    );

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.editBook(validBook);

    expect(response).toEqual({
      result: false,
    });

    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });
});


describe("Book Controller - deleteBook", () => {
  const mockGetAllAsync = jest.fn();
  const mockGetFirstAsync = jest.fn();
  const mockRunAsync = jest.fn();
  const mockWithTransactionAsync = jest.fn();

  const mockDatabase = {
    getAllAsync: mockGetAllAsync,
    getFirstAsync: mockGetFirstAsync,
    runAsync: mockRunAsync,
    withTransactionAsync: mockWithTransactionAsync,
  };

  const mockDeleteBookCover = require("../../../utils/saveBookCover")
    .deleteBookCover;

  const mockBookRow = {
    id: 10,
    title: "Dune",
    author: "Frank Herbert",
    publication_year: "1965",
    synopsis: "A science fiction novel.",
    page_count: 412,
    bookshelfId: null,
    image_path: "dune.jpg",
    public_rating: 4.5,
    personal_rating: 5,
    registration_date: "2026-12-01",
    genres: JSON.stringify([]),
    readingEntries: JSON.stringify([]),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (useSQLiteContext as jest.Mock).mockReturnValue(mockDatabase);
  });

  it("should fetch the book before deleting it", async () => {
    mockGetFirstAsync.mockResolvedValueOnce(mockBookRow);
    mockRunAsync.mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    await result.current.deleteBook(10);

    expect(mockGetFirstAsync).toHaveBeenCalledWith(
      expect.stringContaining("WHERE books.id = ?"),
      10,
    );
  });

  it("should delete the book using its ID", async () => {
    mockGetFirstAsync.mockResolvedValueOnce(mockBookRow);
    mockRunAsync.mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    await result.current.deleteBook(10);

    expect(mockRunAsync).toHaveBeenCalledWith(
      "DELETE FROM books WHERE id = ?;",
      [10],
    );
  });

  it("should delete the book cover when one exists", async () => {
    mockGetFirstAsync.mockResolvedValueOnce(mockBookRow);
    mockRunAsync.mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    await result.current.deleteBook(10);

    expect(mockDeleteBookCover).toHaveBeenCalledWith("dune.jpg");
  });

  it("should not delete a cover when the book has no image path", async () => {
    mockGetFirstAsync.mockResolvedValueOnce({
      ...mockBookRow,
      image_path: null,
    });

    mockRunAsync.mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    await result.current.deleteBook(10);

    expect(mockDeleteBookCover).not.toHaveBeenCalled();
  });

  it("should return true when the book is successfully deleted", async () => {
    mockGetFirstAsync.mockResolvedValueOnce(mockBookRow);
    mockRunAsync.mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.deleteBook(10);

    expect(response).toEqual({ result: true });
  });

  it("should return false when no book is deleted", async () => {
    const consoleWarn = jest
      .spyOn(console, "warn")
      .mockImplementation(() => {});

    mockGetFirstAsync.mockResolvedValueOnce(null);
    mockRunAsync.mockResolvedValueOnce({ changes: 0 });

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.deleteBook(10);

    expect(response).toEqual({ result: false });

    consoleWarn.mockRestore();
  });

  it("should return false when the database deletion fails", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    mockGetFirstAsync.mockResolvedValueOnce(mockBookRow);
    mockRunAsync.mockRejectedValueOnce(
      new Error("Database deletion failed"),
    );

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.deleteBook(10);

    expect(response).toEqual({ result: false });
    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });
});


describe("Book Controller - deleteMultipleBooks", () => {
  const mockGetAllAsync = jest.fn();
  const mockGetFirstAsync = jest.fn();
  const mockRunAsync = jest.fn();
  const mockWithTransactionAsync = jest.fn();

  const mockDatabase = {
    getAllAsync: mockGetAllAsync,
    getFirstAsync: mockGetFirstAsync,
    runAsync: mockRunAsync,
    withTransactionAsync: mockWithTransactionAsync,
  };

  const mockDeleteBookCover = require("../../../utils/saveBookCover")
    .deleteBookCover;

  const mockBookRow = {
    id: 1,
    title: "Dune",
    author: "Frank Herbert",
    publication_year: "1965",
    synopsis: "A science fiction novel.",
    page_count: 412,
    bookshelfId: null,
    image_path: "dune.jpg",
    public_rating: 4.5,
    personal_rating: 5,
    registration_date: "2026-12-01",
    genres: JSON.stringify([]),
    readingEntries: JSON.stringify([]),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (useSQLiteContext as jest.Mock).mockReturnValue(mockDatabase);

    mockWithTransactionAsync.mockImplementation(
      async (callback) => callback(),
    );
  });

  it("should return false when the ID list is empty", async () => {
    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.deleteMultipleBooks([]);

    expect(response).toEqual({ result: false });
    expect(mockWithTransactionAsync).not.toHaveBeenCalled();
  });

  it("should execute deletions inside a transaction", async () => {
    mockGetFirstAsync
      .mockResolvedValueOnce(mockBookRow)
      .mockResolvedValueOnce({ ...mockBookRow, id: 2 });

    mockRunAsync
      .mockResolvedValueOnce({ changes: 1 })
      .mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    await result.current.deleteMultipleBooks([1, 2]);

    expect(mockWithTransactionAsync).toHaveBeenCalledTimes(1);
  });

  it("should delete all requested books", async () => {
    mockGetFirstAsync
      .mockResolvedValueOnce(mockBookRow)
      .mockResolvedValueOnce({ ...mockBookRow, id: 2 });

    mockRunAsync
      .mockResolvedValueOnce({ changes: 1 })
      .mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.deleteMultipleBooks([1, 2]);

    expect(response).toEqual({ result: true });
    expect(mockRunAsync).toHaveBeenCalledTimes(2);
  });

  it("should delete cover files for books that have them", async () => {
    mockGetFirstAsync
      .mockResolvedValueOnce(mockBookRow)
      .mockResolvedValueOnce({
        ...mockBookRow,
        id: 2,
        image_path: "book2.jpg",
      });

    mockRunAsync
      .mockResolvedValueOnce({ changes: 1 })
      .mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    await result.current.deleteMultipleBooks([1, 2]);

    expect(mockDeleteBookCover).toHaveBeenCalledWith("dune.jpg");
    expect(mockDeleteBookCover).toHaveBeenCalledWith("book2.jpg");
  });

  it("should return false if one of the requested books is not deleted", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    mockGetFirstAsync
      .mockResolvedValueOnce(mockBookRow)
      .mockResolvedValueOnce(null);

    mockRunAsync.mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.deleteMultipleBooks([1, 2]);

    expect(response).toEqual({ result: false });
    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });

  it("should return false when the transaction fails", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    mockWithTransactionAsync.mockRejectedValueOnce(
      new Error("Transaction failed"),
    );

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.deleteMultipleBooks([1, 2]);

    expect(response).toEqual({ result: false });
    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });
});


describe("Book Controller - addReadingEntry", () => {
  const mockGetAllAsync = jest.fn();
  const mockGetFirstAsync = jest.fn();
  const mockRunAsync = jest.fn();
  const mockWithTransactionAsync = jest.fn();

  const mockDatabase = {
    getAllAsync: mockGetAllAsync,
    getFirstAsync: mockGetFirstAsync,
    runAsync: mockRunAsync,
    withTransactionAsync: mockWithTransactionAsync,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (useSQLiteContext as jest.Mock).mockReturnValue(mockDatabase);
  });

  const validEntry = {
    book_id: 10,
    start_time: "2026-11-01",
    end_time: "2026-11-15",
    status: "Read" as const,
  };

  it("should insert a reading entry using the correct SQL statement", async () => {
    mockRunAsync.mockResolvedValueOnce({
      lastInsertRowId: 25,
    });

    const { result } = await renderHook(() => useBookContext());

    await result.current.addReadingEntry(validEntry);

    const [query] = mockRunAsync.mock.calls[0];

    expect(query).toContain("INSERT INTO reading_history");
    expect(query).toContain("book_id");
    expect(query).toContain("start_time");
    expect(query).toContain("end_time");
  });

  it("should pass reading entry properties in the correct order", async () => {
    mockRunAsync.mockResolvedValueOnce({
      lastInsertRowId: 25,
    });

    const { result } = await renderHook(() => useBookContext());

    await result.current.addReadingEntry(validEntry);

    const [, params] = mockRunAsync.mock.calls[0];

    expect(params).toEqual([
      10,
      "2026-11-01",
      "2026-11-15",
    ]);
  });

  it("should return the generated entry ID after successful insertion", async () => {
    mockRunAsync.mockResolvedValueOnce({
      lastInsertRowId: 25,
    });

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.addReadingEntry(validEntry);

    expect(response).toEqual({
      result: true,
      entry_id: 25,
    });
  });

  it("should replace missing dates with null", async () => {
    mockRunAsync.mockResolvedValueOnce({
      lastInsertRowId: 26,
    });

    const { result } = await renderHook(() => useBookContext());

    await result.current.addReadingEntry({
      book_id: 10,
      start_time: undefined as unknown as string,
      end_time: null,
    });

    const [, params] = mockRunAsync.mock.calls[0];

    expect(params).toEqual([
      10,
      null,
      null,
    ]);
  });

  it("should return false when the database insertion fails", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    mockRunAsync.mockRejectedValueOnce(
      new Error("Reading entry insertion failed"),
    );

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.addReadingEntry(validEntry);

    expect(response).toEqual({
      result: false,
    });

    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });
});


describe("Book Controller - modifyReadingEntry", () => {
  const mockGetAllAsync = jest.fn();
  const mockGetFirstAsync = jest.fn();
  const mockRunAsync = jest.fn();
  const mockWithTransactionAsync = jest.fn();

  const mockDatabase = {
    getAllAsync: mockGetAllAsync,
    getFirstAsync: mockGetFirstAsync,
    runAsync: mockRunAsync,
    withTransactionAsync: mockWithTransactionAsync,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (useSQLiteContext as jest.Mock).mockReturnValue(mockDatabase);
  });

  const validEntry = {
    id: 25,
    book_id: 10,
    start_time: "2026-11-01",
    end_time: "2026-11-20",
    status: "Read" as const,
  };

  it("should update a reading entry using the correct SQL statement", async () => {
    mockRunAsync.mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    await result.current.modifyReadingEntry(validEntry);

    const [query] = mockRunAsync.mock.calls[0];
    const normalizedQuery = query.replace(/\s+/g, " ");

    expect(normalizedQuery).toContain("UPDATE reading_history");
    expect(normalizedQuery).toContain("SET start_time = ?");
    expect(normalizedQuery).toContain("end_time = ?");
    expect(normalizedQuery).toContain("WHERE id = ? AND book_id = ?");
  });

  it("should pass reading entry properties in the correct order", async () => {
    mockRunAsync.mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    await result.current.modifyReadingEntry(validEntry);

    const [, params] = mockRunAsync.mock.calls[0];

    expect(params).toEqual([
      "2026-11-01",
      "2026-11-20",
      25,
      10,
    ]);
  });

  it("should return true when the reading entry is successfully updated", async () => {
    mockRunAsync.mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.modifyReadingEntry(validEntry);

    expect(response).toEqual({ result: true });
  });

  it("should return false when the entry ID is missing", async () => {
    const consoleWarn = jest
      .spyOn(console, "warn")
      .mockImplementation(() => {});

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.modifyReadingEntry({
      book_id: 10,
      start_time: "2026-11-01",
      end_time: null,
      status: "Currently reading",
    });

    expect(response).toEqual({ result: false });
    expect(mockRunAsync).not.toHaveBeenCalled();
    expect(consoleWarn).toHaveBeenCalled();

    consoleWarn.mockRestore();
  });

  it("should return false when no database rows are updated", async () => {
    mockRunAsync.mockResolvedValueOnce({ changes: 0 });

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.modifyReadingEntry(validEntry);

    expect(response).toEqual({ result: false });
  });

  it("should replace missing dates with null", async () => {
    mockRunAsync.mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    await result.current.modifyReadingEntry({
      ...validEntry,
      start_time: undefined as unknown as string,
      end_time: null,
    });

    const [, params] = mockRunAsync.mock.calls[0];

    expect(params).toEqual([
      null,
      null,
      25,
      10,
    ]);
  });

  it("should return false when the database update fails", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    mockRunAsync.mockRejectedValueOnce(
      new Error("Reading entry update failed"),
    );

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.modifyReadingEntry(validEntry);

    expect(response).toEqual({ result: false });
    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });
});


describe("Book Controller - deleteReadingEntry", () => {
  const mockGetAllAsync = jest.fn();
  const mockGetFirstAsync = jest.fn();
  const mockRunAsync = jest.fn();
  const mockWithTransactionAsync = jest.fn();

  const mockDatabase = {
    getAllAsync: mockGetAllAsync,
    getFirstAsync: mockGetFirstAsync,
    runAsync: mockRunAsync,
    withTransactionAsync: mockWithTransactionAsync,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (useSQLiteContext as jest.Mock).mockReturnValue(mockDatabase);
  });

  it("should look up the book ID before deleting the reading entry", async () => {
    mockGetFirstAsync.mockResolvedValueOnce({ book_id: 10 });
    mockRunAsync.mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    await result.current.deleteReadingEntry(25);

    expect(mockGetFirstAsync).toHaveBeenCalledWith(
      "SELECT book_id FROM reading_history WHERE id = ?;",
      25,
    );
  });

  it("should delete the reading entry using its ID", async () => {
    mockGetFirstAsync.mockResolvedValueOnce({ book_id: 10 });
    mockRunAsync.mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    await result.current.deleteReadingEntry(25);

    expect(mockRunAsync).toHaveBeenCalledWith(
      "DELETE FROM reading_history WHERE id = ?;",
      25,
    );
  });

  it("should return the deleted entry's book ID after successful deletion", async () => {
    mockGetFirstAsync.mockResolvedValueOnce({ book_id: 10 });
    mockRunAsync.mockResolvedValueOnce({ changes: 1 });

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.deleteReadingEntry(25);

    expect(response).toEqual({
      result: true,
      book_id: 10,
    });
  });

  it("should return false when the reading entry does not exist", async () => {
    mockGetFirstAsync.mockResolvedValueOnce(null);

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.deleteReadingEntry(25);

    expect(response).toEqual({
      result: false,
    });

    expect(mockRunAsync).not.toHaveBeenCalled();
  });

  it("should return false when no database rows are deleted", async () => {
    mockGetFirstAsync.mockResolvedValueOnce({ book_id: 10 });
    mockRunAsync.mockResolvedValueOnce({ changes: 0 });

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.deleteReadingEntry(25);

    expect(response).toEqual({
      result: false,
      book_id: 10,
    });
  });

  it("should return false when the database lookup fails", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    mockGetFirstAsync.mockRejectedValueOnce(
      new Error("Reading entry lookup failed"),
    );

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.deleteReadingEntry(25);

    expect(response).toEqual({
      result: false,
    });

    expect(mockRunAsync).not.toHaveBeenCalled();
    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });

  it("should return false when the database deletion fails", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    mockGetFirstAsync.mockResolvedValueOnce({ book_id: 10 });

    mockRunAsync.mockRejectedValueOnce(
      new Error("Reading entry deletion failed"),
    );

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.deleteReadingEntry(25);

    expect(response).toEqual({
      result: false,
    });

    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });
});


describe("Book Controller - bookCount", () => {
  const mockGetAllAsync = jest.fn();
  const mockGetFirstAsync = jest.fn();
  const mockRunAsync = jest.fn();
  const mockWithTransactionAsync = jest.fn();

  const mockDatabase = {
    getAllAsync: mockGetAllAsync,
    getFirstAsync: mockGetFirstAsync,
    runAsync: mockRunAsync,
    withTransactionAsync: mockWithTransactionAsync,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (useSQLiteContext as jest.Mock).mockReturnValue(mockDatabase);
  });

  it("should execute the correct SQL count query", async () => {
    mockGetFirstAsync.mockResolvedValueOnce({ count: 15 });

    const { result } = await renderHook(() => useBookContext());

    await result.current.bookCount();

    expect(mockGetFirstAsync).toHaveBeenCalledWith(
      "SELECT COUNT(*) AS count FROM books;",
    );
  });

  it("should return the total number of books", async () => {
    mockGetFirstAsync.mockResolvedValueOnce({ count: 15 });

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.bookCount();

    expect(response).toBe(15);
  });

  it("should return zero when the database count is null", async () => {
    mockGetFirstAsync.mockResolvedValueOnce({ count: null });

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.bookCount();

    expect(response).toBe(0);
  });

  it("should return zero when the database returns no result", async () => {
    mockGetFirstAsync.mockResolvedValueOnce(null);

    const { result } = await renderHook(() => useBookContext());

    const response = await result.current.bookCount();

    expect(response).toBe(0);
  });
});



