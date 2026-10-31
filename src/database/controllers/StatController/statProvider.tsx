import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from "react";

import useStatContext, { StatEntry, GenreRating } from "./statController";

interface StatContextType {
  booksPerGenre: StatEntry[];
  publicRatingDistribution: StatEntry[];
  personalRatingDistribution: StatEntry[];
  pageCountDistribution: StatEntry[];
  releaseYearDistribution: StatEntry[];

  averageRatingDifference: number;
  highestRatedPersonalGenre: GenreRating | null;
  highestRatedPublicGenre: GenreRating | null;
  averageRatingPerGenre: StatEntry[];

  fetchBooksPerGenre: () => Promise<void>;
  fetchBooksToPublicRatingDistribution: () => Promise<void>;
  fetchBooksToPersonalRatingDistribution: () => Promise<void>;
  fetchBooksToPageCountDistribution: () => Promise<void>;
  fetchBooksToReleaseYearDistribution: () => Promise<void>;

  fetchAverageRatingDifference: () => Promise<void>;
  fetchHighestRatedPersonalGenre: () => Promise<void>;
  fetchHighestRatedPublicGenre: () => Promise<void>;
  fetchAverageRatingPerGenre: () => Promise<void>;

  averageTimeToFinishBook: number;
  averageTimeToFinishBookPerGenre: StatEntry[];
  totalReadingTimePerGenre: StatEntry[];

  fetchAverageTimeToFinishBook: () => Promise<void>;
  fetchAverageTimeToFinishBookPerGenre: () => Promise<void>;
  fetchTotalReadingTimePerGenre: () => Promise<void>;

  fetchStats: () => Promise<void>;
  isLoading: boolean;
}

const StatContext = createContext<StatContextType | undefined>(undefined);

