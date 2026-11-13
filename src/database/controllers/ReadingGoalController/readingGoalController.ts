import { useSQLiteContext } from "expo-sqlite";

export interface ReadingGoal {
  id: number;
  year: number;
  book_count: number;
  status: "Completed" | "In Progress";
}

export interface GoalProgress {
  year: number;
  goal_count: number;
  books_read: number;
  remaining: number;
  percentage: number;
  status: string;
}

export interface ReadingCalendarEntry {
  book_id: number;
  title: string;
  author: string | null;
  image_path: string | null;
  page_count: number;
  average_pages_per_day: number;
}

export type ReadingCalendarDay = Record<string, ReadingCalendarEntry | null>;

interface ReadingRecord {
  book_id: number;
  title: string;
  author: string | null;
  image_path: string | null;
  page_count: number | null;
  start_date: string;
  end_date: string;
}

export interface ReadingGoalStats {
  mostReadGenre: {
    name: string;
    days: number;
  } | null;
  averageRating: number | null;
  totalReadTime: number;
}

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const useReadingGoalsController = () => {
  const db = useSQLiteContext();

  // Get a reading goal for a specific year
  const fetchReadingGoal = async (
    year: number,
  ): Promise<ReadingGoal | null> => {
    return await db.getFirstAsync<ReadingGoal>(
      `SELECT *
             FROM reading_goals
             WHERE year = ?
             LIMIT 1`,
      [year],
    );
  };

  // Create a new reading goal
  const createReadingGoal = async (
    book_count: number,
    year: number = new Date().getFullYear(),
  ): Promise<void> => {
    if (book_count <= 0) {
      throw new Error("Your reading goal must be greater than zero.");
    }

    const existingGoal = await fetchReadingGoal(year);

    if (existingGoal) {
      throw new Error(`A reading goal already exists for ${year}.`);
    }

    await db.runAsync(
      `INSERT INTO reading_goals (year, book_count, status)
             VALUES (?, ?, ?)`,
      [year, book_count, "In Progress"],
    );
  };

  // Edit only the current year's reading goal
  const editCurrentReadingGoal = async (book_count: number): Promise<void> => {
    const currentYear = new Date().getFullYear();

    if (book_count <= 0) {
      throw new Error("Your reading goal must be greater than zero.");
    }

    const currentGoal = await fetchReadingGoal(currentYear);

    if (!currentGoal) {
      throw new Error("You don't have a reading goal for this year.");
    }

    await db.runAsync(
      `UPDATE reading_goals
             SET book_count = ?
             WHERE id = ? AND year = ?`,
      [book_count, currentGoal.id, currentYear],
    );
  };

  // Delete a reading goal
  const deleteReadingGoal = async (goal_id: number): Promise<void> => {
    const result = await db.runAsync(
      `DELETE FROM reading_goals
             WHERE id = ?`,
      [goal_id],
    );

    if (result.changes === 0) {
      throw new Error("Reading goal could not be found.");
    }
  };

  const fetchAllReadingGoals = async (): Promise<ReadingGoal[]> => {
    try {
      const goals = await db.getAllAsync<ReadingGoal>(
        `SELECT * FROM reading_goals ORDER BY year DESC`,
      );

      return goals;
    } catch (error) {
      console.error("Error fetching reading goals:", error);
      throw error;
    }
  };

  // Calculate reading goal progress
  const fetchGoalProgress = async (
    year: number,
  ): Promise<GoalProgress | null> => {
    const goal = await fetchReadingGoal(year);

    if (!goal) {
      return null;
    }

    // Retrieve completed reading records
    const readingRecords = await db.getAllAsync<{
      book_id: number;
      end_time: string;
    }>(
      `SELECT book_id, end_time
         FROM reading_history
         WHERE book_id IS NOT NULL
           AND end_time IS NOT NULL`,
    );

    // Extract the year from dates formatted as M/D/YYYY
    const booksRead = new Set<number>();

    readingRecords.forEach((record) => {
      if (!record.end_time) return;

      const dateParts = record.end_time.trim().split("/");

      if (dateParts.length !== 3) return;

      const month = Number(dateParts[0]);
      const day = Number(dateParts[1]);
      const recordYear = Number(dateParts[2]);

      // Validate the date
      if (
        !Number.isInteger(month) ||
        !Number.isInteger(day) ||
        !Number.isInteger(recordYear) ||
        month < 1 ||
        month > 12 ||
        day < 1 ||
        day > new Date(Date.UTC(recordYear, month, 0)).getUTCDate()
      ) {
        return;
      }

      // Only count books completed in the requested year
      if (recordYear === year) {
        booksRead.add(record.book_id);
      }
    });

    const booksReadCount = booksRead.size;
    const remaining = Math.max(0, goal.book_count - booksReadCount);

    const percentage = Math.min(
      100,
      Math.round((booksReadCount / goal.book_count) * 100),
    );

    const status =
      booksReadCount >= goal.book_count ? "Completed" : "In Progress";

    // Update goal status
    await db.runAsync(
      `UPDATE reading_goals
         SET status = ?
         WHERE id = ?`,
      [status, goal.id],
    );

    return {
      year,
      goal_count: goal.book_count,
      books_read: booksReadCount,
      remaining,
      percentage,
      status,
    };
  };

  // Generate a calendar for a specific month
  const fetchReadingCalendar = async (
    year: number,
    month: number,
  ): Promise<ReadingCalendarDay> => {
    if (month < 1 || month > 12) {
      throw new Error("Month must be between 1 and 12.");
    }

    const parseDate = (value: string | null): string | null => {
      if (!value) return null;

      const parts = value.trim().split("/");

      if (parts.length !== 3) return null;

      const [monthPart, dayPart, yearPart] = parts.map(Number);

      if (
        !Number.isInteger(monthPart) ||
        !Number.isInteger(dayPart) ||
        !Number.isInteger(yearPart) ||
        monthPart < 1 ||
        monthPart > 12 ||
        dayPart < 1 ||
        dayPart > new Date(yearPart, monthPart, 0).getDate()
      ) {
        return null;
      }

      return `${yearPart}-${String(monthPart).padStart(2, "0")}-${String(dayPart).padStart(2, "0")}`;
    };

    const monthStart = `${year}-${String(month).padStart(2, "0")}-01`;

    const lastDay = new Date(year, month, 0).getDate();

    const monthEnd = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

    const today = parseDate(
      `${new Date().getMonth() + 1}/${new Date().getDate()}/${new Date().getFullYear()}`,
    )!;

    const records = await db.getAllAsync<{
      book_id: number;
      title: string;
      author: string | null;
      image_path: string | null;
      page_count: number | null;
      start_time: string;
      end_time: string | null;
    }>(
      `SELECT
            rh.book_id,
            b.title,
            b.author,
            b.image_path,
            b.page_count,
            rh.start_time,
            rh.end_time
         FROM reading_history rh
         JOIN books b ON b.id = rh.book_id
         WHERE rh.start_time IS NOT NULL`,
    );

    // Object with dates as keys
    const calendar: ReadingCalendarDay = {};

    for (let day = 1; day <= lastDay; day++) {
      const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

      calendar[date] = null;

      if (date > today) continue;

      for (const record of records) {
        const startDate = parseDate(record.start_time);
        const endDate = record.end_time ? parseDate(record.end_time) : today;

        if (
          !startDate ||
          !endDate ||
          record.page_count == null ||
          record.page_count <= 0
        ) {
          continue;
        }

        if (
          startDate > monthEnd ||
          endDate < monthStart ||
          date < startDate ||
          date > endDate
        ) {
          continue;
        }

        const start = new Date(`${startDate}T00:00:00Z`);
        const end = new Date(`${endDate}T00:00:00Z`);

        const duration =
          Math.floor(
            (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24),
          ) + 1;

        const averagePagesPerDay = record.page_count / Math.max(1, duration);

        const existingEntry = calendar[date];

        if (
          !existingEntry ||
          averagePagesPerDay > existingEntry.average_pages_per_day
        ) {
          calendar[date] = {
            book_id: record.book_id,
            title: record.title,
            author: record.author,
            image_path: record.image_path,
            page_count: record.page_count,
            average_pages_per_day: Number(averagePagesPerDay.toFixed(2)),
          };
        }
      }
    }

    return calendar;
  };

  const fetchReadingGoalStats = async (
    year: number,
  ): Promise<ReadingGoalStats> => {
    try {
      const records = await db.getAllAsync<{
        history_id: number;
        start_time: string;
        end_time: string;
        personal_rating: string | null;
        genre_name: string | null;
      }>(
        `SELECT
                rh.id AS history_id,
                rh.start_time,
                rh.end_time,
                b.personal_rating,
                g.name AS genre_name
            FROM reading_history rh
            JOIN books b ON b.id = rh.book_id
            LEFT JOIN book_genres bg ON bg.book_id = b.id
            LEFT JOIN genres g ON g.id = bg.genre_id
            WHERE rh.start_time IS NOT NULL
            AND rh.end_time IS NOT NULL`,
      );

      const parseDate = (value: string): Date | null => {
        const parts = value.split("/");

        if (parts.length !== 3) return null;

        const month = Number(parts[0]);
        const day = Number(parts[1]);
        const dateYear = Number(parts[2]);

        if (!month || !day || !dateYear) return null;

        const date = new Date(Date.UTC(dateYear, month - 1, day));

        if (
          date.getUTCMonth() !== month - 1 ||
          date.getUTCDate() !== day ||
          date.getUTCFullYear() !== dateYear
        ) {
          return null;
        }

        return date;
      };

      const MS_PER_DAY = 1000 * 60 * 60 * 24;

      const yearStart = Date.UTC(year, 0, 1);
      const yearEnd = Date.UTC(year, 11, 31);

      const genreDays: Record<string, number> = {};
      const uniqueReadingDays = new Set<string>();

      const processedHistory = new Map<
        number,
        {
          rating: number | null;
          genres: Set<string>;
          completedThisYear: boolean;
        }
      >();

      for (const record of records) {
        const startDate = parseDate(record.start_time);
        const endDate = parseDate(record.end_time);

        if (!startDate || !endDate || endDate < startDate) {
          continue;
        }

        const start = startDate.getTime();
        const end = endDate.getTime();

        const overlapStart = Math.max(start, yearStart);
        const overlapEnd = Math.min(end, yearEnd);

        if (overlapStart > overlapEnd) continue;

        const days = Math.floor((overlapEnd - overlapStart) / MS_PER_DAY) + 1;

        // Count each calendar day only once for total reading time.
        for (let date = overlapStart; date <= overlapEnd; date += MS_PER_DAY) {
          uniqueReadingDays.add(new Date(date).toISOString().split("T")[0]);
        }

        let history = processedHistory.get(record.history_id);

        if (!history) {
          const parsedRating = record.personal_rating
            ? Number.parseFloat(record.personal_rating)
            : NaN;

          history = {
            rating: Number.isFinite(parsedRating) ? parsedRating : null,
            genres: new Set<string>(),
            completedThisYear: endDate.getUTCFullYear() === year,
          };

          processedHistory.set(record.history_id, history);
        }

        if (record.genre_name) {
          history.genres.add(record.genre_name);
        }

        // Count reading days toward each associated genre.
        // Multiple genres can receive credit for the same session.
        for (const genre of history.genres) {
          // Prevent duplicate genre counting for this history entry.
          // The actual aggregation happens below.
        }

        // Store the session's days for genre aggregation.
        (history as typeof history & { days?: number }).days = days;
      }

      let totalRating = 0;
      let ratedBookCount = 0;

      for (const history of processedHistory.values()) {
        if (history.completedThisYear && history.rating !== null) {
          totalRating += history.rating;
          ratedBookCount++;
        }

        const days =
          (
            history as typeof history & {
              days?: number;
            }
          ).days ?? 0;

        for (const genre of history.genres) {
          genreDays[genre] = (genreDays[genre] ?? 0) + days;
        }
      }

      const mostReadGenre = Object.entries(genreDays).sort(
        (a, b) => b[1] - a[1],
      )[0];

      return {
        mostReadGenre: mostReadGenre
          ? {
              name: mostReadGenre[0],
              days: mostReadGenre[1],
            }
          : null,

        averageRating:
          ratedBookCount > 0
            ? Number((totalRating / ratedBookCount).toFixed(2))
            : null,

        totalReadTime: uniqueReadingDays.size,
      };
    } catch (error) {
      console.error("Error fetching reading goal stats:", error);
      throw error;
    }
  };

  return {
    fetchReadingGoal,
    fetchAllReadingGoals,
    createReadingGoal,
    editCurrentReadingGoal,
    deleteReadingGoal,
    fetchGoalProgress,
    fetchReadingCalendar,
    fetchReadingGoalStats,
  };
};
