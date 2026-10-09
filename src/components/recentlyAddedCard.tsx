import {
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Card from "./card";
import { colors } from "../themes";
import { useBookUiController } from "../database/controllers/BookController/bookProvider";
import { Book } from "../database/utils/types";

const DATA = [
  {
    name: "Red Rising",
    author: "Pierce Brown",
    id: 1,
  },
  {
    name: "Golden Sun",
    author: "Pierce Brown",
    id: 2,
  },
  {
    name: "Morning Star",
    author: "Pierce Brown",
    id: 3,
  },
];

export default function RecentlyAddedCard({ navigation }: { navigation: any }) {
  const { booksList, setCurrentBook } = useBookUiController();

  const handlePress = (item: Book) => {
    setCurrentBook(item);
    navigation.navigate("BookInfoPage");
  };

  return (
    <Card>
      <View style={styles.home__cardHeaderContainer}>
        <Text style={styles.home_cardHeaderMainText}>Recently Added</Text>
        <Text style={styles.home_cardHeaderSubText}>See all</Text>
      </View>

      <View style={styles.home_cardItemContainer}>
        {booksList.slice(0, 3).map((item, index) => (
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
            <View style={styles.home__cardItemImage}></View>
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
        ))}
      </View>
    </Card>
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

  home_cardItemContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  home_cardItemLayout: {
    width: "auto",
    height: "auto",
    flexDirection: "column",
  },

  home__cardItemImage: {
    width: 80,
    height: 128,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },

  home__cardItemDescriptionLayout: {
    flexDirection: "column",
    gap: 5,
    paddingTop: 5,
  },

  home__cardItemDescriptionMainText: {
    color: colors.text,
    fontWeight: 700,
    fontSize: 12,
    maxWidth: 80,
  },

  home__cardItemDescriptionSubText: {
    color: colors.text,
    fontSize: 12,
    maxWidth: 75,
  },

  home__cardItemDescriptionTimeText: {
    color: colors.text,
    fontSize: 10,
    maxWidth: 75,
  },
});
