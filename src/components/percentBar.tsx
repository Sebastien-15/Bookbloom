import { StyleSheet, Text, View, ViewStyle } from "react-native";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";

export default function PercentageBar({
  percentage,
  containerStyle = {},
  barStyle = {},
}: {
  percentage: number;
  containerStyle?: object;
  barStyle?: object;
}) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  return (
    <View style={[styles.Bar__layout, containerStyle]}>
      <View
        style={[
          styles.Bar__layout,
          {
            width: percentage
              ? percentage <= 100
                ? `${percentage}%`
                : "100%"
              : 0,
            backgroundColor: colors.primary,
          },
          barStyle,
        ]}
      />
    </View>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    Bar__layout: {
      width: "100%",
      height: 10,
      borderRadius: 10,
      backgroundColor: colors.lightBlush,
    },
  });
