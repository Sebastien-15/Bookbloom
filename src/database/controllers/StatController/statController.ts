import { useSQLiteContext } from "expo-sqlite";

export interface StatEntry {
  text: string;
  value: number;
}

export interface GenreRating extends StatEntry {}

type NumericField = {
  value: number;
};

export default function useStatContext() {
  const db = useSQLiteContext();

  // Percentage of books belonging to each genre.
  const fetchBooksPerGenre = async (): Promise<StatEntry[]> => {
    try {
      const query = `
        SELECT
          g.name AS text,
          ROUND(
            COUNT(DISTINCT bg.book_id) * 100.0 /
            NULLIF((SELECT COUNT(*) FROM books), 0),
            1
          ) AS value
        FROM genres g
        INNER JOIN book_genres bg ON bg.genre_id = g.id
        GROUP BY g.id, g.name
        ORDER BY value DESC, g.name ASC
      `;

      return await db.getAllAsync<StatEntry>(query);
    } catch (error) {
      console.error("❌ Error fetching books per genre:", error);
      return [];
    }
  };

  // Returns fixed rating ranges for public and personal ratings.
  // Other numeric fields retain the existing quartile distribution.
  const fetchNumericDistribution = async (
    column:
      | "personal_rating"
      | "page_count"
      | "publication_year"
      | "public_rating",
  ): Promise<StatEntry[]> => {
    try {
      const query = `
  SELECT
    ${
      column === "publication_year"
        ? "CAST(SUBSTR(publication_year, 1, 4) AS INTEGER)"
        : column
    } AS value
  FROM books
  WHERE ${column} IS NOT NULL
  ORDER BY value ASC
`;

      const rows = await db.getAllAsync<NumericField>(query);

      if (column === "personal_rating" || column === "public_rating") {
        const ratings = rows
          .map((row) => Number(row.value))
          .filter(
            (value) => Number.isFinite(value) && value >= 0 && value <= 5,
          );

        const ranges = [
          { text: "0.0–0.9", min: 0.0, max: 1.0 },
          { text: "1.0–1.9", min: 1.0, max: 2.0 },
          { text: "2.0–2.9", min: 2.0, max: 3.0 },
          { text: "3.0–3.9", min: 3.0, max: 4.0 },
          { text: "4.0–4.9", min: 4.0, max: 5.0 },
          { text: "5.0", min: 5.0, max: 5.0 },
        ];

        if (ratings.length === 0) {
          return ranges.map((range) => ({
            text: range.text,
            value: 0,
          }));
        }

        return ranges.map((range) => {
          const count = ratings.filter((rating) => {
            if (range.text === "5.0") {
              return rating === 5.0;
            }

            return rating >= range.min && rating < range.max;
          }).length;

          return {
            text: range.text,
            value: Math.round((count / ratings.length) * 1000) / 10,
          };
        });
      }

      // Page counts and publication years: quartile distribution.
      if (rows.length === 0) return [];

      const values = rows
        .map((row) => Number(row.value))
        .filter(Number.isFinite)
        .sort((a, b) => a - b);

      if (values.length === 0) return [];

      const quantile = (fraction: number): number => {
        const index = Math.floor((values.length - 1) * fraction);
        return values[index];
      };

      const q1 = quantile(0.25);
      const q2 = quantile(0.5);
      const q3 = quantile(0.75);

      const groups = [
        {
          text: `Q1 (≤ ${q1})`,
          count: values.filter((value) => value <= q1).length,
        },
        {
          text: `Q2 (${q1}–${q2}]`,
          count: values.filter((value) => value > q1 && value <= q2).length,
        },
        {
          text: `Q3 (${q2}–${q3}]`,
          count: values.filter((value) => value > q2 && value <= q3).length,
        },
        {
          text: `Q4 (> ${q3})`,
          count: values.filter((value) => value > q3).length,
        },
      ];

      return groups.map((group) => ({
        text: group.text,
        value: Math.round((group.count / values.length) * 1000) / 10,
      }));
    } catch (error) {
      console.error(`❌ Error fetching ${column} distribution:`, error);
      return [];
    }
  };

  const fetchBooksToPublicRatingDistribution = async (): Promise<StatEntry[]> =>
    fetchNumericDistribution("public_rating");

  const fetchBooksToPersonalRatingDistribution = async (): Promise<
    StatEntry[]
  > => fetchNumericDistribution("personal_rating");

  const fetchBooksToPageCountDistribution = async (): Promise<StatEntry[]> =>
    fetchNumericDistribution("page_count");

  const fetchBooksToReleaseYearDistribution = async (): Promise<StatEntry[]> =>
    fetchNumericDistribution("publication_year");

  // Average absolute difference between public and personal ratings.
  const fetchAverageRatingDifference = async (): Promise<number> => {
    try {
      const query = `
        SELECT AVG(ABS(personal_rating - public_rating)) AS value
        FROM books
        WHERE personal_rating IS NOT NULL
          AND public_rating IS NOT NULL
      `;

      const result = await db.getFirstAsync<NumericField>(query);

      return result?.value != null
        ? Math.round(Number(result.value) * 10) / 10
        : 0;
    } catch (error) {
      console.error("❌ Error fetching average rating difference:", error);
      return 0;
    }
  };

  // Highest-rated genre based on the user's personal ratings.
  const fetchHighestRatedPersonalGenre =
    async (): Promise<GenreRating | null> => {
      try {
        const query = `
          SELECT
            g.name AS text,
            ROUND(AVG(b.personal_rating), 2) AS value
          FROM genres g
          INNER JOIN book_genres bg ON bg.genre_id = g.id
          INNER JOIN books b ON b.id = bg.book_id
          WHERE b.personal_rating IS NOT NULL
          GROUP BY g.id, g.name
          ORDER BY value DESC, g.name ASC
          LIMIT 1
        `;

        return await db.getFirstAsync<GenreRating>(query);
      } catch (error) {
        console.error("❌ Error fetching highest-rated personal genre:", error);
        return null;
      }
    };

  // Highest-rated genre based on public ratings.
  const fetchHighestRatedPublicGenre =
    async (): Promise<GenreRating | null> => {
      try {
        const query = `
          SELECT
            g.name AS text,
            ROUND(AVG(b.public_rating), 2) AS value
          FROM genres g
          INNER JOIN book_genres bg ON bg.genre_id = g.id
          INNER JOIN books b ON b.id = bg.book_id
          WHERE b.public_rating IS NOT NULL
          GROUP BY g.id, g.name
          ORDER BY value DESC, g.name ASC
          LIMIT 1
        `;

        return await db.getFirstAsync<GenreRating>(query);
      } catch (error) {
        console.error("❌ Error fetching highest-rated public genre:", error);
        return null;
      }
    };

  // Average personal rating for each genre.
  const fetchAverageRatingPerGenre = async (): Promise<StatEntry[]> => {
    try {
      const query = `
        SELECT
          g.name AS text,
          ROUND(AVG(b.personal_rating), 2) AS value
        FROM genres g
        INNER JOIN book_genres bg ON bg.genre_id = g.id
        INNER JOIN books b ON b.id = bg.book_id
        WHERE b.personal_rating IS NOT NULL
        GROUP BY g.id, g.name
        ORDER BY value DESC, g.name ASC
      `;

      return await db.getAllAsync<StatEntry>(query);
    } catch (error) {
      console.error("❌ Error fetching average rating per genre:", error);
      return [];
    }
  };

  // Average time to finish a book, in days.
  const fetchAverageTimeToFinishBook = async (): Promise<number> => {
    try {
      const query = `
  WITH reading_durations AS (
  SELECT
    julianday(
      substr(
        re.end_time,
        instr(re.end_time, '/') +
        instr(substr(re.end_time, instr(re.end_time, '/') + 1), '/') + 1,
        4
      ) || '-' ||
      printf('%02d', CAST(substr(re.end_time, 1, instr(re.end_time, '/') - 1) AS INTEGER))
      || '-' ||
      printf('%02d', CAST(
        substr(
          re.end_time,
          instr(re.end_time, '/') + 1,
          instr(substr(re.end_time, instr(re.end_time, '/') + 1), '/') - 1
        ) AS INTEGER
      ))
    )
    -
    julianday(
      substr(
        re.start_time,
        instr(re.start_time, '/') +
        instr(substr(re.start_time, instr(re.start_time, '/') + 1), '/') + 1,
        4
      ) || '-' ||
      printf('%02d', CAST(substr(re.start_time, 1, instr(re.start_time, '/') - 1) AS INTEGER))
      || '-' ||
      printf('%02d', CAST(
        substr(
          re.start_time,
          instr(re.start_time, '/') + 1,
          instr(substr(re.start_time, instr(re.start_time, '/') + 1), '/') - 1
        ) AS INTEGER
      ))
    ) AS duration
  FROM reading_history re
  WHERE re.start_time IS NOT NULL
    AND re.end_time IS NOT NULL
)
SELECT ROUND(AVG(duration), 1) AS value
FROM reading_durations
WHERE duration >= 0;
`;

      const result = await db.getFirstAsync<NumericField>(query);

      return result?.value != null ? Number(result.value) : 0;
    } catch (error) {
      console.error("❌ Error fetching average time to finish book:", error);
      return 0;
    }
  };

  // Average time to finish a book for each genre, in days.
  const fetchAverageTimeToFinishBookPerGenre = async (): Promise<
    StatEntry[]
  > => {
    try {
      const query = `
  WITH reading_durations AS (
  SELECT
    re.book_id,
    (
      julianday(
        substr(
          re.end_time,
          instr(re.end_time, '/') +
          instr(substr(re.end_time, instr(re.end_time, '/') + 1), '/') + 1,
          4
        ) || '-' ||
        printf('%02d', CAST(substr(re.end_time, 1, instr(re.end_time, '/') - 1) AS INTEGER))
        || '-' ||
        printf('%02d', CAST(
          substr(
            re.end_time,
            instr(re.end_time, '/') + 1,
            instr(substr(re.end_time, instr(re.end_time, '/') + 1), '/') - 1
          ) AS INTEGER
        ))
      )
      -
      julianday(
        substr(
          re.start_time,
          instr(re.start_time, '/') +
          instr(substr(re.start_time, instr(re.start_time, '/') + 1), '/') + 1,
          4
        ) || '-' ||
        printf('%02d', CAST(substr(re.start_time, 1, instr(re.start_time, '/') - 1) AS INTEGER))
        || '-' ||
        printf('%02d', CAST(
          substr(
            re.start_time,
            instr(re.start_time, '/') + 1,
            instr(substr(re.start_time, instr(re.start_time, '/') + 1), '/') - 1
          ) AS INTEGER
        ))
      )
    ) AS duration
  FROM reading_history re
  WHERE re.start_time IS NOT NULL
    AND re.end_time IS NOT NULL
)
SELECT
  g.name AS text,
  ROUND(AVG(rd.duration), 1) AS value
FROM reading_durations rd
INNER JOIN books b ON b.id = rd.book_id
INNER JOIN book_genres bg ON bg.book_id = b.id
INNER JOIN genres g ON g.id = bg.genre_id
WHERE rd.duration >= 0
GROUP BY g.id, g.name
ORDER BY value DESC, g.name ASC;
`;

      return await db.getAllAsync<StatEntry>(query);
    } catch (error) {
      console.error(
        "❌ Error fetching average time to finish book per genre:",
        error,
      );
      return [];
    }
  };

  // Total time spent reading completed books, grouped by genre, in days.
  const fetchTotalReadingTimePerGenre = async (): Promise<StatEntry[]> => {
    try {
      const query = `
  WITH reading_durations AS (
  SELECT
    re.book_id,
    (
      julianday(
        substr(re.end_time,
          instr(re.end_time, '/') +
          instr(substr(re.end_time, instr(re.end_time, '/') + 1), '/') + 1,
          4
        ) || '-' ||
        printf('%02d', CAST(substr(re.end_time, 1, instr(re.end_time, '/') - 1) AS INTEGER))
        || '-' ||
        printf('%02d', CAST(
          substr(re.end_time, instr(re.end_time, '/') + 1,
            instr(substr(re.end_time, instr(re.end_time, '/') + 1), '/') - 1
          ) AS INTEGER
        ))
      )
      -
      julianday(
        substr(re.start_time,
          instr(re.start_time, '/') +
          instr(substr(re.start_time, instr(re.start_time, '/') + 1), '/') + 1,
          4
        ) || '-' ||
        printf('%02d', CAST(substr(re.start_time, 1, instr(re.start_time, '/') - 1) AS INTEGER))
        || '-' ||
        printf('%02d', CAST(
          substr(re.start_time, instr(re.start_time, '/') + 1,
            instr(substr(re.start_time, instr(re.start_time, '/') + 1), '/') - 1
          ) AS INTEGER
        ))
      )
    ) AS duration
  FROM reading_history re
  WHERE re.start_time IS NOT NULL
    AND re.end_time IS NOT NULL
)
SELECT
  g.name AS text,
  ROUND(SUM(rd.duration), 1) AS value
FROM reading_durations rd
INNER JOIN books b ON b.id = rd.book_id
INNER JOIN book_genres bg ON bg.book_id = b.id
INNER JOIN genres g ON g.id = bg.genre_id
WHERE rd.duration >= 0
GROUP BY g.id, g.name
ORDER BY value DESC, g.name ASC;
`;

      return await db.getAllAsync<StatEntry>(query);
    } catch (error) {
      console.error("❌ Error fetching total reading time per genre:", error);
      return [];
    }
  };

  return {
    fetchBooksPerGenre,
    fetchBooksToPublicRatingDistribution,
    fetchBooksToPersonalRatingDistribution,
    fetchBooksToPageCountDistribution,
    fetchBooksToReleaseYearDistribution,
    fetchAverageRatingDifference,
    fetchHighestRatedPersonalGenre,
    fetchHighestRatedPublicGenre,
    fetchAverageRatingPerGenre,
    fetchAverageTimeToFinishBook,
    fetchAverageTimeToFinishBookPerGenre,
    fetchTotalReadingTimePerGenre,
  };
}
