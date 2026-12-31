import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { test } from "../../themes";
import Ionicons from "@react-native-vector-icons/ionicons";
import Button from "../../components/button";
import * as Haptics from "expo-haptics";
import { useBookUiController } from "../../database/controllers/BookController/bookProvider";
import { useGlobalModal } from "../../components/confirmationModal";
import { Book, Genre } from "../../database/utils/types";
import MarqueeText from "../../components/marqueeText";
import { useCallback, useEffect, useState } from "react";
import ReadingHistoryModal from "../../components/readingHistoryModal";
import { ColorPalette } from "../../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../../database/controllers/ThemeController/themeProvider";
import { stringToDate } from "../../../utils/stringToDate";
import { useBookshelfUiContext } from "../../database/controllers/BookshelfController/bookshelfProvider";
import { useFocusEffect } from "@react-navigation/native";
import BookImageModal from "../../components/bookImageModal";
import { Image } from "expo-image";
import RatingStars from "../../components/ratingStars";
import PatternScreen from "../../components/patternScreen";

export default function BookInfoPage({ navigation }: any) {
  const { colors } = useThemeProvider();
  const { dictBookshelves, setCurrentBookshelf } = useBookshelfUiContext();
  const styles = createStyles(colors);
  const {
    currentBook,
    deleteBook,
    setCurrentBook,
    setFilters,
    fetchRecommendedBooks,
    fetchBookById,
  } = useBookUiController();
  const { showConfirm } = useGlobalModal();
  const [recommendedBooks, setRecommendedBooks] = useState<Book[]>([]);

  const handleDelete = () => {
    if (currentBook?.id) {
      deleteBook(currentBook?.id).then((res) => {
        setCurrentBook(
          new Book(
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
          ),
        );
        navigation.navigate("MainTabs", {
          screen: "Home",
        });
      });
    }
  };

  const [visible, setVisible] = useState<boolean>(false);
  const [bigImage, setBigImage] = useState<boolean>(false);

  const handleEdit = () => {
    if (currentBook?.id) {
      navigation.navigate("AddBookManual", {
        edit: true,
      });
    }
  };

  const handlePress = (item: Book) => {
    setCurrentBook(item);
    navigation.navigate("BookInfoPage");
  };

  const genreCheck = () => {
    const res = currentBook.genres.length > 0;
    return res;
  };

  const genrePress = (genre_id: number) => {
    setFilters((previous) => ({
      ...previous,
      genreIds: [genre_id],
    }));
    navigation.navigate("MainTabs", {
      screen: "Home",
    });
  };

  const handleBookshelfPress = () => {
    if (currentBook.bookshelfId && dictBookshelves[currentBook.bookshelfId]) {
      setCurrentBookshelf(dictBookshelves[currentBook.bookshelfId]);
      navigation.navigate("Bookshelf");
    }
  };

  const handleNotesPress = () => {
    navigation.navigate("BookNotes");
  };

  useEffect(() => {
    currentBook.id &&
      fetchRecommendedBooks(currentBook.id).then((res) => {
        setRecommendedBooks(res);
      });
  }, [currentBook]);

  useFocusEffect(
    useCallback(() => {
      currentBook.id &&
        fetchBookById(currentBook.id).then((res) => {
          res && setCurrentBook(res);
        });
    }, []),
  );
  return (
    <PatternScreen style={{ width: "100%", height: "100%" }}>
      <View
        style={[test.styles.centerContainer, { justifyContent: "flex-start" }]}
      >
        <ScrollView
          style={{ width: "100%", maxHeight: "85%" }}
          contentContainerStyle={{
            paddingBottom: "10%",
          }}
        >
          <View style={styles.contentContainer__layout}>
            <View style={styles.bookInfoContainer__layout}>
              {!currentBook?.image_path ? (
                <View style={styles.bookInfoContainer__image} />
              ) : (
                <Pressable
                  onLongPress={async () => {
                    await Haptics.impactAsync(
                      Haptics.ImpactFeedbackStyle.Light,
                    );
                    setBigImage(true);
                  }}
                >
                  <Image
                    source={{ uri: currentBook.image_path }}
                    style={styles.bookInfoContainer__image}
                  />
                </Pressable>
              )}
              <View style={styles.bookInfoContainer__InfoLayout}>
                <MarqueeText style={styles.bookInfoContainer__MainText}>
                  {currentBook?.title}
                </MarqueeText>
                <View
                  style={styles.bookInfoContainer__authorInfoContainerLayout}
                >
                  <Ionicons name="person" color={colors.primary} size={18} />
                  <MarqueeText style={styles.authorInfoContainer__text}>
                    {currentBook?.author}
                  </MarqueeText>
                </View>

                <Text style={styles.authorInfoContainer__text}>
                  {currentBook?.pageCount} pages |{" "}
                  {currentBook?.publicationYear}
                </Text>
                <View style={styles.bookInfoContainer__tagContainersLayout}>
                  {genreCheck() &&
                    currentBook?.genres.map((genre: Genre) => {
                      if (genre) {
                        return (
                          <Pressable
                            onPress={() => genrePress(genre._id)}
                            key={genre._id}
                            style={({ pressed }) => [
                              [styles.bookInfoContainer__tagContainerLayout],
                              {
                                opacity: pressed ? 0.8 : 1,
                                transform: [{ scale: pressed ? 0.95 : 1 }],
                              },
                            ]}
                          >
                            <Text style={styles.tagContainer__text}>
                              {genre.value}
                            </Text>
                          </Pressable>
                        );
                      } else {
                        return null;
                      }
                    })}
                </View>
              </View>
            </View>

            <View style={{ width: "100%", rowGap: 10 }}>
              <View style={styles.ratingsContainer__layout}>
                <View style={styles.ratingContainer__layout}>
                  <View style={styles.ratingContainer__headerLayout}>
                    <Ionicons name="star" size={18} color={colors.primary} />
                    <Text style={styles.ratingContainer__headerText}>
                      Public Rating
                    </Text>
                  </View>
                  <View
                    style={{
                      width: "100%",
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    <RatingStars rating={Number(currentBook?.public_rating)} />
                    <Text style={styles.ratingContainer__ratingText}>
                      {Number(currentBook?.public_rating).toFixed(1)}
                    </Text>
                  </View>
                </View>

                <View style={styles.ratingContainer__layout}>
                  <View style={styles.ratingContainer__headerLayout}>
                    <Ionicons name="person" size={18} color={colors.primary} />
                    <Text style={styles.ratingContainer__headerText}>
                      Your Rating
                    </Text>
                  </View>
                  <View
                    style={{
                      width: "100%",
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    <RatingStars
                      rating={Number(currentBook?.personal_rating)}
                    />
                    <Text style={styles.ratingContainer__ratingText}>
                      {Number(currentBook?.personal_rating).toFixed(1)}
                    </Text>
                  </View>
                </View>
              </View>

              <Pressable
                onPress={handleBookshelfPress}
                style={({ pressed }) => [
                  [styles.bookshelfContainer__layout],
                  currentBook.bookshelfId
                    ? {
                        opacity: pressed ? 0.8 : 1,
                        transform: [{ scale: pressed ? 0.95 : 1 }],
                      }
                    : null,
                ]}
              >
                <Ionicons name="library" size={25} color={colors.primary} />
                <View style={styles.bookshelfContainer__textContainerLayout}>
                  <Text style={styles.bookshelfContainer__headerText}>
                    Bookshelf
                  </Text>
                  <Text style={styles.bookshelfContainer__subText}>
                    {currentBook.bookshelfId
                      ? dictBookshelves[currentBook.bookshelfId]
                        ? dictBookshelves[currentBook.bookshelfId].value
                        : "No Name"
                      : "Not in any bookshelves"}
                  </Text>
                </View>
                {currentBook.bookshelfId && (
                  <Ionicons name="arrow-forward" color={colors.text} />
                )}
              </Pressable>
              <View
                style={{
                  width: "100%",
                  justifyContent: "space-between",
                  flexDirection: "row",
                }}
              >
                <Pressable
                  style={({ pressed }) => [
                    [styles.bookshelfContainer__layout, { width: "47.5%" }],
                    {
                      opacity: pressed ? 0.8 : 1,
                      transform: [{ scale: pressed ? 0.95 : 1 }],
                    },
                  ]}
                  onPress={() => setVisible(true)}
                >
                  <Ionicons name="calendar" size={25} color={colors.primary} />
                  <View
                    style={[
                      styles.bookshelfContainer__textContainerLayout,
                      { width: "60%" },
                    ]}
                  >
                    <Text style={styles.bookshelfContainer__headerText}>
                      Reading History
                    </Text>
                    <Text style={styles.bookshelfContainer__subText}>
                      {currentBook.readingEntries.length
                        ? currentBook.readingEntries[
                            currentBook.readingEntries.length - 1
                          ].status
                        : "Not read"}
                    </Text>
                  </View>
                  <Ionicons name="arrow-forward" color={colors.text} />
                </Pressable>
                <Pressable
                  style={({ pressed }) => [
                    [styles.bookshelfContainer__layout, { width: "47.5%" }],
                    {
                      opacity: pressed ? 0.8 : 1,
                      transform: [{ scale: pressed ? 0.95 : 1 }],
                    },
                  ]}
                  onPress={handleNotesPress}
                >
                  <Ionicons name="journal" size={25} color={colors.primary} />
                  <View
                    style={[
                      styles.bookshelfContainer__textContainerLayout,
                      { width: "60%" },
                    ]}
                  >
                    <Text style={styles.bookshelfContainer__headerText}>
                      Notes
                    </Text>
                  </View>
                  <Ionicons name="arrow-forward" color={colors.text} />
                </Pressable>
              </View>
            </View>

            <View style={styles.synopsisContainer__layout}>
              <View style={styles.synopsisContainer__headerLayout}>
                <Ionicons name="book" size={25} color={colors.primary} />
                <Text style={styles.synopsisContainer__headerText}>
                  Synopsis
                </Text>
              </View>
              <View style={styles.synopsisContainer__contentLayout}>
                <Text style={styles.synopsisContainer__text}>
                  {currentBook?.synopsis}
                </Text>
              </View>
            </View>

            <View style={styles.synopsisContainer__layout}>
              <View style={styles.synopsisContainer__headerLayout}>
                <Ionicons name="sparkles" size={25} color={colors.primary} />
                <Text style={styles.synopsisContainer__headerText}>
                  Similar In Your Library
                </Text>
              </View>
              <View style={styles.flatlist}>
                {recommendedBooks.length ? (
                  recommendedBooks.map((item, index) => (
                    <Pressable
                      onPress={() => {
                        handlePress(item);
                      }}
                      key={index}
                      style={({ pressed }) => [
                        styles.home_cardItemLayout,
                        {
                          opacity: pressed ? 0.8 : 1,
                          transform: [{ scale: pressed ? 0.95 : 1 }],
                        },
                      ]}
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
                      </View>
                    </Pressable>
                  ))
                ) : (
                  <Text
                    style={[
                      styles.synopsisContainer__text,
                      { textAlign: "center" },
                    ]}
                  >
                    Could not find any other similar books in your collection.
                  </Text>
                )}
              </View>
            </View>
          </View>
        </ScrollView>
        <View style={styles.button__container}>
          <Button
            text="Edit"
            style={{ width: "47.5%" }}
            icon={<Ionicons name="pencil" color={colors.white} size={20} />}
            onPress={handleEdit}
          />
          <Button
            text="Delete"
            style={{
              width: "47.5%",
              backgroundColor: colors.card_2,
              borderWidth: 0.5,
              borderColor: colors.border,
            }}
            onPress={() =>
              showConfirm({
                title: "Delete Book?",
                message:
                  "Are you sure you want to delete this book? This action cannot be undone.",
                onConfirm: handleDelete,
              })
            }
            textColor={colors.primary}
            icon={<Ionicons name="trash" color={colors.primary} size={20} />}
          />
        </View>
        <ReadingHistoryModal visible={visible} setVisible={setVisible} />
        {currentBook.image_path && (
          <BookImageModal
            visible={bigImage}
            onClose={() => setBigImage(false)}
            image={currentBook.image_path}
          />
        )}
      </View>
    </PatternScreen>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    contentContainer__layout: {
      width: "100%",
      height: "85%",
      alignItems: "center",
      rowGap: 40,
    },

    bookInfoContainer__layout: {
      flexDirection: "row",
      columnGap: 20,
      width: "100%",
    },

    bookInfoContainer__image: {
      width: 100,
      height: 160,
      borderRadius: 5,
      backgroundColor: colors.primary,
    },

    bookInfoContainer__InfoLayout: {
      flexDirection: "column",
      rowGap: 10,
    },

    bookInfoContainer__MainText: {
      color: colors.text,
      fontWeight: 700,
      fontSize: 26,
    },

    bookInfoContainer__authorInfoContainerLayout: {
      flexDirection: "row",
      columnGap: 5,
      alignItems: "center",
    },

    authorInfoContainer__text: {
      color: colors.text,
      fontSize: 14,
    },

    bookInfoContainer__tagContainersLayout: {
      flexDirection: "row",
      flexWrap: "wrap",
      width: "80%",
      columnGap: 5,
      rowGap: 5,
    },

    item: {
      width: "25%",
    },

    bookInfoContainer__tagContainerLayout: {
      width: "auto",
      flexDirection: "row",
      backgroundColor: colors.card_2,
      borderRadius: 10,
      justifyContent: "center",
      alignItems: "center",
      padding: 5,
      columnGap: 5,
    },

    tagContainer__text: {
      color: colors.secondaryText,
      fontSize: 12,
    },

    ratingsContainer__layout: {
      flexDirection: "row",
      width: "100%",
      columnGap: "5%",
    },

    ratingContainer__layout: {
      backgroundColor: colors.card_2,
      width: "47.5%",
      rowGap: 10,
      borderRadius: 10,
      // alignItems: "center",
      padding: 10,
    },

    ratingContainer__headerLayout: {
      flexDirection: "row",
      columnGap: 10,
      alignItems: "center",
    },

    ratingContainer__headerText: {
      color: colors.text,
      fontWeight: 500,
      fontSize: 14,
    },

    ratingContainer__ratingText: {
      color: colors.text,
      fontWeight: 500,
      fontSize: 16,
    },

    bookshelfContainer__layout: {
      backgroundColor: colors.card_2,
      alignItems: "center",
      borderRadius: 10,
      width: "100%",
      flexDirection: "row",
      padding: 10,
      columnGap: 10,
    },

    bookshelfContainer__textContainerLayout: {
      width: "80%",
    },

    bookshelfContainer__headerText: {
      color: colors.text,
      fontWeight: 500,
      fontSize: 14,
    },

    bookshelfContainer__subText: {
      color: "grey",
      fontSize: 12,
    },

    synopsisContainer__layout: {
      flexDirection: "column",
      rowGap: 10,
      width: "100%",
    },

    synopsisContainer__headerLayout: {
      flexDirection: "row",
      columnGap: 10,
    },

    synopsisContainer__headerText: {
      color: colors.text,
      fontWeight: 500,
      fontSize: 14,
    },

    synopsisContainer__contentLayout: {
      backgroundColor: colors.card_2,
      borderRadius: 10,
      padding: 10,
    },

    synopsisContainer__text: {
      color: colors.text,
    },

    button__container: {
      flexDirection: "row",
      columnGap: "5%",
      width: "100%",
    },

    flatlist: {
      width: "100%",
      flexDirection: "row",
      columnGap: "12.5%",
      paddingHorizontal: 10,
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
