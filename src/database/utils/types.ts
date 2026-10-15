export interface InsertBookPayload {
  id?: number;
  title?: string;
  author?: string;
  publicationYear?: number;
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

export class Book {
  id?: number;
  title?: string;
  author?: string;
  publicationYear?: number;
  synopsis?: string;
  pageCount?: number;
  bookshelfId?: number | null;
  image_path?: string | undefined;
  public_rating: number;
  personal_rating: number;
  genres: Genre[];

  constructor(
    id: number | undefined,
    title: string | undefined,
    author: string | undefined,
    publicationYear: number | undefined,
    synopsis: string | undefined,
    pageCount: number | undefined,
    bookshelfId: number | null = null,
    image_path: string | undefined,
    public_rating: number | undefined = 0,
    personal_rating: number | undefined = 0,
    genres: Genre[] = [],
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
    );
  }
}
