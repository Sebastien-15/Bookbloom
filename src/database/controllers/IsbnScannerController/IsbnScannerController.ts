export interface ISBNBookData {
  title: string;
  authors: string[];
  releaseDate: string | null;
  description: string | null;
  pages: number | null;
  rating: number | undefined;
  coverUrl: string | null;
  genres: string[];
}

export interface ISBNProvider {
  name: string;
  fetchBook(isbn: string): Promise<ISBNBookData | null>;
}

export class ISBNLookupError extends Error {
  constructor(
    message: string,
    public code: "NETWORK" | "API" | "QUERY" | "UNKNOWN" = "UNKNOWN",
  ) {
    super(message);
    this.name = "ISBNLookupError";
  }
}

// ----------------------------------
// Main ISBN controller
// ----------------------------------

export default class ISBNController {
  private providers: ISBNProvider[];

  constructor(providers: ISBNProvider[]) {
    this.providers = providers;
  }

  async fetchBookDetails(isbn: string): Promise<ISBNBookData | null> {
    const cleanedISBN = isbn.replace(/[-\s]/g, "");

    if (!cleanedISBN) {
      throw new ISBNLookupError("An ISBN is required.", "UNKNOWN");
    }

    for (const provider of this.providers) {
      try {
        console.log(`Searching for ISBN through ${provider.name}...`);

        const result = await provider.fetchBook(cleanedISBN);

        if (result) {
          console.log(`Book found through ${provider.name}!`);
          return result;
        }

        console.log(`${provider.name} did not find the book. Trying next API.`);
      } catch (error) {
        console.warn(`${provider.name} lookup failed:`, error);
      }
    }

    console.log("No API could find this ISBN.");

    return null;
  }
}
