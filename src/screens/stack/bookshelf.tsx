import { FlatList, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, test } from "../../themes";
import Button from "../../components/button";
import Ionicons from "@react-native-vector-icons/ionicons";

const DATA = [
  {
    name: "Red Rising",
    author: "Pierce Brown",
  },
  {
    name: "Golden Sun",
    author: "Pierce Brown",
  },
  {
    name: "Morning Star",
    author: "Pierce Brown",
  },
];

export default function Bookshelf() {
  return (
    <FlatList
      contentContainerStyle={[
        test.styles.centerContainer,
        { rowGap: 40, justifyContent: "flex-start", maxHeight: "100%" },
      ]}
      style={{ width: "100%" }}
      ListHeaderComponent={
        <View style={{ width: "100%", alignItems: "center", rowGap: 20 }}>
          <View style={styles.image} />
          <View style={styles.container}>
            <View style={styles.header__layout}>
              <Text style={styles.header__mainText}>Sci-Fi</Text>
              <Text style={styles.header__subText}>12 books</Text>
            </View>
            <View style={styles.header__buttonContainerLayout}>
              <Button text="Add Book" style={{ width: "55%" }} />
              <Button
                text="Edit"
                style={{
                  width: "40%",
                  backgroundColor: colors.card_2,
                  borderWidth: 0.5,
                  borderColor: colors.border,
                }}
                icon={
                  <Ionicons name="pencil" size={20} color={colors.primary} />
                }
                textColor={colors.primary}
              />
            </View>
          </View>
        </View>
      }
      data={DATA}
      renderItem={({ item }) => (
        <View style={styles.item__layout}>
          <View style={styles.item__image} />
          <View style={styles.item__textContainerLayout}>
            <Text style={styles.textContainer__mainText}>{item.name}</Text>
            <Text style={styles.textContainer__subText}>{item.author}</Text>
          </View>
          <Ionicons name="arrow-forward" />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    width: 250,
    height: 250,
    borderRadius: 10,
    backgroundColor: colors.primary,
  },

  container: {
    width: "100%",
    rowGap: 10,
  },

  header__layout: {
    width: "100%",
    flexDirection: "column",
    rowGap: 5,
  },

  header__mainText: {
    color: colors.text,
    fontWeight: 700,
    fontSize: 20,
  },

  header__subText: {
    color: "grey",
    fontSize: 12,
  },

  header__buttonContainerLayout: {
    width: "100%",
    flexDirection: "row",
    columnGap: "5%",
  },

  item__layout: {
    flexDirection: "row",
    columnGap: 10,
    width: "100%",
    alignItems: "center",
  },

  item__textContainerLayout: {
    rowGap: 5,
    width: "75%",
  },

  textContainer__mainText: {
    color: colors.text,
    fontWeight: 500,
    fontSize: 14,
  },

  textContainer__subText: {
    color: "grey",
    fontSize: 12,
  },

  item__image: {
    width: 40,
    height: 64,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
});