export function StatProvider({ children }: { children: ReactNode }) {
  const [booksPerGenre, setBooksPerGenre] = useState<StatEntry[]>([]);

  const [publicRatingDistribution, setPublicRatingDistribution] = useState<
    StatEntry[]
  >([]);

  const [personalRatingDistribution, setPersonalRatingDistribution] = useState<
    StatEntry[]
  >([]);

  const [pageCountDistribution, setPageCountDistribution] = useState<
    StatEntry[]
  >([]);

  const [releaseYearDistribution, setReleaseYearDistribution] = useState<
    StatEntry[]
  >([]);

  const [averageRatingDifference, setAverageRatingDifference] =
    useState<number>(0);

  const [highestRatedPersonalGenre, setHighestRatedPersonalGenre] =
    useState<GenreRating | null>(null);

  const [highestRatedPublicGenre, setHighestRatedPublicGenre] =
    useState<GenreRating | null>(null);

  const [averageRatingPerGenre, setAverageRatingPerGenre] = useState<
    StatEntry[]
  >([]);
  const [averageTimeToFinishBook, setAverageTimeToFinishBook] =
    useState<number>(0);

  const [averageTimeToFinishBookPerGenre, setAverageTimeToFinishBookPerGenre] =
    useState<StatEntry[]>([]);

  const [totalReadingTimePerGenre, setTotalReadingTimePerGenre] = useState<
    StatEntry[]
  >([]);

  const [isLoading, setIsLoading] = useState(true);

  const context = useStatContext();

  const fetchBooksPerGenre = useCallback(async () => {
    const result = await context.fetchBooksPerGenre();
    setBooksPerGenre(result);
  }, [context.fetchBooksPerGenre]);

  const fetchBooksToPublicRatingDistribution = useCallback(async () => {
    const result = await context.fetchBooksToPublicRatingDistribution();
    setPublicRatingDistribution(result);
  }, [context.fetchBooksToPublicRatingDistribution]);

  const fetchBooksToPersonalRatingDistribution = useCallback(async () => {
    const result = await context.fetchBooksToPersonalRatingDistribution();
    setPersonalRatingDistribution(result);
  }, [context.fetchBooksToPersonalRatingDistribution]);

  const fetchBooksToPageCountDistribution = useCallback(async () => {
    const result = await context.fetchBooksToPageCountDistribution();
    setPageCountDistribution(result);
  }, [context.fetchBooksToPageCountDistribution]);

  const fetchBooksToReleaseYearDistribution = useCallback(async () => {
    const result = await context.fetchBooksToReleaseYearDistribution();
    setReleaseYearDistribution(result);
  }, [context.fetchBooksToReleaseYearDistribution]);

  const fetchAverageRatingDifference = useCallback(async () => {
    const result = await context.fetchAverageRatingDifference();
    setAverageRatingDifference(result);
  }, [context.fetchAverageRatingDifference]);

  const fetchHighestRatedPersonalGenre = useCallback(async () => {
    const result = await context.fetchHighestRatedPersonalGenre();
    setHighestRatedPersonalGenre(result);
  }, [context.fetchHighestRatedPersonalGenre]);

  const fetchHighestRatedPublicGenre = useCallback(async () => {
    const result = await context.fetchHighestRatedPublicGenre();
    setHighestRatedPublicGenre(result);
  }, [context.fetchHighestRatedPublicGenre]);

  const fetchAverageRatingPerGenre = useCallback(async () => {
    const result = await context.fetchAverageRatingPerGenre();
    setAverageRatingPerGenre(result);
  }, [context.fetchAverageRatingPerGenre]);

  const fetchAverageTimeToFinishBook = useCallback(async () => {
    const result = await context.fetchAverageTimeToFinishBook();
    setAverageTimeToFinishBook(result);
  }, [context.fetchAverageTimeToFinishBook]);

  const fetchAverageTimeToFinishBookPerGenre = useCallback(async () => {
    const result = await context.fetchAverageTimeToFinishBookPerGenre();
    setAverageTimeToFinishBookPerGenre(result);
  }, [context.fetchAverageTimeToFinishBookPerGenre]);

  const fetchTotalReadingTimePerGenre = useCallback(async () => {
    const result = await context.fetchTotalReadingTimePerGenre();
    setTotalReadingTimePerGenre(result);
  }, [context.fetchTotalReadingTimePerGenre]);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    console.log("FetchEveryStat\n");
    try {
      console.time("fetchStats");
      await Promise.all([
        fetchBooksPerGenre(),
        fetchBooksToPublicRatingDistribution(),
        fetchBooksToPersonalRatingDistribution(),
        fetchBooksToPageCountDistribution(),
        fetchBooksToReleaseYearDistribution(),
        fetchAverageRatingDifference(),
        fetchHighestRatedPersonalGenre(),
        fetchHighestRatedPublicGenre(),
        fetchAverageRatingPerGenre(),
        fetchAverageTimeToFinishBook(),
        fetchAverageTimeToFinishBookPerGenre(),
        fetchTotalReadingTimePerGenre(),
      ]);
      console.timeEnd("fetchStats");
    } finally {
      setIsLoading(false);
    }
  }, [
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
  ]);

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <StatContext.Provider
      value={{
        booksPerGenre,
        publicRatingDistribution,
        personalRatingDistribution,
        pageCountDistribution,
        releaseYearDistribution,

        averageRatingDifference,
        highestRatedPersonalGenre,
        highestRatedPublicGenre,
        averageRatingPerGenre,

        fetchBooksPerGenre,
        fetchBooksToPublicRatingDistribution,
        fetchBooksToPersonalRatingDistribution,
        fetchBooksToPageCountDistribution,
        fetchBooksToReleaseYearDistribution,

        fetchAverageRatingDifference,
        fetchHighestRatedPersonalGenre,
        fetchHighestRatedPublicGenre,
        fetchAverageRatingPerGenre,

        averageTimeToFinishBook,
        averageTimeToFinishBookPerGenre,
        totalReadingTimePerGenre,

        fetchAverageTimeToFinishBook,
        fetchAverageTimeToFinishBookPerGenre,
        fetchTotalReadingTimePerGenre,

        fetchStats,
        isLoading,
      }}
    >
      {children}
    </StatContext.Provider>
  );
}

export function useStatUiContext() {
  const context = useContext(StatContext);

  if (context === undefined) {
    throw new Error("useStatUiContext must be used within a StatProvider");
  }

  return context;
}
