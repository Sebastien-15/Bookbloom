import React, { useMemo, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Temporary sample covers for the UI.
const mockCovers: Record<string, { title: string; color: string }> = {
  "2026-10-04": { title: "DUNE", color: "#A65B32" },
  "2026-10-06": { title: "THE HOBBIT", color: "#344F3B" },
  "2026-10-08": { title: "ATOMIC HABITS", color: "#D5BFA0" },
  "2026-10-12": { title: "MISTBORN", color: "#514653" },
  "2026-10-15": { title: "DUNE", color: "#A65B32" },
  "2026-10-20": { title: "THE GREAT GATSBY", color: "#304B72" },
  "2026-10-23": { title: "CLEAN CODE", color: "#263B4B" },
  "2026-10-28": { title: "THE HOBBIT", color: "#344F3B" },
};

const formatDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function ReadingCalendar() {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 9, 1));

  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const startingDay = firstDay.getDay();

    const startDate = new Date(year, month, 1 - startingDay);

    return Array.from({ length: 35 }, (_, index) => {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + index);

      return {
        dateKey: formatDateKey(date),
        dayNumber: date.getDate(),
        isCurrentMonth: date.getMonth() === month,
      };
    });
  }, [currentMonth]);

  const changeMonth = (amount: number) => {
    setCurrentMonth(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + amount, 1),
    );

    setSelectedDate(null);
  };

  return (
    <View style={styles.container}>
      {/* Month navigation */}
      <View style={styles.monthHeader}>
        <Pressable onPress={() => changeMonth(-1)} hitSlop={12}>
          <Text style={styles.arrow}>‹</Text>
        </Pressable>

        <Text style={styles.monthTitle}>
          {currentMonth.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </Text>

        <Pressable onPress={() => changeMonth(1)} hitSlop={12}>
          <Text style={styles.arrow}>›</Text>
        </Pressable>
      </View>

      {/* Weekday labels */}
      <View style={styles.weekdays}>
        {WEEKDAYS.map((day) => (
          <View key={day} style={styles.weekday}>
            <Text style={styles.weekdayText}>{day}</Text>
          </View>
        ))}
      </View>

      {/* Calendar */}
      <View style={styles.grid}>
        {calendarDays.map((day) => {
          const cover = mockCovers[day.dateKey];
          const selected = selectedDate === day.dateKey;

          return (
            <Pressable
              key={day.dateKey}
              onPress={() => setSelectedDate(day.dateKey)}
              style={[
                styles.dayCell,
                selected && styles.selectedCell,
                !day.isCurrentMonth && styles.otherMonthCell,
              ]}
            >
              <Text
                style={[
                  styles.dayNumber,
                  !day.isCurrentMonth && styles.otherMonthText,
                ]}
              >
                {day.dayNumber}
              </Text>

              {cover && (
                <View style={[styles.cover, { backgroundColor: cover.color }]}>
                  <Text style={styles.coverTitle}>{cover.title}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Selected date */}
      {selectedDate && (
        <View style={styles.selectedInfo}>
          <Text style={styles.selectedInfoText}>Selected: {selectedDate}</Text>
        </View>
      )}
    </View>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.input,
      borderRadius: 10,
      padding: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
      maxHeight: "52.5%",
    },

    monthHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 18,
    },

    monthTitle: {
      fontSize: 19,
      fontWeight: "600",
      color: colors.text,
    },

    arrow: {
      fontSize: 32,
      color: colors.primary,
    },

    weekdays: {
      flexDirection: "row",
      backgroundColor: colors.lightBlush,
      borderRadius: 10,
      paddingVertical: 9,
      marginBottom: 8,
    },

    weekday: {
      width: `${100 / 7}%`,
      alignItems: "center",
    },

    weekdayText: {
      color: colors.primary,
      fontWeight: "600",
      fontSize: 12,
    },

    grid: {
      flexDirection: "row",
      height: "80%",
      flexWrap: "wrap",
      justifyContent: "space-between",
    },

    dayCell: {
      width: `${(100 / 7) * 0.9}%`,
      height: `${(100 / 5) * 0.9}%`,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      alignItems: "center",
      paddingTop: 5,
      marginBottom: 3,
      overflow: "hidden",
    },

    selectedCell: {
      backgroundColor: "#FCE8E4",
      borderColor: "#C98278",
      borderWidth: 2,
    },

    otherMonthCell: {
      opacity: 0.35,
    },

    dayNumber: {
      fontSize: 12,
      color: colors.text,
      marginBottom: 4,
    },

    otherMonthText: {
      color: "#BCA6A1",
    },

    cover: {
      width: "62%",
      height: 55,
      borderRadius: 10,
      justifyContent: "center",
      alignItems: "center",
      padding: 3,
    },

    coverTitle: {
      color: "#FFFFFF",
      fontSize: 7,
      fontWeight: "bold",
      textAlign: "center",
    },

    selectedInfo: {
      marginTop: 12,
      padding: 10,
      backgroundColor: "#FCEDE8",
      borderRadius: 10,
    },

    selectedInfoText: {
      color: "#9E5F58",
      fontSize: 13,
      textAlign: "center",
    },
  });
