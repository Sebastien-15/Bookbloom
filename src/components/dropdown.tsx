import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import Button from "./button";
import { Bookshelf, Genre } from "../database/utils/types";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";

interface OptionItem {
  _id: string;
  value: string;
}

export default function Dropdown({
  multi = true,
  label,
  value,
  selectedList = [],
  dataList = [],
  selected = null,
  onSelect,
}: {
  multi?: boolean;
  label: string;
  value: string;
  selectedList?: (OptionItem | Genre | Bookshelf)[];
  selected?: any;
  dataList: OptionItem[] | Genre[] | Bookshelf[];
  onSelect: (
    selected: (OptionItem | Genre | Bookshelf)[],
    displayString: string,
  ) => void;
}) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredData = dataList.filter((item) =>
    item.value?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const toggleSelect = (item: OptionItem | Genre | Bookshelf) => {
    if (multi) {
      const isSelected = (selectedList || []).some(
        (selected) => selected._id === item._id,
      );

      let updatedList: (OptionItem | Genre | Bookshelf)[];

      if (isSelected) {
        updatedList = selectedList.filter(
          (selected) => selected._id !== item._id,
        );
      } else {
        updatedList = [...(selectedList || []), item];
      }

      const displayString = updatedList.map((i) => i.value).join(", ");
      onSelect(updatedList, displayString);
    } else {
      const isSelected = (selectedList || []).some(
        (selected) => selected._id === item._id,
      );

      // If it's already selected, clear the list. Otherwise, set it as the only item.
      const updatedList = isSelected ? [] : [item];

      const displayString = updatedList.map((i) => i.value).join(", ");
      onSelect(updatedList, displayString);
      console.log(selectedList);
    }
  };

  return (
    <View style={styles.container}>
      {/* The main input trigger box that looks like your text inputs */}
      <TouchableOpacity
        style={styles.inputBox}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <Text
          style={[styles.inputText, !value && styles.placeholderText]}
          numberOfLines={1}
        >
          {value || label}
        </Text>
        <Ionicons name="chevron-down" size={14} color={colors.text} />
      </TouchableOpacity>

      {/* Modal with Dark Backdrop */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <Text style={styles.modalTitle}>{label}</Text>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <Ionicons
                name="search"
                size={18}
                color={colors.text}
                style={{ marginRight: 8 }}
              />
              <TextInput
                style={styles.searchInput}
                placeholder="Search..."
                placeholderTextColor={colors.secondaryText}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            {/* List of Options */}
            <FlatList
              data={filteredData}
              keyExtractor={(item) => String(item._id)}
              extraData={multi ? selectedList : selected}
              contentContainerStyle={{ paddingVertical: 10 }}
              renderItem={({ item }) => {
                const isSelected = (selectedList || []).some(
                  (selected) => selected._id === item._id,
                );
                return (
                  <TouchableOpacity
                    style={styles.itemRow}
                    onPress={() => toggleSelect(item)}
                  >
                    {/* Custom Checkbox using real Ionicons */}
                    <View
                      style={[
                        styles.checkbox,
                        isSelected && styles.checkboxSelected,
                        !multi && { borderRadius: 20 },
                      ]}
                    >
                      {isSelected && (
                        <Ionicons name="checkmark" size={14} color="#FFFDFC" />
                      )}
                    </View>
                    <Text style={styles.itemText}>{item.value}</Text>
                  </TouchableOpacity>
                );
              }}
            />

            {/* Close Button */}
            <Button
              text="Close"
              iconShown={false}
              onPress={() => {
                setSearchQuery("");
                setModalVisible(false);
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: {
      width: "100%",
    },
    inputBox: {
      backgroundColor: colors.input,
      padding: 10,
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    inputText: {
      fontSize: 12,
      color: colors.text,
      flex: 1,
      marginRight: 10,
    },
    placeholderText: {
      color: colors.text,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.6)", // Darkens the screen nicely!
      justifyContent: "center",
      alignItems: "center",
      padding: 20,
    },
    modalContent: {
      backgroundColor: colors.background,
      width: "100%",
      maxHeight: "75%",
      borderRadius: 10,
      padding: 20,
      rowGap: 10,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
    },
    searchContainer: {
      backgroundColor: colors.input,
      padding: 10,
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
      fontSize: 12,
      flexDirection: "row",
      alignItems: "center",
    },
    searchInput: {
      fontSize: 14,
      color: colors.text,
      width: "70%",
    },
    itemRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      borderBottomWidth: 0.5,
      borderBottomColor: colors.border,
    },
    checkbox: {
      width: 20,
      height: 20,
      borderRadius: 2.5,
      borderWidth: 1,
      borderColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
      marginRight: 12,
    },
    checkboxSelected: {
      backgroundColor: colors.primary,
    },
    itemText: {
      fontSize: 16,
      color: colors.text,
    },
  });
