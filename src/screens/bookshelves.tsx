import React, { useState, useEffect } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import SearchBar from "../components/searchBar";
import BookShelveCard from "../components/bookshelfCard";
import Button from "../components/button";
import { Image } from "expo-image";
import { useBookshelfUiContext } from "../database/controllers/BookshelfController/bookshelfProvider";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import { test } from "../themes";
import PatternScreen from "../components/patternScreen";

export default function BookShelvesScreen({ navigation }: any) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  const { bookshelves } = useBookshelfUiContext();

  return bookshelves.length ? (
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
        {/* <SearchBar placeholderText="Search your bookshelves..." /> */}
        <FlatList
          style={styles.flatlist}
          contentContainerStyle={styles.flatlist__contentLayout}
          data={bookshelves}
          renderItem={({ item }) => (
            <BookShelveCard navigation={navigation} bookshelf={item} />
          )}
          keyExtractor={(item) => String(item._id)}
        />
        <Button
          text="Create New Bookshelf"
          onPress={() => navigation.navigate("AddBookshelf")}
        />
      </View>
    </PatternScreen>
  ) : (
    <PatternScreen style={{ width: "100%", height: "100%" }}>
      <View
        style={[
          test.styles.centerContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <Image
          source={require("../../assets/empty_bookshelves.svg")}
          style={styles.image}
          contentFit="contain"
        />
        <View style={styles.container__layout}>
          <Text style={styles.container__primaryText}>
            You don't have any bookshelves
          </Text>
          <Text style={styles.container__secondaryText}>
            Create your first bookshelf and start organizing your many different
            dream worlds.
          </Text>
        </View>
        <Button
          text="Create New Bookshelf"
          onPress={() => {
            navigation.navigate("AddBookshelf");
          }}
        />
      </View>
    </PatternScreen>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    flatlist: {
      width: "100%",
      maxHeight: "91.1%",
    },

    flatlist__contentLayout: {
      rowGap: 10, // Works perfectly here!
    },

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
  });
