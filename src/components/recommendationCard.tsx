import { Pressable, StyleSheet, Text, View } from "react-native";
import Card from "./card";
import { colors } from "../themes";

const DATA = [
  {
    name: "You Suck",
    author: "Christopher Moore",
    id: 1,
  },
  {
    name: "Dungeon Crawler Carl",
    author: "Matt Dinniman",
    id: 2,
  },
  {
    name: "Before the coffee gets cold",
    author: "Toshikazu Kawaguchi",
    id: 3,
  },
];

export default function RecommendationCard({
  navigation,
}: {
  navigation: any;
}) {
  return (
    <Card>
      <View style={styles.home__cardHeaderContainer}>
        <Text style={styles.home_cardHeaderMainText}>Recommended For You</Text>
        <Text style={styles.home_cardHeaderSubText}>See all</Text>
      </View>

      <View style={styles.home_cardItemContainer}>
        {DATA.map((item, index) => (
          <Pressable
            key={index}
            style={({ pressed }) => [
              styles.home_cardItemLayout,
              {
                opacity: pressed ? 0.8 : 1,
                transform: [{ scale: pressed ? 0.95 : 1 }],
              },
            ]}
            onPress={() => navigation.navigate("BookInfoPage")}
          >
            <View style={styles.home__cardItemImage}></View>
            <View style={styles.home__cardItemDescriptionLayout}>
              <Text
                style={styles.home__cardItemDescriptionMainText}
                ellipsizeMode="tail"
                numberOfLines={1}
              >
                {item.name}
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
