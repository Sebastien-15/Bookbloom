import { StyleSheet, Text, View } from "react-native";
import { colors } from "../themes";
import React from "react";

export default function Card({
  children,
  style,
}: {
  children?: React.ReactNode;
  style?: object;
}) {
  return <View style={[styles.card__layout, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card__layout: {
    padding: 16,
    backgroundColor: colors.card_1,
    width: "100%",
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: 10,
    rowGap: 10,
    // elevation: 0.7,
  },
});
