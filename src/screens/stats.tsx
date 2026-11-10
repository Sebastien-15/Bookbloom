import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { PieChart } from "react-native-gifted-charts";
import { test } from "../themes";
import Ionicons from "@react-native-vector-icons/ionicons";
import PercentageBar from "../components/percentBar";
import PieChartComponent from "../components/donutGraph";
import { useStatUiContext } from "../database/controllers/StatController/statProvider";
import DonutGraphComponent from "../components/donutGraph";
import BarGraphComponent from "../components/barGraph";
import { useBookCountContext } from "../database/controllers/BookCountController/bookCountProvider";
import { useCallback, useRef } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";

export default function StatScreen({ navigation }: any) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  const { bookCount } = useBookCountContext();
  const {
    booksPerGenre,
    publicRatingDistribution,
    personalRatingDistribution,
    pageCountDistribution,
    releaseYearDistribution,
    averageRatingDifference,
    averageRatingPerGenre,
    highestRatedPublicGenre,
    highestRatedPersonalGenre,
    averageTimeToFinishBook,
    averageTimeToFinishBookPerGenre,
    totalReadingTimePerGenre,
    fetchStats,
  } = useStatUiContext();

  const handleReadingGoalPress = () => {
    navigation.navigate("ReadingGoal");
  };

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, []),
  );

  return (
    <ScrollView
      contentContainerStyle={[styles.scrollView]}
      style={{ maxHeight: "100%", width: "100%" }}
    >
      <View style={styles.readingAndTotalContainer__layout}>
        <Pressable
          onPress={handleReadingGoalPress}
          style={({ pressed }) => [
            styles.readingGoalContainer__layout,
            {
              opacity: pressed ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.95 : 1 }],
            },
          ]}
        >
          <View style={styles.readingAndTotalContainer__headerLayout}>
            <View style={styles.readingAndTotalContainer__logo}>
              <Ionicons name="ribbon" color={colors.primary} />
            </View>
            <Text style={styles.readingAndTotalContainer__headerText}>
              Reading Goal
            </Text>
            <Ionicons name="arrow-forward" color={colors.text} />
          </View>

          <View style={{ width: "100%", rowGap: 10, alignItems: "center" }}>
            <Text style={{ color: colors.text, fontWeight: 500 }}>24 / 30</Text>
            <PercentageBar
              percentage={(24 / 30) * 100}
              containerStyle={{ width: "70%" }}
            />
            <Text style={styles.readingAndTotalContainer__subText}>
              {(24 / 30) * 100}% Complete
            </Text>
          </View>
        </Pressable>

        <View style={styles.totalBookContainer__layout}>
          <View style={styles.readingAndTotalContainer__headerLayout}>
            <View style={styles.readingAndTotalContainer__logo}>
              <Ionicons name="book" color={colors.primary} />
            </View>
            <Text style={styles.readingAndTotalContainer__headerText}>
              Total Books
            </Text>
          </View>
          <Text style={{ fontSize: 20, fontWeight: 500, color: colors.text }}>
            {bookCount}
          </Text>
        </View>
      </View>

      <View style={styles.sectionContainer__layout}>
        <Text style={styles.sectionContainer__headerText}>
          Library Breakdown
        </Text>
        <BarGraphComponent title="Books Per Genre" data={booksPerGenre} />
        <View style={styles.factContainer__layout}>
          <View style={styles.readingAndTotalContainer__logo}>
            <Ionicons name="bulb" color={colors.primary} />
          </View>
          <Text style={styles.factContainer__text}>
            Did you know that on average your personal and public ratings differ
            by {averageRatingDifference} points?
          </Text>
        </View>
        <View style={styles.sectionContainer__contentLayout}>
          <DonutGraphComponent
            title="Book Public Rating Distribution"
            data={publicRatingDistribution}
          />
          <DonutGraphComponent
            title="Book Personal Rtaing Distribution"
            data={personalRatingDistribution}
          />
        </View>
        <View style={styles.factContainer__layout}>
          <View style={styles.readingAndTotalContainer__logo}>
            <Ionicons name="bulb" color={colors.primary} />
          </View>
          <Text style={styles.factContainer__text}>
            On average it takes you {averageTimeToFinishBook} days to finish a
            book.
          </Text>
        </View>
        <View style={styles.sectionContainer__contentLayout}>
          <DonutGraphComponent
            title="Book Release Year Distribution"
            data={releaseYearDistribution}
          />
          <DonutGraphComponent
            title="Page Count Distribution"
            data={pageCountDistribution}
          />
        </View>
      </View>

      <View style={styles.sectionContainer__layout}>
        <Text style={styles.sectionContainer__headerText}>Genre Breakdown</Text>
        <View
          style={[
            styles.factContainer__layout,
            {
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "column",
              rowGap: 5,
            },
          ]}
        >
          <Ionicons name="trophy" color={colors.primary} size={50} />
          <Text
            style={[
              styles.factContainer__text,
              { fontSize: 18, fontWeight: 500 },
            ]}
          >
            {highestRatedPersonalGenre?.text}
          </Text>
          <Text style={[styles.factContainer__text]}>
            Your favorite genre with a {highestRatedPersonalGenre?.value}{" "}
            average rating.
          </Text>
        </View>
        <BarGraphComponent
          title="Average Rating Per Genre"
          data={averageRatingPerGenre}
          suffix=""
        />
        <BarGraphComponent
          title="Average Time to Finish a Book Per Genre"
          data={averageTimeToFinishBookPerGenre}
          suffix=""
        />
        <BarGraphComponent
          title="Total Reading Time Per Genre"
          data={totalReadingTimePerGenre}
          suffix=""
        />
      </View>
    </ScrollView>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    scrollView: {
      alignItems: "center",
      backgroundColor: colors.background,
      paddingHorizontal: 16,
      rowGap: 20,
      justifyContent: "flex-start",
      paddingTop: 5,
      paddingBottom: 10,
    },
    readingAndTotalContainer__layout: {
      width: "100%",
      flexDirection: "row",
      columnGap: "10%",
    },

    readingGoalContainer__layout: {
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
      backgroundColor: colors.card_2,
      flexDirection: "column",
      rowGap: 20,
      width: "45%",
      padding: 10,
      justifyContent: "flex-start",
      alignItems: "center",
    },

    readingAndTotalContainer__headerLayout: {
      flexDirection: "row",
      columnGap: 10,
      alignItems: "center",
    },

    readingAndTotalContainer__logo: {
      backgroundColor: colors.lightBlush,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 10,
      width: 20,
      height: 20,
    },

    readingAndTotalContainer__headerText: {
      color: colors.text,
      fontWeight: 700,
      fontSize: 12,
    },

    readingAndTotalContainer__subText: {
      color: colors.secondaryText,
      fontSize: 10,
    },

    totalBookContainer__layout: {
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
      backgroundColor: colors.input,
      flexDirection: "column",
      rowGap: 20,
      width: "45%",
      padding: 10,
      justifyContent: "flex-start",
      alignItems: "center",
    },

    sectionContainer__layout: {
      width: "100%",
      flexDirection: "column",
      rowGap: 10,
    },

    sectionContainer__headerText: {
      color: colors.text,
      fontWeight: 700,
      fontSize: 20,
    },

    sectionContainer__contentLayout: {
      width: "100%",
      flexDirection: "row",
      columnGap: "5%",
    },

    factContainer__layout: {
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
      backgroundColor: colors.card_2,
      flexDirection: "row",
      columnGap: 5,
      width: "100%",
      padding: 10,
      justifyContent: "flex-start",
      alignItems: "center",
    },

    factContainer__text: {
      fontSize: 12,
      maxWidth: "90%",
      color: colors.text,
    },
  });
