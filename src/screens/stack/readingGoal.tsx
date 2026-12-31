import { StyleSheet, Text, View } from "react-native";
import { test } from "../../themes";
import { useThemeProvider } from "../../database/controllers/ThemeController/themeProvider";
import { ColorPalette } from "../../database/controllers/ThemeController/colors";
import { Image } from "expo-image";
import PercentageBar from "../../components/percentBar";
import ReadingCalendar from "../../components/readingCalendar";
import Ionicons from "@react-native-vector-icons/ionicons";
import Button from "../../components/button";
import { useReadingGoals } from "../../database/controllers/ReadingGoalController/readingGoalProvider";
import { useCallback, useState } from "react";
import ReadingGoalModal from "../../components/readingGoalCreation";
import { useFocusEffect } from "@react-navigation/native";
import GoalsDisplay from "../../components/goalsDisplay";
import PatternScreen from "../../components/patternScreen";

export default function ReadingGoal() {
  const { colors } = useThemeProvider();
  const {
    currentGoal,
    goalProgress,
    fetchGoalProgress,
    fetchReadingGoal,
    fetchReadingGoalStats,
    readingGoalStats,
  } = useReadingGoals();
  const styles = createStyles(colors);

  const [goalModal, setGoalModal] = useState<boolean>(false);
  const [goalListModal, setGoalListModal] = useState<boolean>(false);

  useFocusEffect(
    useCallback(() => {
      fetchReadingGoal();
      fetchGoalProgress();
      fetchReadingGoalStats();
    }, []),
  );

  return (
    <PatternScreen style={{ width: "100%", height: "100%" }}>
      <View
        style={[test.styles.centerContainer, { justifyContent: "flex-start" }]}
      >
        <View
          style={[
            styles.goalContainer__layout,
            currentGoal
              ? null
              : {
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                },
          ]}
        >
          {currentGoal && (
            <View style={styles.goalContainer__contentLayout}>
              <Text style={styles.goalContainer__titleText}>
                {currentGoal.year} Reading Goal
              </Text>
              <Text style={styles.goalContainer__countText}>
                {goalProgress?.books_read} / {currentGoal.book_count}
              </Text>
              <Text style={styles.goalContainer__subText}>Books</Text>
              <PercentageBar
                percentage={
                  goalProgress
                    ? (goalProgress?.books_read / currentGoal.book_count) * 100
                    : 0
                }
              />
              <Text style={styles.goalContainer__miniSubText}>
                Keep reading! You're on track!
              </Text>
            </View>
          )}
          {currentGoal ? (
            <Image
              source={require("../../../assets/reading_goal.svg")}
              style={styles.goalContainer__image}
              contentFit="contain"
            />
          ) : (
            <Text
              style={[
                styles.goalContainer__miniSubText,
                styles.goalContainer__image,
                { textAlignVertical: "center", textAlign: "center" },
              ]}
            >
              No reading goal has been set for this year.
            </Text>
          )}
        </View>

        <View style={styles.buttonContainer__layout}>
          <Button
            text={currentGoal ? "Edit Reading Goal" : "Create Reading Goal"}
            style={{ width: "47.5%" }}
            icon={
              currentGoal ? (
                <Ionicons name="pencil" color={colors.white} size={20} />
              ) : null
            }
            onPress={() => setGoalModal(true)}
          />
          <Button
            text="View Past Goals"
            iconShown={false}
            style={{
              width: "47.5%",
              backgroundColor: colors.card_2,
              borderWidth: 0.5,
              borderColor: colors.border,
            }}
            onPress={() => setGoalListModal(true)}
            textColor={colors.primary}
            icon={<Ionicons name="trash" color={colors.primary} size={20} />}
          />
        </View>

        <ReadingCalendar />

        <View style={styles.statContainer__layout}>
          <Text style={styles.statContainer__headerText}>
            Your {currentGoal?.year} Stats
          </Text>
          <View
            style={{
              width: "100%",
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <View style={styles.statContainer__contentLayout}>
              <View style={styles.statContainer__contentLogo}>
                <Ionicons name="book" color={colors.primary} size={15} />
              </View>
              <View>
                <Text style={styles.statContainer__contentHeaderText}>
                  Most Read Genre
                </Text>
                <Text style={styles.statContainer__contentSubText}>
                  {(readingGoalStats && readingGoalStats.mostReadGenre?.name) ||
                    "null"}
                </Text>
              </View>
            </View>

            <View style={styles.statContainer__contentLayout}>
              <View style={styles.statContainer__contentLogo}>
                <Ionicons name="star" color={colors.primary} size={15} />
              </View>
              <View>
                <Text style={styles.statContainer__contentHeaderText}>
                  Average Rating
                </Text>
                <Text style={styles.statContainer__contentSubText}>
                  {(readingGoalStats && readingGoalStats.averageRating) ||
                    "null"}
                </Text>
              </View>
            </View>

            <View style={styles.statContainer__contentLayout}>
              <View style={styles.statContainer__contentLogo}>
                <Ionicons name="time" color={colors.primary} size={15} />
              </View>
              <View>
                <Text style={styles.statContainer__contentHeaderText}>
                  Total Read Time
                </Text>
                <Text style={styles.statContainer__contentSubText}>
                  {readingGoalStats && readingGoalStats.totalReadTime}
                </Text>
              </View>
            </View>
          </View>
        </View>
        <ReadingGoalModal visible={goalModal} setVisible={setGoalModal} />
        <GoalsDisplay visible={goalListModal} setVisible={setGoalListModal} />
      </View>
    </PatternScreen>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    goalContainer__layout: {
      width: "100%",
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
      padding: 10,
      paddingHorizontal: 20,
      flexDirection: "row",
      columnGap: 10,
      backgroundColor: colors.input,
    },

    goalContainer__contentLayout: {
      rowGap: 10,
    },

    goalContainer__titleText: {
      fontSize: 16,
      color: colors.text,
      fontWeight: 500,
    },

    goalContainer__countText: {
      fontWeight: 700,
      fontSize: 24,
      color: colors.text,
    },

    goalContainer__subText: {
      fontSize: 14,
      color: colors.text,
    },

    goalContainer__miniSubText: {
      fontSize: 12,
      color: colors.secondaryText,
    },

    goalContainer__image: { width: 150, height: 150, opacity: 0.8 },

    buttonContainer__layout: {
      flexDirection: "row",
      columnGap: "5%",
      width: "100%",
    },

    statContainer__layout: {
      width: "100%",
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
      padding: 10,
      paddingHorizontal: 20,
      rowGap: 10,
      backgroundColor: colors.input,
    },

    statContainer__headerText: {
      fontSize: 16,
      color: colors.text,
      fontWeight: 500,
    },

    statContainer__contentLogo: {
      backgroundColor: colors.lightBlush,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 30,
      width: 25,
      height: 25,
    },

    statContainer__contentLayout: {
      flexDirection: "row",
      columnGap: 10,
      alignItems: "center",
    },

    statContainer__contentHeaderText: {
      fontSize: 8,
      color: colors.text,
    },

    statContainer__contentSubText: {
      fontSize: 14,
      color: colors.text,
    },
  });
