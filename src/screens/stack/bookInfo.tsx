import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors, test } from "../../themes";
import Ionicons from "@react-native-vector-icons/ionicons";
import Button from "../../components/button";
import { useBookUiController } from "../../database/controllers/BookController/bookProvider";
import { useGlobalModal } from "../../components/confirmationModal";
import { Book, Genre } from "../../database/utils/types";
import MarqueeText from "../../components/marqueeText";

export default function BookInfoPage({ navigation }: any) {
  const { currentBook, deleteBook, setCurrentBook } = useBookUiController();
  const { showConfirm } = useGlobalModal();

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
          ),
        );
        navigation.navigate("MainTabs", {
          screen: "Home",
        });
      });
    }
  };

  const handleEdit = () => {
    if (currentBook?.id) {
      navigation.navigate("AddBookManual", {
        edit: true,
      });
    }
  };
  const genreCheck = () => {
    return typeof currentBook?.genres == typeof "";
  };
  return (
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
              <Image
                source={{ uri: currentBook.image_path }}
                style={styles.bookInfoContainer__image}
              />
            )}
            <View style={styles.bookInfoContainer__InfoLayout}>
              <MarqueeText style={styles.bookInfoContainer__MainText}>
                {currentBook?.title}
              </MarqueeText>
              <View style={styles.bookInfoContainer__authorInfoContainerLayout}>
                <Ionicons name="person" color={colors.primary} size={18} />
                <Text style={styles.authorInfoContainer__text}>
                  {currentBook?.author}
                </Text>
              </View>
              <View style={styles.bookInfoContainer__tagContainersLayout}>
                {genreCheck() &&
                  JSON.parse(String(currentBook?.genres)).map(
                    (genre: Genre) => {
                      return (
                        <Pressable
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
                    },
                  )}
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
                <Text style={styles.ratingContainer__ratingText}>
                  {currentBook?.public_rating}
                </Text>
              </View>

              <View style={styles.ratingContainer__layout}>
                <View style={styles.ratingContainer__headerLayout}>
                  <Ionicons name="person" size={18} color={colors.primary} />
                  <Text style={styles.ratingContainer__headerText}>
                    Your Rating
                  </Text>
                </View>
                <Text style={styles.ratingContainer__ratingText}>
                  {currentBook?.personal_rating}
                </Text>
              </View>
            </View>

            <Pressable
              style={({ pressed }) => [
                [styles.bookshelfContainer__layout],
                {
                  opacity: pressed ? 0.8 : 1,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                },
              ]}
            >
              <Ionicons name="library" size={25} color={colors.primary} />
              <View style={styles.bookshelfContainer__textContainerLayout}>
                <Text style={styles.bookshelfContainer__headerText}>
                  Bookshelf
                </Text>
                <Text style={styles.bookshelfContainer__subText}>
                  Personal Development
                </Text>
              </View>
              <Ionicons name="arrow-forward" />
            </Pressable>
          </View>

          <View style={styles.synopsisContainer__layout}>
            <View style={styles.synopsisContainer__headerLayout}>
              <Ionicons name="book" size={25} color={colors.primary} />
              <Text style={styles.synopsisContainer__headerText}>Synopsis</Text>
            </View>
            <View style={styles.synopsisContainer__contentLayout}>
              <Text>{currentBook?.synopsis}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
      <View style={styles.button__container}>
        <Button
          text="Edit"
          style={{ width: "47.5%" }}
          icon={<Ionicons name="pencil" color={colors.input} size={20} />}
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
    </View>
  );
}

const styles = StyleSheet.create({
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
    fontSize: 20,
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

  button__container: {
    flexDirection: "row",
    columnGap: "5%",
    width: "100%",
  },
});
