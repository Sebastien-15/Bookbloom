import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import Button from "../../components/button";
import { useEffect, useState } from "react";
import { Book, Genre } from "../../database/utils/types";
import { useBookUiController } from "../../database/controllers/BookController/bookProvider";
import { useGenreUiContext } from "../../database/controllers/GenreController/genreProvider";
import Dropdown from "../../components/dropdown";
import { useBookshelfUiContext } from "../../database/controllers/BookshelfController/bookshelfProvider";
import { saveBookCover } from "../../../utils/saveBookCover";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useThemeProvider } from "../../database/controllers/ThemeController/themeProvider";
import { ColorPalette } from "../../database/controllers/ThemeController/colors";
import { test } from "../../themes";

export default function AddBookManual({ navigation }: any) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  const route = useRoute();
  const navigationOption = useNavigation();
  const { edit, scanned }: any = route.params ?? { edit: false };
  const { addBook, editBook, currentBook } = useBookUiController();
  const { genres } = useGenreUiContext();
  const { bookshelves, dictBookshelves } = useBookshelfUiContext();
  const [bookshelfState, setBookshelfState] = useState<any>({
    text: "",
    selectedShelf: null,
  });
  const [genreState, setGenreState] = useState<any>({
    text: "",
    selectedList: [],
  });
  const [book, setBook] = useState<Book>(
    new Book(
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ),
  );

  const [loading, setLoading] = useState(false);
  const updateField = (field: keyof Book, value: any) => {
    setBook((prevBook) => prevBook.copyWith({ [field]: value }));
  };

  const handleSubmit = () => {
    setLoading(true);
    if (!edit) {
      addBook(book).then((result) => {
        if (result.result) {
          setLoading(false);
        } else {
          setLoading(false);
        }
        navigation.navigate("MainTabs", {
          screen: "Home",
        });
      });
    } else {
      editBook(book).then((result) => {
        if (result.result) {
          setLoading(false);
        } else {
          setLoading(false);
        }
        navigation.navigate("MainTabs", {
          screen: "Home",
        });
      });
    }
  };

  useEffect(() => {
    navigationOption.setOptions({
      title: edit || scanned ? "Edit Book" : "Add Book",
    });

    if ((edit || scanned) && currentBook) {
      setBook(currentBook);
      var displayString = "";
      if (currentBook.genres)
        try {
          JSON.parse(String(currentBook.genres)).map(
            (genre: Genre, index: number, genres: Genre[]) => {
              displayString += genre.value;

              if (index != genres.length - 1) displayString += ", ";
            },
          );
          setGenreState({
            text: displayString,
            selectedList: JSON.parse(String(currentBook.genres)),
          });
        } catch (error) {
          if (error instanceof SyntaxError) {
            currentBook.genres.map(
              (genre: Genre, index: number, genres: Genre[]) => {
                displayString += genre.value;

                if (index != genres.length - 1) displayString += ", ";
              },
            );
            setGenreState({
              text: displayString,
              selectedList: currentBook.genres,
            });
          }
        }
    }

    if (edit && currentBook.bookshelfId) {
      setBookshelfState({
        text: dictBookshelves[currentBook.bookshelfId].value,
        selectedShelf: [dictBookshelves[currentBook.bookshelfId]],
      });

      updateField("bookshelfId", currentBook.bookshelfId);
    }
  }, [edit, navigationOption]);

  return (
    <View
      style={[test.styles.centerContainer, { justifyContent: "flex-start" }]}
    >
      <ScrollView
        style={{ width: "100%", maxHeight: "85%" }}
        contentContainerStyle={{ rowGap: 25, paddingBottom: 20 }}
      >
        {/* Information card */}
        <View style={styles.Container__layout}>
          <View style={styles.Container__itemLayout}>
            {book.image_path ? (
              <Pressable
                style={({ pressed }) => [
                  [styles.Container__image],
                  {
                    opacity: pressed ? 0.8 : loading ? 0.8 : 1,
                    transform: [{ scale: pressed ? 0.95 : 1 }],
                  },
                ]}
                onPress={() => saveBookCover(updateField)}
              >
                <Image
                  source={{ uri: book.image_path }}
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: 10,
                    backgroundColor: "#e1e4e8",
                  }}
                />
              </Pressable>
            ) : (
              <Pressable
                style={({ pressed }) => [
                  [styles.Container__image],
                  {
                    opacity: pressed ? 0.8 : loading ? 0.8 : 1,
                    transform: [{ scale: pressed ? 0.95 : 1 }],
                  },
                ]}
                onPress={() => saveBookCover(updateField)}
              >
                <Ionicons
                  name="camera-outline"
                  color={colors.primary}
                  size={32}
                />
                <Text style={styles.Container__imageText}>Add Cover</Text>
              </Pressable>
            )}
            <View style={styles.Container__inputsContainerLayout}>
              <KeyboardAvoidingView
                style={styles.inputContainer__layout}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
              >
                <Text style={styles.input__label}>Title</Text>
                <TextInput
                  placeholderTextColor={colors.text}
                  style={styles.input}
                  placeholder="Enter book title"
                  onChangeText={(text) => updateField("title", text)}
                  value={book.title}
                />
              </KeyboardAvoidingView>

              <KeyboardAvoidingView
                style={styles.inputContainer__layout}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
              >
                <Text style={styles.input__label}>Author(s)</Text>
                <TextInput
                  placeholderTextColor={colors.text}
                  style={styles.input}
                  placeholder="e.g. Pierce Brown"
                  onChangeText={(text) => updateField("author", text)}
                  value={book.author}
                />
              </KeyboardAvoidingView>

              <KeyboardAvoidingView
                style={styles.inputContainer__layout}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
              >
                <Text style={styles.input__label}>Genre</Text>
                <Dropdown
                  label="Select Genres"
                  value={genreState.text}
                  selectedList={genreState.selectedList}
                  dataList={genres}
                  onSelect={(selected, displayString) => {
                    setGenreState({
                      text: displayString,
                      selectedList: selected,
                    });

                    updateField("genres", selected);
                  }}
                />
              </KeyboardAvoidingView>
            </View>
          </View>
        </View>
        {/* ---> */}

        {/* Additional details card */}
        <View style={styles.Container__layout}>
          <View
            style={[styles.Container__inputsContainerLayout, { width: "100%" }]}
          >
            <KeyboardAvoidingView
              style={styles.inputContainer__layout}
              behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
              <Text style={styles.input__label}>Publication Year</Text>
              <TextInput
                placeholderTextColor={colors.text}
                style={styles.input}
                placeholder="e.g 2026"
                onChangeText={(text) => updateField("publicationYear", text)}
                value={book.publicationYear ? String(book.publicationYear) : ""}
                inputMode="numeric"
              />
            </KeyboardAvoidingView>

            <KeyboardAvoidingView
              style={styles.inputContainer__layout}
              behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
              <Text style={styles.input__label}>Total Page Count</Text>
              <TextInput
                placeholderTextColor={colors.text}
                style={styles.input}
                placeholder="e.g 205"
                onChangeText={(text) => updateField("pageCount", text)}
                value={book.pageCount ? String(book.pageCount) : ""}
                inputMode="numeric"
              />
            </KeyboardAvoidingView>
          </View>
        </View>
        {/* ---> */}

        {/* Ratings and bookshelf card */}
        <View style={styles.Container__layout}>
          <Text style={styles.container__headerText}>Ratings & Bookshelf</Text>
          <View
            style={[styles.Container__inputsContainerLayout, { width: "100%" }]}
          >
            <View
              style={{
                width: "100%",
                flexDirection: "row",
                columnGap: "10%",
                alignItems: "center",
              }}
            >
              <KeyboardAvoidingView
                style={[styles.inputContainer__layout, { width: "45%" }]}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
              >
                <Text style={styles.input__label}>Public Rating</Text>
                <Text style={[styles.input__labelSubText, { height: 30 }]}>
                  Average rating from other readers
                </Text>
                <TextInput
                  placeholderTextColor={colors.text}
                  style={styles.input}
                  placeholder="e.g: 4.5"
                  inputMode="numeric"
                  onChangeText={(text) => updateField("public_rating", text)}
                  value={String(book?.public_rating)}
                />
              </KeyboardAvoidingView>

              <KeyboardAvoidingView
                style={[styles.inputContainer__layout, { width: "45%" }]}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
              >
                <Text style={styles.input__label}>Your Rating</Text>
                <Text style={[styles.input__labelSubText, { height: 30 }]}>
                  Your personal rating
                </Text>
                <TextInput
                  placeholderTextColor={colors.text}
                  style={styles.input}
                  placeholder="e.g: 4.5"
                  onChangeText={(text) => updateField("personal_rating", text)}
                  value={String(book?.personal_rating)}
                  inputMode="numeric"
                />
              </KeyboardAvoidingView>
            </View>

            <View style={styles.inputContainer__layout}>
              <Text style={styles.input__label}>Bookshelf</Text>
              <Dropdown
                multi={false}
                label="Select a bookshelf"
                value={bookshelfState.text}
                selectedList={bookshelfState.selectedShelf}
                dataList={bookshelves}
                onSelect={(selected, displayString) => {
                  setBookshelfState({
                    text: displayString,
                    selectedShelf: selected,
                  });

                  updateField("bookshelfId", selected[0]?._id);
                }}
              />
            </View>

            <View style={styles.inputContainer__layout}>
              <Text style={styles.input__label}>Synopsis</Text>
              <Text style={styles.input__labelSubText}>
                Add a short description or summary of the book
              </Text>
              <TextInput
                placeholderTextColor={colors.text}
                style={[styles.input, { height: 100 }]}
                placeholder="e.g 205"
                multiline={true}
                textAlignVertical="top"
                onChangeText={(text) => updateField("synopsis", text)}
                value={book.synopsis ? String(book.synopsis) : ""}
              />
            </View>
          </View>
        </View>
        {/* ---> */}
      </ScrollView>
      <Button
        text="Save Book"
        iconShown={false}
        loading={loading}
        onPress={handleSubmit}
      />
    </View>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container__headerText: {
      color: colors.text,
      fontWeight: 700,
      fontSize: 24,
    },

    Container__layout: {
      flexDirection: "column",
      width: "100%",
      rowGap: 10,
    },

    Container__itemLayout: {
      width: "100%",
      flexDirection: "row",
      justifyContent: "space-between",
    },

    Container__image: {
      backgroundColor: colors.card_2,
      flexDirection: "column",
      rowGap: 10,
      justifyContent: "center",
      alignItems: "center",
      width: 100,
      height: 150,
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
    },

    Container__imageText: {
      color: "grey",
      fontSize: 12,
    },

    Container__inputsContainerLayout: {
      width: "65%",
      flexDirection: "column",
      rowGap: 10,
    },

    inputContainer__layout: {
      width: "100%",
      flexDirection: "column",
      rowGap: 5,
    },

    input__label: {
      color: colors.text,
      fontWeight: 700,
      fontSize: 14,
    },

    input__labelSubText: {
      color: "grey",
      fontSize: 12,
    },

    input: {
      backgroundColor: colors.input,
      padding: 10,
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
      fontSize: 12,
      color: colors.text,
    },
  });
