import { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  TouchableWithoutFeedback,
  ScrollView,
} from "react-native";
import Button from "./button";
import Ionicons from "@react-native-vector-icons/ionicons"; // Adjust path to your provider
import {
  SORT_OPTIONS,
  ORDER,
  SortOption,
  SortOrder,
  useBookUiController,
} from "../database/controllers/BookController/bookProvider";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";

type Props = {
  initialSort?: SortOption;
  onSortChange?: (sort: SortOption, order: SortOrder) => void;
};

export default function SortButton({ initialSort, onSortChange }: Props) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  const { sortBy, setSortBy, order, setOrder } = useBookUiController();

  const [visible, setVisible] = useState(false);
  const [selectedSort, setSelectedSort] = useState<SortOption>(
    initialSort ?? sortBy,
  );
  const [selectedOrder, setSelectedOrder] = useState<SortOrder>(order);

  useEffect(() => {
    setSelectedSort(sortBy);
    setSelectedOrder(order);
  }, [sortBy, order]);

  const openModal = () => {
    setSelectedSort(sortBy);
    setSelectedOrder(order);
    setVisible(true);
  };

  const applySort = () => {
    setSortBy(selectedSort);
    setOrder(selectedOrder);
    onSortChange?.(selectedSort, selectedOrder);
    setVisible(false);
  };

  return (
    <>
      {/* Trigger button */}
      <Pressable
        style={({ pressed }) => [
          [styles.trigger],
          {
            opacity: pressed ? 0.8 : 1,
            transform: [{ scale: pressed ? 0.95 : 1 }],
          },
        ]}
        onPress={openModal}
      >
        <Ionicons name="swap-vertical" color={colors.primary} size={18} />
        <Text style={styles.triggerText}>
          Sort: {sortBy} ({order})
        </Text>
      </Pressable>

      {/* Sorting modal */}
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={() => setVisible(false)}>
            <View style={styles.backdrop} />
          </TouchableWithoutFeedback>

          <View style={styles.modal}>
            <View style={styles.header}>
              <Text style={styles.title}>Sort By</Text>

              <Pressable
                onPress={() => setVisible(false)}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.8 : 1,
                    transform: [{ scale: pressed ? 0.95 : 1 }],
                  },
                ]}
              >
                <Text style={styles.close}>✕</Text>
              </Pressable>
            </View>

            <ScrollView style={{ paddingBottom: 20, maxHeight: "100%" }}>
              {SORT_OPTIONS.map((option) => {
                const active = selectedSort === option;

                return (
                  <Pressable
                    key={option}
                    onPress={() => setSelectedSort(option)}
                    style={({ pressed }) => [
                      [styles.option, active && styles.selectedOption],
                      {
                        opacity: pressed ? 0.8 : 1,
                        transform: [{ scale: pressed ? 0.95 : 1 }],
                      },
                    ]}
                  >
                    <Text style={styles.optionText}>{option}</Text>

                    <View style={[styles.radio, active && styles.radioActive]}>
                      {active && <View style={styles.dot} />}
                    </View>
                  </Pressable>
                );
              })}

              <View style={styles.divider} />

              {ORDER.map((option) => {
                const active = selectedOrder === option;

                return (
                  <Pressable
                    key={option}
                    onPress={() => setSelectedOrder(option)}
                    style={({ pressed }) => [
                      [styles.option, active && styles.selectedOption],
                      {
                        opacity: pressed ? 0.8 : 1,
                        transform: [{ scale: pressed ? 0.95 : 1 }],
                      },
                    ]}
                  >
                    <Text style={styles.optionText}>{option}</Text>

                    <View style={[styles.radio, active && styles.radioActive]}>
                      {active && <View style={styles.dot} />}
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Button text="Apply" iconShown={false} onPress={applySort} />
          </View>
        </View>
      </Modal>
    </>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    trigger: {
      alignSelf: "flex-start",
      backgroundColor: colors.card_2,
      borderWidth: 0.5,
      borderColor: colors.border,
      borderRadius: 10,
      padding: 10,
      flexDirection: "row",
      columnGap: 10,
      justifyContent: "center",
      alignItems: "center",
    },

    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 12,
    },
    triggerText: {
      color: colors.primary,
      fontSize: 12,
    },
    overlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: "flex-end",
    },
    backdrop: {
      width: "100%",
      height: "100%",
    },
    modal: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 22,
      paddingBottom: 35,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 16,
    },
    title: {
      fontSize: 23,
      fontWeight: "700",
      color: colors.text,
    },
    close: {
      fontSize: 24,
      color: colors.primaryDark,
    },
    option: {
      minHeight: 46,
      borderRadius: 10,
      paddingHorizontal: 12,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    selectedOption: {
      backgroundColor: colors.card_2,
    },
    optionText: {
      color: colors.text,
      fontSize: 15,
    },
    radio: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    radioActive: {
      borderColor: colors.primary,
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.primary,
    },
  });
