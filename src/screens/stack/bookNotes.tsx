import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { test } from "../../themes";
import { useBookNotesContext } from "../../database/controllers/NotesController/notesProvider";
import { BookNote } from "../../database/controllers/NotesController/notesController";
import Button from "../../components/button";
import { useBookUiController } from "../../database/controllers/BookController/bookProvider";
import { ColorPalette } from "../../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../../database/controllers/ThemeController/themeProvider";
import MarqueeText from "../../components/marqueeText";
import Ionicons from "@react-native-vector-icons/ionicons";
import AddNoteModal from "../../components/addNoteModal";
import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import ViewNoteModal from "../../components/viewNoteModal";
import { useGlobalModal } from "../../components/confirmationModal";
import { Image } from "expo-image";
import PatternScreen from "../../components/patternScreen";

export default function BookNotes() {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  const { fetchBookNotes, bookNotes, deleteMultipleBookNotes } =
    useBookNotesContext();
  const { currentBook } = useBookUiController();
  const { showConfirm } = useGlobalModal();

  const [addNote, setAddNote] = useState<boolean>(false);
  const [viewNote, setViewNote] = useState<boolean>(false);
  const [currentNote, setCurrentNote] = useState<BookNote>();
  const [select, setSelect] = useState<boolean>(false);
  const [selectedNotes, setSelectedNotes] = useState<number[]>([]);

  const dateString = (stringDate: string) => {
    const [year, month, day] = stringDate.split(" ")[0].split("-").map(Number);
    var date = new Date(year, month - 1, day);
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  useFocusEffect(
    useCallback(() => {
      currentBook.id && fetchBookNotes(currentBook.id);
    }, []),
  );

  const handleNotePress = (note: BookNote) => {
    setCurrentNote(note);
    setViewNote(true);
  };

  const handleNoteSelection = (noteId: number | undefined) => {
    if (noteId)
      setSelectedNotes((prev) =>
        prev.includes(noteId)
          ? prev.filter((id) => id !== noteId)
          : [...prev, noteId],
      );
  };

  const handleMultiDelete = () => {
    deleteMultipleBookNotes(selectedNotes).then((res) => {
      setSelectedNotes([]);
      setSelect(false);
    });
  };
  return (
    <PatternScreen style={{ width: "100%", height: "100%" }}>
      <View
        style={[test.styles.centerContainer, { justifyContent: "flex-start" }]}
      >
        <MarqueeText
          style={styles.notePageContainer__MainText}
          containerStyle={{ alignSelf: "flex-start" }}
          maxWidth={350}
        >
          {currentBook.title}
        </MarqueeText>
        <View style={{ width: "100%", height: "80%" }}>
          {bookNotes.length ? (
            <FlatList
              style={{ maxHeight: "100%" }}
              contentContainerStyle={{ rowGap: 20 }}
              data={bookNotes}
              renderItem={({ item, index }) => (
                <Pressable
                  onLongPress={() => {
                    setSelect(true);
                    selectedNotes.push(item.id);
                  }}
                  onPress={() => {
                    select
                      ? handleNoteSelection(item.id)
                      : handleNotePress(item);
                  }}
                  key={index}
                  style={({ pressed }) => [
                    styles.noteContainer__layout,
                    {
                      opacity: pressed ? 0.8 : 1,
                      transform: [{ scale: pressed ? 0.95 : 1 }],
                    },
                  ]}
                >
                  <View style={{ rowGap: 10 }}>
                    <View style={styles.noteContainer__dateLayout}>
                      <Ionicons
                        name="calendar"
                        color={colors.primaryDark}
                        size={20}
                      />
                      <Text style={styles.noteContainer__dateText}>
                        {dateString(item.registration_date)}
                      </Text>
                    </View>
                    <Text
                      style={styles.noteContainer__title}
                      numberOfLines={2}
                      ellipsizeMode="tail"
                    >
                      {item.title}
                    </Text>
                  </View>
                  {select ? (
                    <View
                      style={[
                        styles.radio,
                        item.id
                          ? selectedNotes.includes(item.id) &&
                            styles.radioActive
                          : {},
                      ]}
                    >
                      {item.id && selectedNotes.includes(item.id) && (
                        <View style={styles.dot} />
                      )}
                    </View>
                  ) : (
                    <Ionicons name="arrow-forward" color={colors.text} />
                  )}
                </Pressable>
              )}
              keyExtractor={(item, index) => String(index)}
            />
          ) : (
            <View
              style={[
                {
                  height: "100%",
                  width: "100%",
                  justifyContent: "center",
                  alignItems: "center",
                },
              ]}
            >
              <Image
                source={require("../../../assets/empty_notes.svg")}
                style={styles.image}
                contentFit="contain"
              />
              <View style={styles.container__layout}>
                <Text style={styles.container__primaryText}>No notes</Text>
                <Text style={styles.container__secondaryText}>
                  Looks like you have not created any notes for this book.
                </Text>
              </View>
            </View>
          )}
        </View>
        <View
          style={{
            width: "100%",
            justifyContent: "space-between",
            flexDirection: "row",
          }}
        >
          <Button
            style={select ? { width: "47.5%" } : undefined}
            text={
              select
                ? `Delete ${selectedNotes.length} ${selectedNotes.length > 1 ? "Notes" : "Note"}`
                : "Add New Note"
            }
            onPress={() => {
              select
                ? showConfirm({
                    title: `Delete ${selectedNotes.length} ${selectedNotes.length > 1 ? "Notes" : "Note"}?`,
                    message: `Are you sure you want to delete ${selectedNotes.length} ${selectedNotes.length > 1 ? "notes" : "note"}. This cannot be undone.`,
                    onConfirm: handleMultiDelete,
                  })
                : setAddNote(true);
            }}
            icon={
              select ? (
                <Ionicons name="trash" color={colors.white} size={20} />
              ) : null
            }
          />
          {select && (
            <Button
              text={"Cancel"}
              iconShown={false}
              style={{
                width: "47.5%",
                backgroundColor: colors.card_2,
                borderWidth: 0.5,
                borderColor: colors.border,
              }}
              onPress={() => {
                setSelect(false);
                setSelectedNotes([]);
              }}
              textColor={colors.primary}
              icon={<Ionicons name="trash" color={colors.primary} size={20} />}
            />
          )}
        </View>
        <AddNoteModal visible={addNote} setVisible={setAddNote} />
        <ViewNoteModal
          visible={viewNote}
          setVisible={setViewNote}
          note={currentNote}
        />
      </View>
    </PatternScreen>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    notePageContainer__MainText: {
      color: colors.text,
      fontWeight: 700,
      fontSize: 26,
    },

    noteContainer__layout: {
      width: "100%",
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
      backgroundColor: colors.input,
      padding: 10,
      paddingHorizontal: 20,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    noteContainer__dateLayout: {
      flexDirection: "row",
      alignItems: "center",
      columnGap: 10,
    },

    noteContainer__dateText: {
      fontSize: 12,
      color: colors.primary,
      fontWeight: 700,
    },

    noteContainer__title: {
      fontSize: 14,
      color: colors.text,
      maxWidth: "95%",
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
    image: { width: 200, height: 200, opacity: 0.8 },

    container__layout: {
      flexDirection: "column",
      rowGap: 5,
      justifyContent: "center",
      alignItems: "center",
      width: "80%",
    },

    container__primaryText: {
      color: colors.text,
      fontSize: 20,
      fontWeight: 700,
      textAlign: "center",
    },

    container__secondaryText: {
      color: colors.secondaryText,
      fontSize: 13,
      textAlign: "center",
    },
  });
