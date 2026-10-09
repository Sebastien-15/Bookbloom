import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { colors, test } from "../../themes";
import Ionicons from "@react-native-vector-icons/ionicons";
import Button from "../../components/button";
import { useState } from "react";
import { Book, Genre } from "../../database/utils/types";
import { useBookUiController } from "../../database/controllers/BookController/bookProvider";
import { useGenreUiContext } from "../../database/controllers/GenreController/genreProvider";
import Dropdown from "../../components/dropdown";

export default function AddBookManual({ navigation }: any) {
  const bookController = useBookUiController();
  const { genres } = useGenreUiContext();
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
    ),
  );

  const [loading, setLoading] = useState(false);
  const updateField = (field: keyof Book, value: any) => {
    setBook((prevBook) => prevBook.copyWith({ [field]: value }));
  };

  const handleSubmit = () => {
    setLoading(true);
    bookController.addBook(book.toPayload()).then((result) => {
      if (result.result) {
        setLoading(false);
        console.log("Success!!");
      } else {
        setLoading(false);
        console.log("Failure!!");
      }
      navigation.navigate("MainTabs", {
        screen: "Home",
      });
    });
  };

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
            <View style={styles.Container__image}>
              <Ionicons
                name="camera-outline"
                color={colors.primary}
                size={32}
              />
              <Text style={styles.Container__imageText}>Add Cover</Text>
            </View>
            <View style={styles.Container__inputsContainerLayout}>
              <KeyboardAvoidingView
                style={styles.inputContainer__layout}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
              >
                <Text style={styles.input__label}>Title</Text>
                <TextInput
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
            <KeyboardAvoidingView
              style={styles.inputContainer__layout}
              behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
              <Text style={styles.input__label}>Public Rating</Text>
              <Text style={styles.input__labelSubText}>
                Average rating from other readers
              </Text>
              <TextInput
                style={styles.input}
                placeholder="e.g 2026"
                inputMode="numeric"
              />
            </KeyboardAvoidingView>

            <KeyboardAvoidingView
              style={styles.inputContainer__layout}
              behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
              <Text style={styles.input__label}>Your Rating</Text>
              <Text style={styles.input__labelSubText}>
                Your personal rating
              </Text>
              <TextInput
                style={styles.input}
                placeholder="e.g 205"
                // onChangeText={setPersonalRating}
                // value={personalRating}
                inputMode="numeric"
              />
            </KeyboardAvoidingView>

            <View style={styles.inputContainer__layout}>
              <Text style={styles.input__label}>Bookshelf</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g 205"
                // onChangeText={setBookshelf}
                // value={bookshelf}
              />
            </View>

            <View style={styles.inputContainer__layout}>
              <Text style={styles.input__label}>Synopsis</Text>
              <Text style={styles.input__labelSubText}>
                Add a short description or summary of the book
              </Text>
              <TextInput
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

const styles = StyleSheet.create({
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
    height: 160,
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
  },
});
