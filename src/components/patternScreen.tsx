import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import BackgroundPattern from "./backgroundPatterns";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";

interface PatternScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export default function PatternScreen({ children, style }: PatternScreenProps) {
  const { colors } = useThemeProvider();

  return (
    <View style={style}>
      <BackgroundPattern
        color={colors.text}
        backgroundColor="transparent"
        opacity={0.07}
        iconSize={24}
        spacing={50}
      />

      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  content: {
    flex: 1,
  },
});
