import { StyleSheet, Text, View } from "react-native";
import { colors, test } from "../themes";
import SearchBar from "../components/searchBar";
import Button from "../components/button";
import RecentlyAddedCard from "../components/recentlyAddedCard";
import RecommendationCard from "../components/recommendationCard";
import { Image } from "expo-image";
import { useBookUiController } from "../database/controllers/BookController/bookProvider";

export default function HomeScreen({ navigation }: any) {
  const { booksList } = useBookUiController();

  return booksList.length ? (
    <View
      style={[
        test.styles.centerContainer,
        { justifyContent: "flex-start", paddingTop: 5 },
      ]}
    >
      <SearchBar placeholderText="Search for a book, author, or genre..." />
      <RecentlyAddedCard navigation={navigation} />
      <Button
        text="Add New Book"
        onPress={() => {
          navigation.navigate("AddBookOptions");
        }}
      />
      <RecommendationCard navigation={navigation} />
    </View>
  ) : (
    <View style={[test.styles.centerContainer]}>
      <Image
        source={require("../../assets/empty_home.svg")}
        style={styles.image}
        contentFit="contain"
      />
      <View style={styles.container__layout}>
        <Text style={styles.container__primaryText}>Your library is empty</Text>
        <Text style={styles.container__secondaryText}>
          Add your first book and start building your personal library. Discover
          new worlds, one book at a time.
        </Text>
      </View>
      <Button
        text="Add Book"
        onPress={() => {
          navigation.navigate("AddBookOptions");
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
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
  },

  container__secondaryText: {
    color: colors.secondaryText,
    fontSize: 13,
    textAlign: "center",
  },
});
