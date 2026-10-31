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
import Ionicons from "@react-native-vector-icons/ionicons";
import Button from "./button";
import { Genre } from "../database/utils/types";
import { useBookUiController } from "../database/controllers/BookController/bookProvider";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";

const RATINGS = ["5 stars", "4+ stars", "3+ stars", "2+ stars", "1+ stars"];

const BOOKSHELVES = ["Favorites", "To Read", "Currently Reading", "Finished"];

type FilterValues = {
  genres: string[];
  ratings: string[];
  bookshelves: string[];
};

type Props = {
  onApply?: (filters: FilterValues) => void;
  availableGenres?: Genre[];
  availableBookshelves?: string[];
};

export default function FilterButton({
  onApply,
  availableGenres = [],
  availableBookshelves = BOOKSHELVES,
}: Props) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  const { filters, setFilters } = useBookUiController();

  const [visible, setVisible] = useState(false);
  const [bookshelves, setBookshelves] = useState<string[]>([]);

  const [draft, setDraft] = useState<FilterValues>({
    genres: [],
    ratings: [],
    bookshelves: [],
  });

  const getRatingSelection = (): string[] => {
    if (filters.minRating == null) return [];

    const ratingMap: Record<number, string> = {
      5: "5 stars",
      4: "4+ stars",
      3: "3+ stars",
      2: "2+ stars",
      1: "1+ stars",
    };

    return Object.entries(ratingMap)
      .filter(([rating]) => {
        const value = Number(rating);

        return (
          value >= (filters.minRating ?? 1) && value <= (filters.maxRating ?? 5)
        );
      })
      .map(([, label]) => label);
  };

  const openModal = () => {
    setDraft({
      genres: availableGenres
        .filter((genre) => filters.genreIds?.includes(genre._id))
        .map((genre) => genre.value),
      ratings: getRatingSelection(),
      bookshelves: [...bookshelves],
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
    const genreIds = availableGenres
      .filter((genre) => draft.genres.includes(genre.value))
      .map((genre) => genre._id);

    const ratingValues = draft.ratings.map((rating) => {
      if (rating === "5 stars") return { min: 5, max: 5 };
      if (rating === "4+ stars") return { min: 4, max: 5 };
      if (rating === "3+ stars") return { min: 3, max: 5 };
      if (rating === "2+ stars") return { min: 2, max: 5 };
      return { min: 1, max: 5 };
    });

    const minRating =
      ratingValues.length > 0
        ? Math.min(...ratingValues.map((rating) => rating.min))
        : undefined;

    const maxRating =
      ratingValues.length > 0
        ? Math.max(...ratingValues.map((rating) => rating.max))
        : undefined;

    setFilters((previous) => ({
      ...previous,
      genreIds,
      minRating,
      maxRating,
    }));

    setBookshelves(draft.bookshelves);
    onApply?.(draft);
    setVisible(false);
  };

  const clearFilters = () => {
    setDraft({
      genres: [],
      ratings: [],
      bookshelves: [],
    });

    setFilters((previous) => ({
      ...previous,
      genreIds: [],
      minRating: undefined,
      maxRating: undefined,
    }));

    setBookshelves([]);
  };

  const activeCount =
    (filters.genreIds?.length ?? 0) +
    (filters.minRating != null ? 1 : 0) +
    bookshelves.length;

  const renderOptions = (category: keyof FilterValues, options: string[]) =>
    options.map((option, index) => {
      const selected = draft[category].includes(option);

      return (
        <Pressable
          key={index}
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
            <View style={styles.header}>
              <Text style={styles.title}>Filters</Text>

              <Pressable
                onPress={() => setVisible(false)}
                hitSlop={10}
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

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              <Text style={styles.sectionTitle}>Genre</Text>
              {renderOptions(
                "genres",
                availableGenres.map((genre) => genre.value),
              )}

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

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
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
      fontSize: 12,
    },
    badge: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      minWidth: 15,
      height: 15,
      alignItems: "center",
      justifyContent: "center",
    },
    badgeText: {
      color: "#FFFFFF",
      fontSize: 10,
      fontWeight: "600",
    },
    overlay: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: colors.overlay,
    },
    backdrop: {
      backgroundColor: colors.overlay,
    },
    modal: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingHorizontal: 22,
      paddingTop: 22,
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
      color: colors.primaryDark,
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
      backgroundColor: colors.border,
      marginVertical: 12,
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      gap: "5%",
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
  });
