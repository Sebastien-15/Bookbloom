// ----------------------------------
// Hardcover API implementation
// ----------------------------------

import {
  ISBNBookData,
  ISBNLookupError,
  ISBNProvider,
} from "../IsbnScannerController";

const HARDCOVER_QUERY = `
  query ($isbn: String!) {
    editions(where: { isbn_13: { _eq: $isbn } }, limit: 1) {
      title
      pages
      release_date
      image { url }
      book {
        title
        description
        pages
        release_date
        rating
        ratings_count
        cached_tags
        cached_image
        contributions { author { name } }
      }
    }
  }
`;

interface HardcoverResponse {
  data?: {
    editions?: {
      rating?: number | string | null;
      title?: string;
      pages?: number | null;
      release_date?: string | null;
      image?: { url?: string | null } | null;
      book?: {
        title?: string;
        rating?: number | string | null;
        description?: string | null;
        pages?: number | null;
        release_date?: string | null;
        cached_tags?: unknown;
        cached_image?: { url?: string | null } | null;
        contributions?: {
          author?: { name?: string | null } | null;
        }[];
      } | null;
    }[];
  };
  errors?: unknown[];
}

export class HardcoverProvider implements ISBNProvider {
  name = "Hardcover";

  async fetchBook(isbn: string): Promise<ISBNBookData | null> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    try {
      const raw = process.env.EXPO_PUBLIC_HARDCOVER_API_TOKEN ?? "";
      const token = raw.startsWith("Bearer ") ? raw : `Bearer ${raw}`;

      const response = await fetch("https://api.hardcover.app/v1/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: token,
        },
        body: JSON.stringify({
          query: HARDCOVER_QUERY,
          variables: { isbn },
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new ISBNLookupError(
          `Hardcover returned HTTP ${response.status}.`,
          "API",
        );
      }

      const json: HardcoverResponse = await response.json();

      if (json.errors?.length) {
        throw new ISBNLookupError(
          "The Hardcover lookup query failed.",
          "QUERY",
        );
      }

      const edition = json.data?.editions?.[0];

      if (!edition) return null;

      const book = edition.book ?? {};

      const authors = (book.contributions ?? [])
        .map((contribution) => contribution.author?.name)
        .filter((name): name is string => Boolean(name));

      let tags = book.cached_tags;

      if (typeof tags === "string") {
        try {
          tags = JSON.parse(tags);
        } catch {
          tags = null;
        }
      }

      const genreTags = (tags as { Genre?: unknown[] } | null)?.Genre ?? [];

      const genres = Array.from(
        new Set(
          genreTags
            .map((genre) =>
              typeof genre === "string"
                ? genre
                : (genre as { tag?: string })?.tag,
            )
            .filter((genre): genre is string => Boolean(genre)),
        ),
      ).slice(0, 5);

      const rawRating = edition.rating ?? book.rating;
      const numericRating = rawRating != null ? Number(rawRating) : undefined;

      return {
        title: book.title || edition.title || "",
        authors,
        releaseDate: edition.release_date || book.release_date || null,
        description: book.description ?? null,
        pages: edition.pages || book.pages || null,
        rating:
          numericRating !== undefined && Number.isFinite(numericRating)
            ? Math.ceil(numericRating * 10) / 10
            : undefined,
        coverUrl: edition.image?.url || book.cached_image?.url || null,
        genres,
      };
    } catch (error) {
      if (error instanceof ISBNLookupError) throw error;

      if (error instanceof Error && error.name === "AbortError") {
        throw new ISBNLookupError(
          "The Hardcover lookup request timed out.",
          "NETWORK",
        );
      }

      throw new ISBNLookupError("Could not connect to Hardcover.", "NETWORK");
    } finally {
      clearTimeout(timer);
    }
  }
}
