import React, { useState, useEffect } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { test } from "../themes";
import SearchBar from "../components/searchBar";
import BookShelveCard from "../components/bookshelfCard";
import { FlashList } from "@shopify/flash-list";
import Button from "../components/button";

const DATA = Array.from({ length: 4 }, (_, index) => ({
  id: String(index),
  title: `Recycled Row Item #${index}`,
}));

export default function BookShelvesScreen({ navigation }: any) {
  return (
    <View style={test.styles.centerContainer}>
      <SearchBar placeholderText="Search your bookshelves..." />
      <FlatList
        style={styles.flatlist}
        contentContainerStyle={styles.flatlist__contentLayout}
        data={DATA}
        renderItem={({ item }) => <BookShelveCard navigation={navigation} />}
        keyExtractor={(item) => item.id}
      />
      <Button
        text="Create New Bookshelf"
        onPress={() => navigation.navigate("AddBookshelf")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flatlist: {
    width: "100%",
    maxHeight: "82.4%",
  },

  flatlist__contentLayout: {
    rowGap: 10, // Works perfectly here!
  },
});
