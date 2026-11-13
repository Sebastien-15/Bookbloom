import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { useMessageModal } from "../../../components/messageModal";

import {
  useReadingGoalsController,
  ReadingGoal,
  GoalProgress,
  ReadingCalendarDay,
  ReadingGoalStats,
} from "./readingGoalController";

interface ReadingGoalsContextType {
  currentGoal: ReadingGoal | null;
  allGoals: ReadingGoal[];
  goalProgress: GoalProgress | null;
  calendarDays: ReadingCalendarDay;
  readingGoalStats: ReadingGoalStats | undefined;
  isLoading: boolean;

  fetchReadingGoal: (year?: number) => Promise<void>;
  fetchGoalProgress: (year?: number) => Promise<void>;
  fetchReadingCalendar: (year: number, month: number) => Promise<void>;
  fetchReadingGoalStats: () => Promise<void>;

  createReadingGoal: (book_count: number, year?: number) => Promise<boolean>;

  editCurrentReadingGoal: (book_count: number) => Promise<boolean>;

  deleteReadingGoal: (goal_id: number) => Promise<boolean>;
}

const ReadingGoalsContext = createContext<ReadingGoalsContextType | undefined>(
  undefined,
);

export const ReadingGoalsProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const {
    fetchReadingGoal: controllerFetchReadingGoal,
    fetchAllReadingGoals: controllerFetchAllReadingGoals,
    createReadingGoal: controllerCreateReadingGoal,
    editCurrentReadingGoal: controllerEditCurrentReadingGoal,
    deleteReadingGoal: controllerDeleteReadingGoal,
    fetchGoalProgress: controllerFetchGoalProgress,
    fetchReadingCalendar: controllerFetchReadingCalendar,
    fetchReadingGoalStats: controllerFetchReadingGoalStats,
  } = useReadingGoalsController();

  const { showMessage } = useMessageModal();

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const [currentGoal, setCurrentGoal] = useState<ReadingGoal | null>(null);

  const [allGoals, setAllGoals] = useState<ReadingGoal[]>([]);

  const [goalProgress, setGoalProgress] = useState<GoalProgress | null>(null);

  const [calendarDays, setCalendarDays] = useState<ReadingCalendarDay>({});

  const [readingGoalStats, setReadingGoalStats] = useState<
    ReadingGoalStats | undefined
  >();

  const [isLoading, setIsLoading] = useState(false);

  const fetchAllGoals = useCallback(async () => {
    try {
      setIsLoading(true);
      const goals = await controllerFetchAllReadingGoals();
      setAllGoals(goals);
    } catch (error) {
      console.log("Error fetching every goal:", error);
    } finally {
      setIsLoading(false);
    }
  }, [currentGoal]);

  const fetchReadingGoalStats = useCallback(async () => {
    try {
      setIsLoading(true);
      const goals = await controllerFetchReadingGoalStats(currentYear);
      setReadingGoalStats(goals);
    } catch (error) {
      console.log("Error fetching the stat for the year:", error);
    } finally {
      setIsLoading(false);
    }
  }, [currentGoal]);

  // Fetch a reading goal
  const fetchReadingGoal = useCallback(
    async (year: number = currentYear) => {
      try {
        setIsLoading(true);

        const goal = await controllerFetchReadingGoal(year).then((res) => {
          fetchAllGoals();
          return res;
        });
        setCurrentGoal(goal);
      } catch (error) {
        console.error("Error fetching reading goal:", error);

        showMessage({
          title: "Error",
          message: "Unable to fetch your reading goal.",
          duration: 5000,
          type: "error",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [controllerFetchReadingGoal, currentYear, showMessage],
  );

  // Fetch reading goal progress
  const fetchGoalProgress = useCallback(
    async (year: number = currentYear) => {
      try {
        const progress = await controllerFetchGoalProgress(year);

        setGoalProgress(progress);
      } catch (error) {
        console.error("Error fetching goal progress:", error);

        showMessage({
          title: "Error",
          message: "Unable to calculate your reading progress.",
          duration: 5000,
          type: "error",
        });
      }
    },
    [controllerFetchGoalProgress, currentYear, showMessage],
  );

  // Fetch the monthly reading calendar
  const fetchReadingCalendar = useCallback(
    async (year: number, month: number) => {
      try {
        setIsLoading(true);

        const days = await controllerFetchReadingCalendar(year, month);

        setCalendarDays(days);
      } catch (error) {
        console.error("Error fetching reading calendar:", error);

        showMessage({
          title: "Error",
          message: "Unable to load your reading calendar.",
          duration: 5000,
          type: "error",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [controllerFetchReadingCalendar, showMessage],
  );

  // Create a reading goal
  const createReadingGoal = async (
    book_count: number,
    year: number = currentYear,
  ): Promise<boolean> => {
    try {
      await controllerCreateReadingGoal(book_count, year);

      await fetchReadingGoal(year);
      await fetchGoalProgress(year);

      showMessage({
        title: "Success",
        message: "Your reading goal has been created!",
        type: "success",
      });

      return true;
    } catch (error) {
      console.error("Error creating reading goal:", error);

      showMessage({
        title: "Error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to create your reading goal.",
        duration: 5000,
        type: "error",
      });

      return false;
    }
  };

  // Edit the current year's reading goal
  const editCurrentReadingGoal = async (
    book_count: number,
  ): Promise<boolean> => {
    try {
      await controllerEditCurrentReadingGoal(book_count);

      await fetchReadingGoal(currentYear);
      await fetchGoalProgress(currentYear);

      showMessage({
        title: "Success",
        message: "Your reading goal has been updated!",
        type: "success",
      });

      return true;
    } catch (error) {
      console.error("Error updating reading goal:", error);

      showMessage({
        title: "Error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to update your reading goal.",
        duration: 5000,
        type: "error",
      });

      return false;
    }
  };

  // Delete a reading goal
  const deleteReadingGoal = async (goal_id: number): Promise<boolean> => {
    try {
      await controllerDeleteReadingGoal(goal_id);

      await fetchReadingGoal(currentYear);
      await fetchGoalProgress(currentYear);

      showMessage({
        title: "Success",
        message: "Your reading goal has been deleted.",
        type: "success",
      });

      return true;
    } catch (error) {
      console.error("Error deleting reading goal:", error);

      showMessage({
        title: "Error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to delete your reading goal.",
        duration: 5000,
        type: "error",
      });

      return false;
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchReadingGoal(currentYear);
    fetchGoalProgress(currentYear);
    fetchReadingCalendar(currentYear, currentMonth);
    fetchAllGoals();
  }, []);

  return (
    <ReadingGoalsContext.Provider
      value={{
        currentGoal,
        allGoals,
        goalProgress,
        calendarDays,
        readingGoalStats,
        isLoading,

        fetchReadingGoal,
        fetchGoalProgress,
        fetchReadingCalendar,
        fetchReadingGoalStats,

        createReadingGoal,
        editCurrentReadingGoal,
        deleteReadingGoal,
      }}
    >
      {children}
    </ReadingGoalsContext.Provider>
  );
};

export const useReadingGoals = () => {
  const context = useContext(ReadingGoalsContext);

  if (!context) {
    throw new Error(
      "useReadingGoals must be used within a ReadingGoalsProvider",
    );
  }

  return context;
};
