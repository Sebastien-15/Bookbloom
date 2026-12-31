import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { test } from "../../themes";
import Button from "../../components/button";
import Ionicons from "@react-native-vector-icons/ionicons";
import * as Haptics from "expo-haptics";
import { useBookshelfUiContext } from "../../database/controllers/BookshelfController/bookshelfProvider";
import { useBookUiController } from "../../database/controllers/BookController/bookProvider";
import { Book } from "../../database/utils/types";
import { useThemeProvider } from "../../database/controllers/ThemeController/themeProvider";
import { ColorPalette } from "../../database/controllers/ThemeController/colors";
import { useState } from "react";
import { useGlobalModal } from "../../components/confirmationModal";
import PatternScreen from "../../components/patternScreen";

export default function Bookshelf({ navigation }: any) {
  const { colors } = useThemeProvider();
  const { showConfirm } = useGlobalModal();
  const styles = createStyles(colors);
  const {
    currentBookshelfBooks,
    currentBookshelf,
    removeMultipleBooksFromBookshelf,
  } = useBookshelfUiContext();
  const { setCurrentBook } = useBookUiController();

  const [select, setSelect] = useState<boolean>(false);
  const [selectedBooks, setSelectedBooks] = useState<number[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const handleBookPress = (item: Book) => {
    setCurrentBook(item);
    navigation.navigate("BookInfoPage");
  };

  const handleEditPress = () => {
    navigation.navigate("AddBookshelf", { edit: true });
  };

  const handleAddBook = () => {
    navigation.navigate("MainTabs", {
      screen: "Home",
      params: { multiSelect: true },
    });
  };

  const handleBookSelection = (bookId: number | undefined) => {
    if (bookId)
      setSelectedBooks((prev) =>
        prev.includes(bookId)
          ? prev.filter((id) => id !== bookId)
          : [...prev, bookId],
      );
  };

  const handleRemove = () => {
    showConfirm({
      title: `Remove ${selectedBooks.length} ${selectedBooks.length > 1 ? "Books" : "book"}?`,
      message: `Are you sure you want to remove ${selectedBooks.length > 1 ? "those books" : "this book"}?`,
      confirmText: "Remove",
      loading: loading,
      onConfirm: () => {
        setLoading(true);
        currentBookshelf?._id &&
          removeMultipleBooksFromBookshelf(
            selectedBooks,
            currentBookshelf?._id,
          ).then(() => {
            setSelectedBooks([]);
            setSelect(false);
          });
      },
    });
  };

  return (
    <PatternScreen style={{ width: "100%", height: "100%" }}>
      <View style={[test.styles.centerContainer, { rowGap: 20 }]}>
        <FlatList
          ListHeaderComponent={
            <View style={{ width: "100%", alignItems: "center", rowGap: 20 }}>
              {!currentBookshelf?.image_path ? (
                <View style={styles.image} />
              ) : (
                <Image
                  source={{ uri: currentBookshelf.image_path }}
                  style={styles.image}
                />
              )}
              <View style={styles.container}>
                <View style={styles.header__layout}>
                  <Text style={styles.header__mainText}>
                    {currentBookshelf?.value}
                  </Text>
                  <Text style={styles.header__subText}>
                    {currentBookshelf?.description}
                  </Text>
                  <Text style={styles.header__subText}>
                    {currentBookshelfBooks?.length}{" "}
                    {currentBookshelfBooks?.length
                      ? currentBookshelfBooks?.length > 1
                        ? "Books"
                        : "Book"
                      : "Book"}
                  </Text>
                </View>
                {select ? (
                  <View
                    style={[
                      styles.header__buttonContainerLayout,
                      { justifyContent: "space-between" },
                    ]}
                  >
                    <Pressable
                      onPress={() => {
                        if (
                          selectedBooks.length === currentBookshelfBooks?.length
                        ) {
                          setSelectedBooks([]);
                        } else {
                          setSelectedBooks(
                            currentBookshelfBooks
                              ? currentBookshelfBooks
                                  .map((book) => book.id)
                                  .filter((id): id is number => id != null)
                              : selectedBooks,
                          );
                        }
                      }}
                      style={({ pressed }) => [
                        [
                          styles.option,
                          selectedBooks.length ===
                            currentBookshelfBooks?.length &&
                            styles.selectedOption,
                        ],
                        {
                          opacity: pressed ? 0.8 : 1,
                          transform: [{ scale: pressed ? 0.95 : 1 }],
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.radio,
                          selectedBooks.length ===
                            currentBookshelfBooks?.length && styles.radioActive,
                        ]}
                      >
                        {selectedBooks.length ===
                          currentBookshelfBooks?.length && (
                          <View style={styles.dot} />
                        )}
                      </View>
                      <Text style={styles.optionText}>Select All</Text>
                    </Pressable>
                    <Button
                      textColor={colors.text}
                      iconShown={false}
                      text="Cancel"
                      style={{
                        width: "35%",
                        backgroundColor: colors.card_2,
                        borderWidth: 0.5,
                        borderColor: colors.border,
                      }}
                      onPress={() => {
                        setSelectedBooks([]);
                        setSelect(false);
                      }}
                    />
                    <Button
                      text="Remove"
                      iconShown={false}
                      style={{ maxWidth: "25%" }}
                      icon={
                        <Ionicons name="trash" color={colors.white} size={20} />
                      }
                      onPress={handleRemove}
                    />
                  </View>
                ) : (
                  <View style={styles.header__buttonContainerLayout}>
                    <Button
                      text="Add Book"
                      style={{ width: "55%" }}
                      onPress={handleAddBook}
                    />
                    <Button
                      onPress={handleEditPress}
                      text="Edit"
                      style={{
                        width: "40%",
                        backgroundColor: colors.card_2,
                        borderWidth: 0.5,
                        borderColor: colors.border,
                      }}
                      icon={
                        <Ionicons
                          name="pencil"
                          size={20}
                          color={colors.primary}
                        />
                      }
                      textColor={colors.primary}
                    />
                  </View>
                )}
              </View>
            </View>
          }
          contentContainerStyle={[
            { rowGap: 40, justifyContent: "flex-start", paddingBottom: 50 },
          ]}
          style={{ width: "100%" }}
          data={currentBookshelfBooks}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [
                [styles.item__layout],
                {
                  opacity: pressed ? 0.8 : 1,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                },
              ]}
              onPress={() =>
                select ? handleBookSelection(item.id) : handleBookPress(item)
              }
              onLongPress={async () => {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSelect(true);
                handleBookSelection(item.id);
              }}
            >
              {item.image_path ? (
                <Image
                  source={{ uri: item.image_path }}
                  style={styles.item__image}
                />
              ) : (
                <View style={styles.item__image} />
              )}
              <View style={styles.item__textContainerLayout}>
                <Text style={styles.textContainer__mainText}>{item.title}</Text>
                <Text style={styles.textContainer__subText}>{item.author}</Text>
              </View>
              {select ? (
                <View
                  style={[
                    styles.radio,
                    item.id
                      ? selectedBooks.includes(item.id) && styles.radioActive
                      : {},
                  ]}
                >
                  {item.id && selectedBooks.includes(item.id) && (
                    <View style={styles.dot} />
                  )}
                </View>
              ) : (
                <Ionicons name="arrow-forward" color={colors.text} />
              )}
            </Pressable>
          )}
        />
      </View>
    </PatternScreen>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    image: {
      width: 250,
      height: 250,
      borderRadius: 10,
      backgroundColor: colors.primary,
    },

    container: {
      width: "100%",
      rowGap: 10,
    },

    header__layout: {
      width: "100%",
      flexDirection: "column",
      rowGap: 5,
    },

    header__mainText: {
      color: colors.text,
      fontWeight: 700,
      fontSize: 20,
    },

    header__subText: {
      color: "grey",
      fontSize: 12,
    },

    header__buttonContainerLayout: {
      width: "100%",
      flexDirection: "row",
      columnGap: "5%",
    },

    item__layout: {
      flexDirection: "row",
      columnGap: 10,
      width: "100%",
      alignItems: "center",
    },

    item__textContainerLayout: {
      rowGap: 5,
      width: "75%",
    },

    textContainer__mainText: {
      color: colors.text,
      fontWeight: 500,
      fontSize: 14,
    },

    textContainer__subText: {
      color: "grey",
      fontSize: 12,
    },

    item__image: {
      width: 40,
      height: 64,
      borderRadius: 5,
      backgroundColor: colors.primary,
    },
    option: {
      padding: 10,
      borderRadius: 10,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      columnGap: 10,
    },
    selectedOption: {
      backgroundColor: colors.card_2,
    },
    optionText: {
      color: colors.text,
      fontWeight: 500,
      fontSize: 12,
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
2;
