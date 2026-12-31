import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { test } from "../themes";
import SearchBar from "../components/searchBar";
import Button from "../components/button";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { useBookUiController } from "../database/controllers/BookController/bookProvider";
import SortButton from "../components/sortingModal";
import FilterButton from "../components/filterModal";
import { Book, Bookshelf } from "../database/utils/types";
import { useGenreUiContext } from "../database/controllers/GenreController/genreProvider";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import { useState } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useBookshelfUiContext } from "../database/controllers/BookshelfController/bookshelfProvider";
import { useGlobalModal } from "../components/confirmationModal";
import SimpleModal from "../components/simpleModal";
import { useRoute } from "@react-navigation/native";
import { stringToDate } from "../../utils/stringToDate";
import PatternScreen from "../components/patternScreen";

export default function HomeScreen({ navigation }: any) {
  const route = useRoute();
  const { multiSelect }: any = route.params ?? { multiSelect: false };
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  const [loading, setLoading] = useState<boolean>(false);
  const { showConfirm } = useGlobalModal();
  const {
    booksList,
    bookCount,
    filters,
    setFilters,
    setCurrentBook,
    deleteMultipleBooks,
  } = useBookUiController();
  const { addMultipleBooksToBookshelf, bookshelves, currentBookshelf } =
    useBookshelfUiContext();
  const { genres } = useGenreUiContext();
  const [select, setSelect] = useState<boolean>(multiSelect);
  const [selectedBooks, setSelectedBooks] = useState<number[]>([]);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [bookshelf, setBookshelf] = useState<Bookshelf | undefined>(
    multiSelect ? currentBookshelf : undefined,
  );
  const handleSearch = (text: string) => {
    setFilters((prev) => ({
      ...prev,
      search: text,
    }));
  };
  const handleBookSelection = (bookId: number | undefined) => {
    if (bookId)
      setSelectedBooks((prev) =>
        prev.includes(bookId)
          ? prev.filter((id) => id !== bookId)
          : [...prev, bookId],
      );
  };

  const handlePress = (item: Book) => {
    setCurrentBook(item);
    navigation.navigate("BookInfoPage");
  };

  const handleMultiDelete = () => {
    showConfirm({
      onConfirm: () => {
        setLoading(true);
        deleteMultipleBooks(selectedBooks).then((res) => {
          setLoading(false);
          setSelect(false);
          setSelectedBooks([]);
        });
      },
      title: `Delete ${selectedBooks.length} ${selectedBooks.length > 1 ? "Books" : "Book"}?`,
      message: `Are you sure you want to delete ${selectedBooks.length > 1 ? "those books" : "this book"}?`,
      confirmText: "Delete",
      loading: loading,
    });
  };

  const handleMultiAddToBookshelf = () => {
    showConfirm({
      onConfirm: () => {
        setLoading(true);
        bookshelf?._id &&
          addMultipleBooksToBookshelf(selectedBooks, bookshelf?._id).then(
            (res) => {
              setLoading(false);
              setSelect(false);
              setSelectedBooks([]);
              setModalVisible(false);
              setBookshelf(undefined);
            },
          );
      },
      title: `Add ${selectedBooks.length} ${selectedBooks.length > 1 ? "Books" : "Book"} to ${bookshelf?.value}?`,
      message: `Are you sure you want to add ${selectedBooks.length > 1 ? "those books" : "this book"} to that bookshelf? If any book were in other bookshelves they will be removed from those bookshelves!`,
      confirmText: "Confirm",
      loading: loading,
    });
  };

  return bookCount ? (
    <PatternScreen style={{ width: "100%", height: "100%" }}>
      <View
        style={[
          test.styles.centerContainer,
          {
            justifyContent: "flex-start",
            paddingTop: 5,
          },
        ]}
      >
        <SearchBar
          placeholderText="Search for a book, author, or genre..."
          onChangeText={handleSearch}
          value={filters.search}
        />
        {!select ? (
          <View style={styles.container__buttonContainer}>
            <SortButton />
            <FilterButton availableGenres={genres} />
          </View>
        ) : (
          <View style={styles.container__buttonContainer}>
            <Pressable
              onPress={() => {
                if (selectedBooks.length === booksList.length) {
                  setSelectedBooks([]);
                } else {
                  setSelectedBooks(
                    booksList
                      .map((book) => book.id)
                      .filter((id): id is number => id != null),
                  );
                }
              }}
              style={({ pressed }) => [
                [
                  styles.option,
                  selectedBooks.length === booksList.length &&
                    styles.selectedOption,
                ],
                {
                  opacity: pressed ? 0.8 : 1,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                },
              ]}
            >
              <View
                style={[
                  styles.radio,
                  selectedBooks.length === booksList.length &&
                    styles.radioActive,
                ]}
              >
                {selectedBooks.length === booksList.length && (
                  <View style={styles.dot} />
                )}
              </View>
              <Text style={styles.optionText}>Select All</Text>
            </Pressable>
            <Button
              textColor={colors.text}
              iconShown={false}
              text="Cancel"
              style={{
                width: "40%",
                backgroundColor: colors.card_2,
                borderWidth: 0.5,
                borderColor: colors.border,
              }}
              onPress={() => {
                setSelectedBooks([]);
                setSelect(false);
              }}
            />
            <Button
              text="Delete"
              style={{ maxWidth: "25%" }}
              icon={<Ionicons name="trash" color={colors.white} size={20} />}
              onPress={handleMultiDelete}
              disable={selectedBooks.length < 1}
            />
          </View>
        )}
        <SimpleModal
          title="Select a Bookshelf"
          visible={modalVisible}
          setVisible={setModalVisible}
        >
          <View style={{ width: "100%", height: "70%" }}>
            <FlatList
              style={{ maxHeight: "100%" }}
              contentContainerStyle={{ rowGap: 20 }}
              data={bookshelves}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    if (!bookshelf || bookshelf._id != item._id) {
                      setBookshelf(item);
                    } else {
                      setBookshelf(undefined);
                    }
                  }}
                  style={({ pressed }) => [
                    {
                      width: "100%",
                      flexDirection: "row",
                      columnGap: 10,
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: 15,
                      borderRadius: 10,
                    },
                    {
                      opacity: pressed ? 0.8 : 1,
                      transform: [{ scale: pressed ? 0.95 : 1 }],
                    },
                    bookshelf && item._id
                      ? bookshelf._id == item._id && {
                          backgroundColor: colors.card_2,
                        }
                      : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.home__cardItemDescriptionMainText,
                      { fontSize: 15 },
                    ]}
                  >
                    {item.value}
                  </Text>
                  <View
                    style={[
                      styles.radio,
                      bookshelf && item._id
                        ? bookshelf._id == item._id && styles.radioActive
                        : null,
                    ]}
                  >
                    {bookshelf && item._id
                      ? bookshelf._id == item._id && <View style={styles.dot} />
                      : null}
                  </View>
                </Pressable>
              )}
            />
          </View>
          <Button
            text={
              bookshelf ? `Add To ${bookshelf.value}` : "No bookshelf selected"
            }
            onPress={bookshelf && handleMultiAddToBookshelf}
            iconShown={!!bookshelf}
            disable={!bookshelf}
          />
        </SimpleModal>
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
                onLongPress={async () => {
                  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelect(true);
                  handleBookSelection(item.id);
                }}
                onPress={() => {
                  if (select) {
                    handleBookSelection(item.id);
                  } else {
                    handlePress(item);
                  }
                }}
                style={({ pressed }) => [
                  styles.home_cardItemLayout,
                  {
                    opacity: pressed ? 0.8 : 1,
                    transform: [{ scale: pressed ? 0.95 : 1 }],
                  },
                ]}
              >
                {select && (
                  <View
                    style={[
                      styles.radio,
                      item.id
                        ? selectedBooks.includes(item.id) && styles.radioActive
                        : null,
                      { marginBottom: "10%" },
                    ]}
                  >
                    {item.id
                      ? selectedBooks.includes(item.id) && (
                          <View style={styles.dot} />
                        )
                      : null}
                  </View>
                )}
                {!item.image_path ? (
                  <View style={styles.home__cardItemImage} />
                ) : (
                  <Image
                    source={{ uri: item.image_path }}
                    style={styles.home__cardItemImage}
                    contentFit="cover"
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
                    Added{" "}
                    {stringToDate(item.registration_date) == 0
                      ? "today"
                      : stringToDate(item.registration_date) == 1
                        ? "yesterday"
                        : `${stringToDate(item.registration_date)} days ago`}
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
          text={select ? "Add To Bookshelf" : "Add New Book"}
          onPress={() => {
            select
              ? setModalVisible(true)
              : navigation.navigate("AddBookOptions");
          }}
          disable={select ? selectedBooks.length < 1 : false}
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
    </PatternScreen>
  ) : (
    <PatternScreen style={{ width: "100%", height: "100%" }}>
      <View style={[test.styles.centerContainer]}>
        <Image
          source={require("../../assets/empty_home.svg")}
          style={styles.image}
          contentFit="contain"
        />
        <View style={styles.container__layout}>
          <Text style={styles.container__primaryText}>
            Your library is empty
          </Text>
          <Text style={styles.container__secondaryText}>
            Add your first book and start building your personal library.
            Discover new worlds, one book at a time.
          </Text>
        </View>
        <Button
          text="Add Book"
          onPress={() => {
            navigation.navigate("AddBookOptions");
          }}
        />
      </View>
    </PatternScreen>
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

    option: {
      padding: 10,
      borderRadius: 10,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      columnGap: 10,
    },
    selectedOption: {
      backgroundColor: colors.card_2,
    },
    optionText: {
      color: colors.text,
      fontWeight: 500,
      fontSize: 12,
    },
    radio: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    radioActive: {
      borderColor: colors.primary,
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.primary,
    },
  });
