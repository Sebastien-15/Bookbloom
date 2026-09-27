import { StyleSheet, TextInput, View } from "react-native";
import { colors } from "../themes";
import Ionicons from "@react-native-vector-icons/ionicons";

export default function SearchBar() {
  return (
    <View style={styles.searchBar}>
      <Ionicons name="search-outline" size={24} color={colors.text} />
      <TextInput
        style={styles.searchBar__input}
        placeholder="Search for a book, author, or genre..."
      />
    </View>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    borderWidth: 1,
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
