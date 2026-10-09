import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, test } from "../../themes";
import Ionicons from "@react-native-vector-icons/ionicons";
import Button from "../../components/button";
import { useBookUiController } from "../../database/controllers/BookController/bookProvider";
import { useGlobalModal } from "../../components/confirmationModal";
import { Genre } from "../../database/utils/types";

export default function BookInfoPage({ navigation }: any) {
  const { currentBook, deleteBook } = useBookUiController();
  const { showConfirm } = useGlobalModal();

  const handleDelete = () => {
    if (currentBook?.id) {
      deleteBook(currentBook?.id).then((res) => {
        // if (res.result){

        // }
        navigation.navigate("MainTabs", {
          screen: "Home",
        });
      });
    }
  };
  return (
    <View
      style={[test.styles.centerContainer, { justifyContent: "flex-start" }]}
    >
      <View style={styles.contentContainer__layout}>
        <View style={styles.bookInfoContainer__layout}>
          <View style={styles.bookInfoContainer__image} />
          <View style={styles.bookInfoContainer__InfoLayout}>
            <Text style={styles.bookInfoContainer__MainText}>
              {currentBook?.title}
            </Text>
            <View style={styles.bookInfoContainer__authorInfoContainerLayout}>
              <Ionicons name="person" color={colors.primary} size={18} />
              <Text style={styles.authorInfoContainer__text}>
                {currentBook?.author}
              </Text>
            </View>
            <View style={styles.bookInfoContainer__tagContainersLayout}>
              {JSON.parse(currentBook?.genres).map((genre) => {
                return (
                  <Pressable
                    style={({ pressed }) => [
                      [styles.bookInfoContainer__tagContainerLayout],
                      {
                        opacity: pressed ? 0.8 : 1,
                        transform: [{ scale: pressed ? 0.95 : 1 }],
                      },
                    ]}
                  >
                    <Text style={styles.tagContainer__text}>{genre.value}</Text>
                  </Pressable>
                );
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
              <Text style={styles.ratingContainer__ratingText}>4.5</Text>
            </View>

            <View style={styles.ratingContainer__layout}>
              <View style={styles.ratingContainer__headerLayout}>
                <Ionicons name="person" size={18} color={colors.primary} />
                <Text style={styles.ratingContainer__headerText}>
                  Your Rating
                </Text>
              </View>
              <Text style={styles.ratingContainer__ratingText}>4.5</Text>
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
          <ScrollView
            contentContainerStyle={styles.synopsisContainer__contentLayout}
            style={{ height: 200 }}
          >
            <Text>
              Darrow is a Red, a member of the lowest caste in the color-coded
              society of the future. Like his fellow Reds, he works all day,
              believing that he and his people are making the surface of Mars
              livable for future generations. Yet he toils willingly, trusting
              that his blood and sweat will one day result in a better world for
              his children. But Darrow and his kind have been betrayed. Soon he
              discovers that humanity reached the surface generations ago. Vast
              cities and lush wilds spread across the planet. Darrow—and Reds
              like him—are nothing more than slaves to a decadent ruling class.
              Inspired by a longing for justice, and driven by the memory of
              lost love, Darrow sacrifices everything to infiltrate the
              legendary Institute, a proving ground for the dominant Gold caste,
              where the next generation of humanity’s overlords struggle for
              power. He will be forced to compete for his life and the very
              future of civilization against the best and most brutal of
              Society’s ruling class. There, he will stop at nothing to bring
              down his enemies . . . even if it means he has to become one of
              them to do so.
            </Text>
          </ScrollView>
        </View>
      </View>
      <View style={styles.button__container}>
        <Button
          text="Edit"
          style={{ width: "47.5%" }}
          icon={<Ionicons name="pencil" color={colors.input} size={20} />}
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
