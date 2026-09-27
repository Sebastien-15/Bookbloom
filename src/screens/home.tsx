import { View, Text, StyleSheet } from "react-native";
import { colors, test } from "../themes";
import SearchBar from "../components/searchBar";
import Card from "../components/card";

export default function HomeScreen() {
  return (
    <View style={test.styles.centerContainer}>
      <SearchBar />
      <Card>
        <View style={styles.home__cardHeaderContainer}>
          <Text style={styles.home_cardHeaderMainText}>Recently Added</Text>
          <Text style={styles.home_cardHeaderSubText}>See all</Text>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  home__cardHeaderContainer: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
  },

  home_cardHeaderMainText: {
    color: colors.text,
    fontWeight: 700,
    fontSize: 14,
  },

  home_cardHeaderSubText: {
    color: colors.primary,
    fontWeight: 700,
    fontSize: 12,
  },
});
