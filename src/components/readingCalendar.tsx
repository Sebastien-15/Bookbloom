import React, { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import { useReadingGoals } from "../database/controllers/ReadingGoalController/readingGoalProvider";
import { Image } from "expo-image";
import Button from "./button";
import Ionicons from "@react-native-vector-icons/ionicons";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const formatDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function ReadingCalendar() {
  const { colors } = useThemeProvider();
  const { fetchReadingCalendar, calendarDays } = useReadingGoals();
  const styles = createStyles(colors);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const calendarDaysTest = useMemo(() => {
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

  useEffect(() => {
    fetchReadingCalendar(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
    );
  }, [currentMonth]);

  return (
    <View style={styles.container}>
      {/* Month navigation */}
      <View style={styles.monthHeader}>
        <Button
          onPress={() => changeMonth(-1)}
          hasText={false}
          icon={<Ionicons name="arrow-back" color={colors.white} size={20} />}
          style={{ width: "15%" }}
        />

        <Text style={styles.monthTitle}>
          {currentMonth.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </Text>

        <Button
          onPress={() => changeMonth(1)}
          hasText={false}
          icon={
            <Ionicons name="arrow-forward" color={colors.white} size={20} />
          }
          style={{ width: "15%" }}
        />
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
        {calendarDaysTest.map((day) => {
          const cover = calendarDays[day.dateKey];
          const selected = selectedDate === day.dateKey;
          return (
            <Pressable
              key={day.dateKey}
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

              {cover && cover.image_path && (
                <Image
                  source={{ uri: cover.image_path }}
                  style={styles.home__cardItemImage}
                  contentFit="cover"
                />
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
      marginBottom: 10,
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
      marginBottom: 3,
      overflow: "hidden",
      position: "relative",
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
      position: "absolute",
    },

    otherMonthText: {
      color: "#BCA6A1",
    },

    home__cardItemImage: {
      width: "100%",
      height: "100%",
      borderRadius: 7.5,
      backgroundColor: colors.primary,
      opacity: 0.25,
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
