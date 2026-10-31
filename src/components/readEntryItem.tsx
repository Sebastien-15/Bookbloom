import { Pressable, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { ReadingEntry } from "../database/utils/types";
import Button from "./button";
import { useBookUiController } from "../database/controllers/BookController/bookProvider";
import { useGlobalModal } from "./confirmationModal";
import { useState } from "react";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";

export default function ReadEntryItem({ entry }: { entry: ReadingEntry }) {
  const { colors } = useThemeProvider();

  const { deleteReadingEntry, modifyReadingEntry } = useBookUiController();
  const { showConfirm } = useGlobalModal();
  const [edit, setEdit] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [showStartDatePicker, setShowStartDatePicker] =
    useState<boolean>(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState<boolean>(false);
  const [editStartDate, setEditStartDate] = useState<Date | null>();
  const [editEndDate, setEditEndDate] = useState<Date | null>();
  const startDate = () => {
    const [month, day, year] = entry.start_time.split("/").map(Number);
    var date = new Date(year, month - 1, day);
    if (!editStartDate) setEditStartDate(date);
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const endDate = () => {
    if (entry.end_time) {
      const [month, day, year] = entry.end_time.split("/").map(Number);
      var date = new Date(year, month - 1, day);
      if (!editEndDate) setEditEndDate(date);
      return date.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    } else {
      return "Present";
    }
  };

  const handleDelete = () => {
    if (entry.id) {
      setLoading(true);
      deleteReadingEntry(entry.id).then((res) => {
        if (res.result) setLoading(false);
      });
    } else {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (entry.id && editStartDate) {
      setLoading(true);
      let payload: ReadingEntry = {
        id: entry.id,
        book_id: entry.book_id,
        start_time: editStartDate?.toLocaleDateString(),
        end_time: editEndDate ? editEndDate.toLocaleDateString() : null,
        status: entry.status,
      };
      modifyReadingEntry(payload).then((res) => {
        if (res.result) {
          setLoading(false);
          setEdit(false);
        }
      });
    } else {
      setLoading(false);
      setEdit(false);
    }
  };

  return !edit ? (
    <View
      style={{
        backgroundColor: colors.input,
        padding: 10,
        borderRadius: 10,
        borderWidth: 0.5,
        borderColor: colors.border,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <Text style={{ fontSize: 12, fontWeight: 400, color: colors.text }}>
        {startDate()} - {endDate()}
      </Text>
      <View
        style={{
          width: "27%",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "row",
          columnGap: "10%",
        }}
      >
        <Button
          hasText={false}
          textColor={colors.text}
          icon={
            <Ionicons name="create-outline" color={colors.text} size={20} />
          }
          style={{ width: "45%", backgroundColor: colors.card_2 }}
          onPress={() => setEdit(true)}
        />
        <Button
          hasText={false}
          icon={
            <Ionicons name="trash-outline" color={colors.white} size={20} />
          }
          style={{ width: "45%" }}
          onPress={() =>
            showConfirm({
              title: "Delete Read Entry?",
              message:
                "Are you sure you want to delete this read entry? This action cannot be undone.",
              onConfirm: handleDelete,
            })
          }
        />
      </View>
    </View>
  ) : (
    <View
      style={{
        backgroundColor: colors.input,
        padding: 10,
        borderRadius: 10,
        borderWidth: 0.5,
        borderColor: colors.border,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      {showStartDatePicker && (
        <DateTimePicker
          value={editStartDate ? editStartDate : new Date()}
          mode="date"
          display="calendar"
          maximumDate={new Date()}
          onChange={(event, selectedDate) => {
            setShowStartDatePicker(false);
            if (event.type === "set" && selectedDate) {
              setEditStartDate(selectedDate);
            }
          }}
        />
      )}
      {showEndDatePicker && (
        <DateTimePicker
          value={editEndDate ?? new Date()}
          mode="date"
          display="calendar"
          minimumDate={editStartDate ? editStartDate : new Date()}
          maximumDate={new Date()}
          onChange={(event, selectedDate) => {
            setShowEndDatePicker(false);
            if (event.type === "set" && selectedDate) {
              setEditEndDate(selectedDate);
            }
          }}
        />
      )}
      <View style={{ width: "100%", rowGap: 10 }}>
        <Text style={{ fontSize: 16, fontWeight: 500, color: colors.text }}>
          Edit Reading Entry
        </Text>
        <View style={{ width: "100%", flexDirection: "row", columnGap: "5%" }}>
          <View style={{ width: "47.5%", rowGap: 5 }}>
            <Text style={{ fontSize: 14, color: colors.text }}>Start Date</Text>
            <Pressable
              style={({ pressed }) => [
                [
                  {
                    backgroundColor: colors.background,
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
                  {editStartDate
                    ? editStartDate.toLocaleDateString()
                    : "Select Date"}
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
                    backgroundColor: colors.background,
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
                  {editEndDate
                    ? editEndDate.toLocaleDateString()
                    : "Select Date"}
                </Text>
              </View>
            </Pressable>
          </View>
        </View>
        <View
          style={{
            width: "100%",
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "row",
            columnGap: "10%",
          }}
        >
          <Button
            text="Confirm"
            textColor={colors.text}
            iconShown={false}
            style={{ width: "45%", backgroundColor: colors.card_2 }}
            onPress={handleConfirm}
            loading={loading}
          />
          <Button
            text="Cancel"
            iconShown={false}
            style={{ width: "45%" }}
            onPress={() => {
              setEdit(false);
            }}
            loading={loading}
          />
        </View>
      </View>
    </View>
  );
}
