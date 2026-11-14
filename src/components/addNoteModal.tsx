import { StyleSheet, Text, TextInput, View } from "react-native";
import SimpleModal from "./simpleModal";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import { useState } from "react";
import Button from "./button";
import { useBookNotesContext } from "../database/controllers/NotesController/notesProvider";
import { useBookUiController } from "../database/controllers/BookController/bookProvider";

export default function AddNoteModal({
  visible,
  setVisible,
}: {
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { colors } = useThemeProvider();
  const { addBookNote, isLoading } = useBookNotesContext();
  const { currentBook } = useBookUiController();
  const styles = createStyles(colors);
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");

  const handleSubmit = () => {
    currentBook.id &&
      addBookNote({
        book_id: currentBook.id,
        title: title,
        content: description,
      }).then((res) => {
        res && setDescription("");
        res && setTitle("");
        setVisible(false);
      });
  };
  return (
    <SimpleModal
      title="Create New Note"
      visible={visible}
      setVisible={setVisible}
      maxHeight="90%"
    >
      <View style={styles.inputContainer__layout}>
        <Text style={styles.input__label}>
          Title
          <Text style={{ position: "relative", bottom: 10, color: "red" }}>
            *
          </Text>
        </Text>
        <TextInput
          placeholderTextColor={colors.text}
          style={styles.input}
          placeholder="e.g. Fantasy, To be read"
          value={title}
          onChangeText={(text) => setTitle(text)}
        />
      </View>

      <View style={styles.inputContainer__layout}>
        <Text style={styles.input__label}>Content</Text>
        <TextInput
          placeholderTextColor={colors.text}
          style={[styles.input, { minHeight: "60%" }]}
          placeholder="e.g. Fantasy, To be read"
          multiline={true}
          textAlignVertical="top"
          value={description}
          onChangeText={(text) => setDescription(text)}
        />
      </View>
      <Button text="Add Note" onPress={handleSubmit} loading={isLoading} />
    </SimpleModal>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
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
