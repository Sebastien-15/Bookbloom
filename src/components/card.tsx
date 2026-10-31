import { StyleSheet, Text, View } from "react-native";
import React from "react";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import { ColorPalette } from "../database/controllers/ThemeController/colors";

export default function Card({
  children,
  style,
}: {
  children?: React.ReactNode;
  style?: object;
}) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  return <View style={[styles.card__layout, style]}>{children}</View>;
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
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
