import { useState } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  TouchableWithoutFeedback,
  ScrollView,
} from "react-native";
import { colors } from "../themes";
import Ionicons from "@react-native-vector-icons/ionicons";
import Button from "./button";

const GENRES = [
  "Fantasy",
  "Science Fiction",
  "Mystery",
  "Romance",
  "Thriller",
  "Horror",
  "Nonfiction",
];

const RATINGS = ["5 stars", "4+ stars", "3+ stars", "2+ stars", "1+ stars"];

const BOOKSHELVES = ["Favorites", "To Read", "Currently Reading", "Finished"];

type FilterValues = {
  genres: string[];
  ratings: string[];
  bookshelves: string[];
};

type Props = {
  onApply?: (filters: FilterValues) => void;
  availableGenres?: string[];
  availableBookshelves?: string[];
};

export default function FilterButton({
  onApply,
  availableGenres = GENRES,
  availableBookshelves = BOOKSHELVES,
}: Props) {
  const [visible, setVisible] = useState(false);

  const [filters, setFilters] = useState<FilterValues>({
    genres: [],
    ratings: [],
    bookshelves: [],
  });

  const [draft, setDraft] = useState<FilterValues>(filters);

  const openModal = () => {
    setDraft({
      genres: [...filters.genres],
      ratings: [...filters.ratings],
      bookshelves: [...filters.bookshelves],
    });
    setVisible(true);
  };

  const toggleOption = (category: keyof FilterValues, value: string) => {
    setDraft((previous) => {
      const selected = previous[category];

      return {
        ...previous,
        [category]: selected.includes(value)
          ? selected.filter((item) => item !== value)
          : [...selected, value],
      };
    });
  };

  const applyFilters = () => {
    setFilters(draft);
    onApply?.(draft);
    setVisible(false);
  };

  const clearFilters = () => {
    setDraft({
      genres: [],
      ratings: [],
      bookshelves: [],
    });
  };

  const activeCount =
    filters.genres.length + filters.ratings.length + filters.bookshelves.length;

  const renderOptions = (category: keyof FilterValues, options: string[]) =>
    options.map((option) => {
      const selected = draft[category].includes(option);

      return (
        <Pressable
          key={option}
          onPress={() => toggleOption(category, option)}
          style={({ pressed }) => [
            [styles.option],
            {
              opacity: pressed ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.95 : 1 }],
            },
          ]}
        >
          <Text style={styles.optionText}>{option}</Text>

          <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
            {selected && <Text style={styles.checkmark}>✓</Text>}
          </View>
        </Pressable>
      );
    });

  return (
    <>
      {/* Filter trigger button */}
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
        <Ionicons name="options" color={colors.primary} size={18} />
        <Text style={styles.triggerText}>Filters</Text>

        {activeCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{activeCount}</Text>
          </View>
        )}
      </Pressable>

      {/* Filter modal */}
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
            <View style={styles.handle} />

            <View style={styles.header}>
              <Text style={styles.title}>Filters</Text>

              <Pressable onPress={() => setVisible(false)} hitSlop={10}>
                <Text style={styles.close}>✕</Text>
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              <Text style={styles.sectionTitle}>Genre</Text>
              {renderOptions("genres", availableGenres)}

              <View style={styles.divider} />

              <Text style={styles.sectionTitle}>Personal Rating</Text>
              {renderOptions("ratings", RATINGS)}

              <View style={styles.divider} />

              <Text style={styles.sectionTitle}>Bookshelf</Text>
              {renderOptions("bookshelves", availableBookshelves)}
            </ScrollView>

            <View style={styles.footer}>
              <Button
                text="Clear All"
                style={{
                  width: "37.5%",
                  backgroundColor: colors.card_2,
                  borderWidth: 0.5,
                  borderRadius: 10,
                  borderColor: colors.border,
                }}
                textColor={colors.primary}
                iconShown={false}
                onPress={clearFilters}
              />
              <Button
                text="Apply Filters"
                style={{ width: "57.5%" }}
                iconShown={false}
                onPress={applyFilters}
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: colors.card_2,
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 10,
  },
  triggerText: {
    color: colors.primary,
    fontSize: 14,
  },
  badge: {
    backgroundColor: "#C98278",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(40,20,20,0.45)",
  },
  backdrop: {
    backgroundColor: "rgba(40,20,20,0.45)",
  },
  modal: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 12,
    maxHeight: "85%",
    paddingBottom: 30,
  },
  handle: {
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#D8B7AF",
    alignSelf: "center",
    marginBottom: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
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
  scrollContent: {
    paddingBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: colors.primary,
    marginTop: 10,
    marginBottom: 8,
  },
  option: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  optionText: {
    fontSize: 14,
    color: colors.text,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 0.5,
    borderColor: colors.primary,
    borderRadius: 2.5,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.border,
  },
  checkmark: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "#EBC0B9",
    marginVertical: 12,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: "5%",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0DCD6",
  },
});
