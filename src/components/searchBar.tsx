import { StyleSheet, TextInput, View } from "react-native";
import { colors } from "../themes";
import Ionicons from "@react-native-vector-icons/ionicons";

export default function SearchBar({
  placeholderText,
}: {
  placeholderText: string;
}) {
  return (
    <View style={styles.searchBar}>
      <Ionicons name="search-outline" size={24} color={colors.text} />
      <TextInput
        style={styles.searchBar__input}
        placeholder={placeholderText}
      />
    </View>
  );
}

const styles = StyleSheet.create({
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
  },
});
