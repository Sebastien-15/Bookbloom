import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import SimpleModal from "./simpleModal";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import { useEffect, useState } from "react";
import Button from "./button";
import { useBookNotesContext } from "../database/controllers/NotesController/notesProvider";
import { useBookUiController } from "../database/controllers/BookController/bookProvider";
import { BookNote } from "../database/controllers/NotesController/notesController";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useGlobalModal } from "./confirmationModal";

export default function ViewNoteModal({
  visible,
  setVisible,
  note,
}: {
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
  note: BookNote | undefined;
}) {
  const { colors } = useThemeProvider();
  const { showConfirm } = useGlobalModal();
  const { editBookNote, deleteBookNote, isLoading } = useBookNotesContext();
  const [edit, setEdit] = useState<boolean>(false);
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const styles = createStyles(colors);

  const handleDelete = () => {
    note &&
      deleteBookNote(note.id).then((res) => {
        setVisible(false);
      });
  };

  const handleEdit = () => {
    if (edit) {
      note &&
        editBookNote({ id: note.id, title: title, content: description }).then(
          (res) => {
            setVisible(false);
          },
        );
    } else {
      setEdit(true);
    }
  };

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setDescription(note.content);
    }
  }, [note]);

  useEffect(() => {
    setEdit(false);
  }, [visible]);

  return (
    note && (
      <SimpleModal
        title={note.title}
        visible={visible}
        setVisible={setVisible}
        maxHeight="90%"
      >
        {edit ? (
          <View style={{ width: "100%", height: "80%" }}>
            <View style={styles.inputContainer__layout}>
              <Text style={styles.input__label}>
                Title
                <Text
                  style={{ position: "relative", bottom: 10, color: "red" }}
                >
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
          </View>
        ) : (
          <ScrollView
            style={{
              minHeight: "80%",
              maxHeight: "80%",
            }}
          >
            <Text style={styles.noteContainer__text}>{note.content}</Text>
          </ScrollView>
        )}
        <View style={styles.noteContainer__buttonGroupLayout}>
          <Button
            text="Edit"
            style={{ width: "47.5%" }}
            icon={<Ionicons name="pencil" color={colors.white} size={20} />}
            onPress={handleEdit}
          />
          <Button
            text={edit ? "Cancel" : "Delete"}
            iconShown={!edit}
            style={{
              width: "47.5%",
              backgroundColor: colors.card_2,
              borderWidth: 0.5,
              borderColor: colors.border,
            }}
            onPress={() =>
              edit
                ? setEdit(false)
                : showConfirm({
                    title: "Delete Note?",
                    message:
                      "Are you sure you want to delete this note? This action cannot be undone.",
                    onConfirm: handleDelete,
                    loading: isLoading,
                  })
            }
            textColor={colors.primary}
            icon={<Ionicons name="trash" color={colors.primary} size={20} />}
          />
        </View>
      </SimpleModal>
    )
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
    noteContainer__text: {
      color: colors.text,
      fontSize: 14,
    },

    noteContainer__buttonGroupLayout: {
      flexDirection: "row",
      justifyContent: "space-between",
      width: "100%",
    },
  });
