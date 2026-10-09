import { Pressable, StyleSheet, Text, View } from "react-native";
import Card from "./card";
import Ionicons from "@react-native-vector-icons/ionicons";
import { colors } from "../themes";
import { Bookshelf } from "../database/utils/types";

export default function BookShelveCard({
  navigation,
  bookshelf,
}: {
  navigation: any;
  bookshelf: Bookshelf;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card__layout,
        {
          opacity: pressed ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
      onPress={() => navigation.navigate("Bookshelf")}
    >
      <View style={styles.card__image}></View>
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
      <Ionicons name="arrow-forward" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
    backgroundColor: "white",
    width: 50,
    height: 50,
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
