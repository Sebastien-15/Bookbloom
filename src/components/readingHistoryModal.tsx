import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import SimpleModal from "./simpleModal";
import Ionicons from "@react-native-vector-icons/ionicons";
import Button from "./button";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Image } from "expo-image";
import ReadEntryItem from "./readEntryItem";
import { useBookUiController } from "../database/controllers/BookController/bookProvider";
import { ReadingEntry } from "../database/utils/types";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import { Platform } from "expo";

export default function ReadingHistoryModal({
  visible,
  setVisible,
}: {
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  const { currentBook, addReadingEntry } = useBookUiController();
  const [showStartDatePicker, setShowStartDatePicker] =
    useState<boolean>(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState<boolean>(false);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date | null>();
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = () => {
    if (currentBook.id) {
      setLoading(true);
      const payload: Omit<ReadingEntry, "id" | "status"> = {
        book_id: currentBook.id,
        start_time: startDate.toLocaleDateString(),
        end_time: endDate ? endDate?.toLocaleDateString() : null,
      };
      addReadingEntry(payload).then((result) => {
        setLoading(false);
      });
    }
  };

  return (
    <SimpleModal
      visible={visible}
      setVisible={setVisible}
      title="Reading History"
    >
      <View
        style={{
          width: "100%",
          height: "100%",
          flexDirection: "column",
          rowGap: 20,
        }}
      >
        {Platform.OS === "ios" ? (
          <Modal
            transparent
            animationType="fade"
            visible={showStartDatePicker}
            onRequestClose={() => setShowStartDatePicker(false)}
          >
            <View style={styles.modalOverlay}>
              <Pressable
                style={StyleSheet.absoluteFill}
                onPress={() => setShowStartDatePicker(false)}
              />

              <View style={styles.datePickerModal}>
                <Text style={styles.modalTitle}>Select Start Date</Text>

                <DateTimePicker
                  value={startDate}
                  mode="date"
                  display="inline"
                  maximumDate={new Date()}
                  themeVariant={colors.mode == "dark" ? "light" : "dark"}
                  accentColor={colors.primary}
                  onChange={(event, selectedDate) => {
                    if (selectedDate) {
                      setStartDate(selectedDate);
                    }
                  }}
                />

                <Button
                  onPress={() => setShowStartDatePicker(false)}
                  text="Done"
                  iconShown={false}
                />
              </View>
            </View>
          </Modal>
        ) : (
          showStartDatePicker && (
            <DateTimePicker
              value={startDate}
              mode="date"
              display="default"
              maximumDate={new Date()}
              onChange={(event, selectedDate) => {
                setShowStartDatePicker(false);

                if (event.type === "set" && selectedDate) {
                  setStartDate(selectedDate);
                }
              }}
            />
          )
        )}
        {Platform.OS === "ios" ? (
          <Modal
            transparent
            animationType="fade"
            visible={showEndDatePicker}
            onRequestClose={() => setShowEndDatePicker(false)}
          >
            <Pressable
              style={styles.modalOverlay}
              onPress={() => setShowEndDatePicker(false)}
            >
              <Pressable
                style={styles.datePickerModal}
                onPress={(event) => event.stopPropagation()}
              >
                <Text style={styles.modalTitle}>Select End Date</Text>

                <DateTimePicker
                  value={endDate ?? new Date()}
                  mode="date"
                  display="inline"
                  minimumDate={startDate}
                  maximumDate={new Date()}
                  themeVariant={colors.mode == "dark" ? "light" : "dark"}
                  accentColor={colors.primary}
                  onChange={(event, selectedDate) => {
                    if (event.type === "set" && selectedDate) {
                      setEndDate(selectedDate);
                    }
                  }}
                />

                <Button
                  text="Done"
                  iconShown={false}
                  onPress={() => setShowEndDatePicker(false)}
                />
              </Pressable>
            </Pressable>
          </Modal>
        ) : (
          showEndDatePicker && (
            <DateTimePicker
              value={endDate ?? new Date()}
              mode="date"
              display="default"
              minimumDate={startDate}
              maximumDate={new Date()}
              onChange={(event, selectedDate) => {
                setShowEndDatePicker(false);

                if (event.type === "set" && selectedDate) {
                  setEndDate(selectedDate);
                }
              }}
            />
          )
        )}
        {currentBook.readingEntries.length ? (
          <FlatList
            style={{ maxHeight: "52.5%" }}
            contentContainerStyle={{ width: "100%", rowGap: 10 }}
            ListHeaderComponent={
              <Text
                style={{ fontSize: 16, fontWeight: 500, color: colors.text }}
              >
                Previous Reading Times
              </Text>
            }
            data={currentBook.readingEntries}
            renderItem={({ item }) => <ReadEntryItem entry={item} />}
            keyExtractor={(item, index) => String(index)}
          />
        ) : (
          <View
            style={{
              width: "100%",
              rowGap: 10,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Image
              source={require("../../assets/empty_read_times.svg")}
              style={styles.image}
              contentFit="contain"
            />
            <View style={styles.container__layout}>
              <Text style={styles.container__primaryText}>
                You have no read entries for this book
              </Text>
              <Text style={styles.container__secondaryText}>
                Start reading and add your first entry below.
              </Text>
            </View>
          </View>
        )}
        <View style={{ width: "100%", rowGap: 10 }}>
          <Text style={{ fontSize: 16, fontWeight: 500, color: colors.text }}>
            Add New Reading Entry
          </Text>
          <View
            style={{ width: "100%", flexDirection: "row", columnGap: "5%" }}
          >
            <View style={{ width: "47.5%", rowGap: 5 }}>
              <Text style={{ fontSize: 14, color: colors.text }}>
                Start Date
              </Text>
              <Pressable
                style={({ pressed }) => [
                  [
                    {
                      backgroundColor: colors.input,
                      padding: 10,
                      borderRadius: 10,
                      borderWidth: 0.5,
                      borderColor: colors.border,
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                    },
                  ],
                  {
                    opacity: pressed ? 0.8 : 1,
                    transform: [{ scale: pressed ? 0.95 : 1 }],
                  },
                ]}
                onPress={() => setShowStartDatePicker(true)}
              >
                <View
                  style={{
                    flexDirection: "row",
                    columnGap: 5,
                    alignItems: "center",
                  }}
                >
                  <Ionicons
                    name="calendar-clear-outline"
                    color={colors.primary}
                    size={20}
                  />
                  <Text style={{ color: colors.text }}>
                    {startDate.toLocaleDateString()}
                  </Text>
                </View>
              </Pressable>
            </View>
            <View style={{ width: "47.5%", rowGap: 5 }}>
              <Text style={{ fontSize: 14, color: colors.text }}>End Date</Text>
              <Pressable
                style={({ pressed }) => [
                  [
                    {
                      backgroundColor: colors.input,
                      padding: 10,
                      borderRadius: 10,
                      borderWidth: 0.5,
                      borderColor: colors.border,
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                    },
                  ],
                  {
                    opacity: pressed ? 0.8 : 1,
                    transform: [{ scale: pressed ? 0.95 : 1 }],
                  },
                ]}
                onPress={() => setShowEndDatePicker(true)}
              >
                <View
                  style={{
                    flexDirection: "row",
                    columnGap: 5,
                    alignItems: "center",
                  }}
                >
                  <Ionicons
                    name="calendar-clear-outline"
                    color={colors.primary}
                    size={20}
                  />
                  <Text style={{ color: colors.text }}>
                    {endDate ? endDate.toLocaleDateString() : "Select Date"}
                  </Text>
                </View>
              </Pressable>
            </View>
          </View>
        </View>
        <Button
          text="Add Entry"
          iconShown={false}
          loading={loading}
          onPress={handleSubmit}
        />
      </View>
    </SimpleModal>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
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
    modalOverlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: "center",
      alignItems: "center",
      padding: 20,
    },

    datePickerModal: {
      width: "100%",
      maxWidth: 350,
      backgroundColor: colors.background,
      borderRadius: 24,
      padding: 16,
      alignItems: "center",
      overflow: "hidden",
    },

    modalTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 10,
    },

    doneButton: {
      backgroundColor: "#C98278",
      width: "100%",
      paddingVertical: 12,
      borderRadius: 20,
      alignItems: "center",
      marginTop: 12,
    },

    doneButtonText: {
      color: "#FFFFFF",
      fontSize: 15,
      fontWeight: "600",
    },
  });
