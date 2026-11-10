import { StyleSheet, Text, View } from "react-native";
import { test } from "../../themes";
import { useThemeProvider } from "../../database/controllers/ThemeController/themeProvider";
import { ColorPalette } from "../../database/controllers/ThemeController/colors";
import { Image } from "expo-image";
import PercentageBar from "../../components/percentBar";
import ReadingCalendar from "../../components/readingCalendar";
import Ionicons from "@react-native-vector-icons/ionicons";
import Button from "../../components/button";

export default function ReadingGoal() {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);

  return (
    <View
      style={[test.styles.centerContainer, { justifyContent: "flex-start" }]}
    >
      <View style={styles.goalContainer__layout}>
        <View style={styles.goalContainer__contentLayout}>
          <Text style={styles.goalContainer__titleText}>
            Yearly Reading Goal
          </Text>
          <Text style={styles.goalContainer__countText}>24 / 30</Text>
          <Text style={styles.goalContainer__subText}>Books</Text>
          <PercentageBar percentage={80} />
          <Text style={styles.goalContainer__miniSubText}>
            Keep reading! You're on track!
          </Text>
        </View>
        <Image
          source={require("../../../assets/reading_goal.svg")}
          style={styles.goalContainer__image}
          contentFit="contain"
        />
      </View>

      <View style={styles.buttonContainer__layout}>
        <Button
          text="Edit Reading Goal"
          style={{ width: "47.5%" }}
          icon={<Ionicons name="pencil" color={colors.white} size={20} />}
          // onPress={handleEdit}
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
          // onPress={() =>
          //   showConfirm({
          //     title: "Delete Book?",
          //     message:
          //       "Are you sure you want to delete this book? This action cannot be undone.",
          //     onConfirm: handleDelete,
          //   })
          // }
          textColor={colors.primary}
          icon={<Ionicons name="trash" color={colors.primary} size={20} />}
        />
      </View>

      <ReadingCalendar />

      <View style={styles.statContainer__layout}>
        <Text style={styles.statContainer__headerText}>Your 2026 Stats</Text>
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
              <Text style={styles.statContainer__contentSubText}>Fantasy</Text>
            </View>
          </View>

          <View style={styles.statContainer__contentLayout}>
            <View style={styles.statContainer__contentLogo}>
              <Ionicons name="book" color={colors.primary} size={15} />
            </View>
            <View>
              <Text style={styles.statContainer__contentHeaderText}>
                Average Rating
              </Text>
              <Text style={styles.statContainer__contentSubText}>4.5</Text>
            </View>
          </View>

          <View style={styles.statContainer__contentLayout}>
            <View style={styles.statContainer__contentLogo}>
              <Ionicons name="book" color={colors.primary} size={15} />
            </View>
            <View>
              <Text style={styles.statContainer__contentHeaderText}>
                Total Read Time
              </Text>
              <Text style={styles.statContainer__contentSubText}>30 Days</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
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
