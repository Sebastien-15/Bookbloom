import { StyleSheet, Text, View } from "react-native";
import { colors } from "../themes";
import React from "react";

export default function Card({ children }: { children?: React.ReactNode }) {
  return <View style={styles.card__layout}>{children}</View>;
}

const styles = StyleSheet.create({
  card__layout: {
    padding: 16,
    backgroundColor: colors.card_1,
    width: "100%",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
  },
});
