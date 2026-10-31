import { StyleSheet, TextInput, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";

export default function SearchBar({
  placeholderText,
  onChangeText = (text: string) => {},
  value = "",
}: {
  placeholderText: string;
  onChangeText?: (text: string) => void;
  value?: string;
}) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  return (
    <View style={styles.searchBar}>
      <Ionicons name="search-outline" size={24} color={colors.text} />
      <TextInput
        style={styles.searchBar__input}
        placeholder={placeholderText}
        onChangeText={(text) => onChangeText(text)}
        value={value}
        placeholderTextColor={colors.text}
      />
    </View>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    searchBar: {
      borderWidth: 0.5,
      borderColor: colors.border,
      borderRadius: 10,
      backgroundColor: colors.input,
      width: "100%",
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
    },

    searchBar__input: {
      width: "90%",
      color: colors.text,
    },
  });
