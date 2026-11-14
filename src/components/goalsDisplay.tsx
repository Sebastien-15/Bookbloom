import { FlatList, ScrollView, StyleSheet, Text, View } from "react-native";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import SimpleModal from "./simpleModal";
import { useReadingGoals } from "../database/controllers/ReadingGoalController/readingGoalProvider";

export default function GoalsDisplay({
  visible,
  setVisible,
}: {
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { colors } = useThemeProvider();
  const { allGoals } = useReadingGoals();
  const styles = createStyles(colors);

  const statusColors: Record<"Completed" | "In Progress", string> = {
    Completed: "#DFF2E1",
    "In Progress": "#F8DEDE",
  };

  return (
    <SimpleModal
      title="Your Reading Goals"
      visible={visible}
      setVisible={setVisible}
    >
      {allGoals.length > 0 ? (
        <FlatList
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          style={styles.container__layout}
          data={allGoals}
          renderItem={({ item }) => (
            <View style={styles.goalContainer__layout}>
              <View>
                <Text style={styles.goalContainer__headerText}>
                  {item.year}
                </Text>
                <Text style={styles.goalContainer__subText}>
                  Goal: {item.book_count}{" "}
                  {item.book_count > 1 ? "Books" : "Book"}
                </Text>
              </View>
              <View
                style={[
                  styles.statusContainer__layout,
                  { backgroundColor: statusColors[item.status] },
                ]}
              >
                <Text>{item.status}</Text>
              </View>
            </View>
          )}
          keyExtractor={(item, index) => String(index)}
        />
      ) : (
        <Text
          style={[
            styles.container__layout,
            styles.goalContainer__subText,
            { textAlign: "center", textAlignVertical: "center", fontSize: 14 },
          ]}
        >
          No goals to display
        </Text>
      )}
    </SimpleModal>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container__layout: {
      width: "100%",
      maxHeight: "100%",
      height: "100%",
    },

    goalContainer__layout: {
      width: "100%",
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
      padding: 10,
      alignItems: "center",
      backgroundColor: colors.input,
      justifyContent: "space-between",
      flexDirection: "row",
    },

    goalContainer__headerText: {
      fontSize: 16,
      fontWeight: 500,
      color: colors.text,
    },

    goalContainer__subText: {
      fontSize: 12,
      color: colors.text,
    },

    statusContainer__layout: {
      padding: 10,
      borderRadius: 10,
    },
  });
