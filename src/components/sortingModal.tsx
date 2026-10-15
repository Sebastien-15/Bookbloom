import { useState } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  TouchableWithoutFeedback,
} from "react-native";
import { colors } from "../themes";
import Button from "./button";
import Ionicons from "@react-native-vector-icons/ionicons";

const SORT_OPTIONS = [
  "Recently Added",
  "Title (A → Z)",
  "Title (Z → A)",
  "Author (A → Z)",
  "Author (Z → A)",
  "Highest Rated",
  "Lowest Rated",
  "Most Pages",
  "Least Pages",
];

type Props = {
  initialSort?: string;
  onSortChange?: (sort: string) => void;
};

export default function SortButton({
  initialSort = "Recently Added",
  onSortChange,
}: Props) {
  const [visible, setVisible] = useState(false);
  const [currentSort, setCurrentSort] = useState(initialSort);
  const [selectedSort, setSelectedSort] = useState(initialSort);

  const openModal = () => {
    setSelectedSort(currentSort);
    setVisible(true);
  };

  const applySort = () => {
    setCurrentSort(selectedSort);
    onSortChange?.(selectedSort);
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
        <Ionicons name="swap-vertical" color={colors.primary} size={12} />
        <Text style={styles.triggerText}>Sort: {currentSort}</Text>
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
            <View style={{ paddingBottom: 20 }}>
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
            </View>

            <Button text="Apply" iconShown={false} onPress={applySort} />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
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
  triggerText: {
    color: colors.primary,
    fontSize: 14,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(40,20,20,0.45)",
    justifyContent: "flex-end",
  },
  backdrop: {
    backgroundColor: "rgba(40,20,20,0.45)",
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
    color: "#9E5F58",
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
    borderWidth: 1.5,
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
