import { TextProps, ViewStyle } from "react-native";

export interface InsertBookPayload {
  id?: number;
  title?: string;
  author?: string;
  publicationYear?: string;
  synopsis?: string;
  pageCount?: number;
  bookshelfId?: number | null;
  image_path?: string;
  public_rating?: number;
  personal_rating?: number;
  genres: Genre[];
}

export class Genre {
  _id: number;
  value: string;

  constructor(id: number, name: string) {
    this._id = id;
    this.value = name;
  }
}

export class Bookshelf {
  _id?: number;
  value?: string;
  description?: string;
  image_path?: string;

  constructor(
    id: number | undefined,
    name: string | undefined,
    description: string | undefined,
    image_path: string | undefined,
  ) {
    this._id = id;
    this.value = name;
    this.description = description;
    this.image_path = image_path;
  }

  copyWith(changes: Partial<Bookshelf>): Bookshelf {
    return new Bookshelf(
      changes._id !== undefined ? changes._id : this._id,
      changes.value !== undefined ? changes.value : this.value,
      changes.description !== undefined
        ? changes.description
        : this.description,
      changes.image_path !== undefined ? changes.image_path : this.image_path,
    );
  }
}

export interface ReadingEntry {
  id?: number;
  book_id: number;
  start_time: string;
  end_time: string | null;
  status: "Read" | "Not read" | "Currently reading" | "Invalid";
}

export class Book {
  id?: number;
  title?: string;
  author?: string;
  publicationYear?: string;
  synopsis?: string;
  pageCount?: number;
  bookshelfId?: number | null;
  image_path?: string | undefined;
  public_rating: number;
  personal_rating: number;
  genres: Genre[];
  readingEntries: ReadingEntry[];
  registration_date?: string;

  constructor(
    id: number | undefined,
    title: string | undefined,
    author: string | undefined,
    publicationYear: string | undefined,
    synopsis: string | undefined,
    pageCount: number | undefined,
    bookshelfId: number | null = null,
    image_path: string | undefined,
    public_rating: number | undefined = 0,
    personal_rating: number | undefined = 0,
    genres: Genre[] = [],
    readingEntries: ReadingEntry[] = [],
    registration_date: string | undefined,
  ) {
    this.id = id;
    this.title = title;
    this.author = author;
    this.publicationYear = publicationYear;
    this.synopsis = synopsis;
    this.pageCount = pageCount;
    this.bookshelfId = bookshelfId;
    this.image_path = image_path;
    this.public_rating = public_rating;
    this.personal_rating = personal_rating;
    this.genres = genres;
    this.readingEntries = readingEntries;
    this.registration_date = registration_date;
  }

  toPayload(): InsertBookPayload {
    return {
      id: this.id,
      title: this.title,
      author: this.author,
      publicationYear: this.publicationYear,
      synopsis: this.synopsis,
      pageCount: this.pageCount,
      bookshelfId: this.bookshelfId,
      image_path: this.image_path,
      genres: this.genres,
    };
  }

  copyWith(changes: Partial<Book>): Book {
    return new Book(
      changes.id !== undefined ? changes.id : this.id,
      changes.title !== undefined ? changes.title : this.title,
      changes.author !== undefined ? changes.author : this.author,
      changes.publicationYear !== undefined
        ? changes.publicationYear
        : this.publicationYear,
      changes.synopsis !== undefined ? changes.synopsis : this.synopsis || "",
      changes.pageCount !== undefined ? changes.pageCount : this.pageCount || 0,
      changes.bookshelfId !== undefined
        ? changes.bookshelfId
        : this.bookshelfId || null,
      changes.image_path !== undefined ? changes.image_path : this.image_path,
      changes.public_rating !== undefined
        ? changes.public_rating
        : this.public_rating,
      changes.personal_rating !== undefined
        ? changes.personal_rating
        : this.personal_rating,
      changes.genres !== undefined ? changes.genres : this.genres,
      changes.readingEntries !== undefined
        ? changes.readingEntries
        : this.readingEntries,
      changes.registration_date !== undefined
        ? changes.registration_date
        : this.registration_date,
    );
  }
}

export const SORT_OPTIONS = [
  "Recently Added",
  "Title",
  "Author",
  "Rating",
  "Page Count",
] as const;

export const ORDER = ["Ascending", "Descending"] as const;

export type SortOption = (typeof SORT_OPTIONS)[number];
export type SortOrder = (typeof ORDER)[number];

export interface BookFilters {
  search?: string;
  genreIds?: number[];
  minPageCount?: number;
  maxPageCount?: number;
  personalRatings?: number[];
  publicRatings?: number[];
}

export interface BookSearchOptions {
  sortBy?: SortOption;
  order?: SortOrder;
  filters?: BookFilters;
}

export type ChartEntry = {
  text: string;
  value: number;
};

export interface BookImageModalProps {
  visible: boolean;
  onClose: () => void;
  image: string | null;
}

export interface ModalConfig {
  title: string;
  message: string;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void | Promise<void>;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
}

export interface ModalContextType {
  showConfirm: (config: ModalConfig) => void;
}

export interface OptionItem {
  _id: string;
  value: string;
}

export type FilterValues = {
  genres: string[];
  personalRatings: string[];
  publicRatings: string[];
  bookshelves: string[];
};

export type Props = {
  onApply?: (filters: FilterValues) => void;
  availableGenres?: Genre[];
  availableBookshelves?: string[];
};

export type MarqueeProps = TextProps & {
  maxWidth?: number; // container grows to fit the text up to this width
  containerStyle?: ViewStyle;
  speed?: number; // pixels per second
  pause?: number; // ms to wait at each end
};

export type MessageType = "success" | "error" | "info";

export interface MessageConfig {
  title: string;
  message: string;
  type?: MessageType;
  duration?: number;
}

export interface MessageContextType {
  showMessage: (config: MessageConfig) => void;
}

export type SortButtonProps = {
  initialSort?: SortOption;
  onSortChange?: (sort: SortOption, order: SortOrder) => void;
};

export type FilterDefinition = {
    build: (value: unknown) => {
      sql: string;
      params: (string | number)[];
    } | null;
  };