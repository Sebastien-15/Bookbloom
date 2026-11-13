import { StyleSheet, Text, TextInput, View } from "react-native";
import SimpleModal from "./simpleModal";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import Ionicons from "@react-native-vector-icons/ionicons";
import Button from "./button";
import { useEffect, useState } from "react";
import { useReadingGoals } from "../database/controllers/ReadingGoalController/readingGoalProvider";

export default function ReadingGoalModal({
  visible,
  setVisible,
}: {
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { colors } = useThemeProvider();
  const { isLoading, createReadingGoal, editCurrentReadingGoal, currentGoal } =
    useReadingGoals();
  const styles = createStyles(colors);

  const [quantity, setQuantity] = useState<number>(0);

  const handleSubmit = () => {
    currentGoal
      ? editCurrentReadingGoal(quantity)
      : createReadingGoal(quantity);
    setVisible(false);
    setQuantity(0);
  };

  useEffect(() => {
    currentGoal && setQuantity(currentGoal.book_count);
  }, [currentGoal]);
  return (
    <SimpleModal
      title={currentGoal ? "Edit Reading Goal" : "Create Reading Goal"}
      visible={visible}
      setVisible={setVisible}
    >
      <View style={styles.container__layout}>
        <Ionicons name="ribbon" size={50} color={colors.primary} />
        <Text style={styles.container__headerText}>Set Your Reading Goal</Text>
        <Text style={styles.container__subText}>
          Choose how many books you want to read this year!
        </Text>
        <View style={styles.inputContainer__layout}>
          <Button
            hasText={false}
            style={{ width: "15%" }}
            icon={<Ionicons name="arrow-back" color={colors.white} />}
            onPress={() => setQuantity(Math.max(quantity - 1, 0))}
          />

          <TextInput
            style={styles.inputContainer__input}
            value={String(quantity)}
            onChangeText={(text) => setQuantity(Number(text))}
            inputMode="numeric"
          />

          <Button
            hasText={false}
            style={{ width: "15%" }}
            icon={<Ionicons name="arrow-forward" color={colors.white} />}
            onPress={() => setQuantity(quantity + 1)}
          />
        </View>

        <Button
          text={currentGoal ? "Edit Current Goal" : "Create New Goal"}
          loading={isLoading}
          onPress={handleSubmit}
        />
      </View>
    </SimpleModal>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container__layout: {
      width: "100%",
      rowGap: 20,
      alignItems: "center",
    },

    container__headerText: {
      fontSize: 20,
      fontWeight: 500,
      color: colors.text,
      textAlign: "center",
    },

    container__subText: {
      fontSize: 14,
      color: colors.text,
      textAlign: "center",
    },

    inputContainer__layout: {
      flexDirection: "row",
      justifyContent: "center",
      width: "100%",
      columnGap: 20,
    },

    inputContainer__input: {
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
      backgroundColor: colors.input,
      width: "25%",
      textAlign: "center",
      color: colors.text,
    },
  });
