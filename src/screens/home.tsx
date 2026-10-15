import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, test } from "../themes";
import SearchBar from "../components/searchBar";
import Button from "../components/button";
import RecentlyAddedCard from "../components/recentlyAddedCard";
import RecommendationCard from "../components/recommendationCard";
import { Image } from "expo-image";
import { useBookUiController } from "../database/controllers/BookController/bookProvider";
import SortButton from "../components/sortingModal";
import FilterButton from "../components/filterModal";
import { Book } from "../database/utils/types";

export default function HomeScreen({ navigation }: any) {
  const { booksList, setCurrentBook } = useBookUiController();

  const handlePress = (item: Book) => {
    setCurrentBook(item);
    navigation.navigate("BookInfoPage");
  };

  return booksList.length ? (
    <View
      style={[
        test.styles.centerContainer,
        { justifyContent: "flex-start", paddingTop: 5 },
      ]}
    >
      <SearchBar placeholderText="Search for a book, author, or genre..." />
      <View style={styles.container__buttonContainer}>
        <SortButton />
        <FilterButton />
      </View>
      <FlatList
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        style={styles.flatlist}
        numColumns={3}
        columnWrapperStyle={{
          justifyContent: "flex-start",
          gap: "12.5%",
          paddingHorizontal: 10,
        }}
        data={booksList}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [
              styles.home_cardItemLayout,
              {
                opacity: pressed ? 0.8 : 1,
                transform: [{ scale: pressed ? 0.95 : 1 }],
              },
            ]}
            onPress={() => handlePress(item)}
          >
            {!item.image_path ? (
              <View style={styles.home__cardItemImage} />
            ) : (
              <Image
                source={{ uri: item.image_path }}
                style={styles.home__cardItemImage}
              />
            )}
            <View style={styles.home__cardItemDescriptionLayout}>
              <Text
                style={styles.home__cardItemDescriptionMainText}
                ellipsizeMode="tail"
                numberOfLines={1}
              >
                {item.title}
              </Text>
              <Text
                style={styles.home__cardItemDescriptionSubText}
                ellipsizeMode="tail"
                numberOfLines={1}
              >
                {item.author}
              </Text>
              <Text
                style={styles.home__cardItemDescriptionTimeText}
                ellipsizeMode="tail"
                numberOfLines={2}
              >
                Added {item.id} days ago
              </Text>
            </View>
          </Pressable>
        )}
        keyExtractor={(item) => String(item.id)}
      />
      <Button
        text="Add New Book"
        onPress={() => {
          navigation.navigate("AddBookOptions");
        }}
      />
      {/* <RecentlyAddedCard navigation={navigation} />
      <Button
        text="Add New Book"
        onPress={() => {
          navigation.navigate("AddBookOptions");
        }}
      />
      <RecommendationCard navigation={navigation} /> */}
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

  container__buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  },

  flatlist: {
    width: "100%",
    maxHeight: "75%",
  },

  flatlist__contentLayout: {},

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

  home_cardItemContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  home_cardItemLayout: {
    width: "25%",
    height: "auto",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },

  home__cardItemImage: {
    width: 100,
    height: 150,
    borderRadius: 7.5,
    backgroundColor: colors.primary,
  },

  home__cardItemDescriptionLayout: {
    flexDirection: "column",
    gap: 5,
    paddingTop: 5,
    width: "100%",
  },

  home__cardItemDescriptionMainText: {
    color: colors.text,
    fontWeight: 700,
    fontSize: 12,
    maxWidth: "100%",
  },

  home__cardItemDescriptionSubText: {
    color: colors.text,
    fontSize: 12,
    maxWidth: "100%",
  },

  home__cardItemDescriptionTimeText: {
    color: colors.text,
    fontSize: 10,
    maxWidth: "100%",
  },
});
