import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { test } from "../themes";
import SearchBar from "../components/searchBar";
import Button from "../components/button";
import { Image } from "expo-image";
import { useBookUiController } from "../database/controllers/BookController/bookProvider";
import SortButton from "../components/sortingModal";
import FilterButton from "../components/filterModal";
import { Book } from "../database/utils/types";
import { useGenreUiContext } from "../database/controllers/GenreController/genreProvider";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";

export default function HomeScreen({ navigation }: any) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  const {
    booksList,
    bookCount,
    sortBy,
    setSortBy,
    order,
    setOrder,
    filters,
    setFilters,
    setCurrentBook,
  } = useBookUiController();
  const { genres } = useGenreUiContext();
  const handleSearch = (text: string) => {
    setFilters((prev) => ({
      ...prev,
      search: text,
    }));
  };

  const handlePress = (item: Book) => {
    setCurrentBook(item);
    navigation.navigate("BookInfoPage");
  };

  const stringToDate = (date: string = "") => {
    let new_date = new Date(date);
    let today = new Date();
    return Math.ceil(
      (today.getTime() - new_date.getTime()) / (1000 * 60 * 60 * 24),
    );
  };

  return bookCount ? (
    <View
      style={[
        test.styles.centerContainer,
        {
          justifyContent: "flex-start",
          paddingTop: 5,
          backgroundColor: colors.background,
        },
      ]}
    >
      <SearchBar
        placeholderText="Search for a book, author, or genre..."
        onChangeText={handleSearch}
        value={filters.search}
      />
      <View style={styles.container__buttonContainer}>
        <SortButton />
        <FilterButton availableGenres={genres} />
      </View>
      {booksList.length ? (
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
                  Added {stringToDate(item.registration_date)} days ago
                </Text>
              </View>
            </Pressable>
          )}
          keyExtractor={(item) => String(item.id)}
        />
      ) : (
        <View
          style={[
            styles.flatlist,
            { height: "75%", justifyContent: "center", alignItems: "center" },
          ]}
        >
          <Image
            source={require("../../assets/empty_search.svg")}
            style={styles.image}
            contentFit="contain"
          />
          <View style={styles.container__layout}>
            <Text style={styles.container__primaryText}>
              No result for your search query
            </Text>
            <Text style={styles.container__secondaryText}>
              Looks like there are no book that match your current filters.
            </Text>
          </View>
        </View>
      )}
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
