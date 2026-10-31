import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import Card from "./card";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Bookshelf } from "../database/utils/types";
import { useBookshelfUiContext } from "../database/controllers/BookshelfController/bookshelfProvider";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import { ColorPalette } from "../database/controllers/ThemeController/colors";

export default function BookShelveCard({
  navigation,
  bookshelf,
}: {
  navigation: any;
  bookshelf: Bookshelf;
}) {
  const { setCurrentBookshelf } = useBookshelfUiContext();
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  const handlePress = () => {
    setCurrentBookshelf(bookshelf);
    navigation.navigate("Bookshelf");
  };
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card__layout,
        {
          opacity: pressed ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
      onPress={handlePress}
    >
      {!bookshelf.image_path ? (
        <View style={styles.card__image} />
      ) : (
        <Image
          source={{ uri: bookshelf.image_path }}
          style={styles.card__image}
        />
      )}
      <View style={styles.card__textContainer}>
        <Text
          style={styles.card__mainText}
          ellipsizeMode="tail"
          numberOfLines={1}
        >
          {bookshelf.value}
        </Text>
        <Text
          style={styles.card__subText}
          ellipsizeMode="tail"
          numberOfLines={1}
        >
          6 Books
        </Text>
      </View>
      <Ionicons name="arrow-forward" color={colors.text} />
    </Pressable>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    card__layout: {
      padding: 16,
      width: "100%",
      borderWidth: 0.5,
      borderColor: colors.border,
      borderRadius: 10,
      rowGap: 10,
      // elevation: 0.7,

      backgroundColor: colors.card_2,
      flexDirection: "row",
      justifyContent: "space-evenly",
      alignItems: "center",
      paddingHorizontal: 0,
      paddingVertical: 10,
    },

    card__image: {
      backgroundColor: colors.primary,
      width: 50,
      height: 50,
      borderRadius: 10,
    },

    card__textContainer: {
      width: "60%",
    },

    card__mainText: {
      color: colors.text,
      fontWeight: 700,
      fontSize: 12,
    },

    card__subText: {
      color: colors.secondaryText,
      fontSize: 10,
    },
  });
