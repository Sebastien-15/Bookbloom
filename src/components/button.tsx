import Ionicons from "@react-native-vector-icons/ionicons";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import React from "react";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import { ColorPalette } from "../database/controllers/ThemeController/colors";

export default function Button({
  hasText = true,
  text,
  onPress,
  iconShown = true,
  icon,
  style,
  textColor,
  loading = false,
  disable = false,
}: {
  hasText?: boolean;
  text?: string;
  onPress?: () => void;
  iconShown?: boolean;
  icon?: React.ReactNode;
  style?: object;
  textColor?: string;
  loading?: boolean;
  disable?: boolean;
}) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);

  const handlePress = () => {
    if (onPress) !disable && onPress();
  };
  return (
    <Pressable
      style={({ pressed }) => [
        [styles.button__layout, style],
        !disable
          ? {
              opacity: pressed ? 0.8 : loading ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.95 : 1 }],
            }
          : { opacity: 0.8 },
      ]}
      onPress={handlePress}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator
          color={textColor ? textColor : colors.white}
          size={16}
        />
      ) : iconShown ? (
        icon ? (
          icon
        ) : (
          <Ionicons name="add" color={colors.white} size={20} />
        )
      ) : null}
      {hasText && (
        <Text
          style={[styles.button__text, textColor ? { color: textColor } : null]}
        >
          {text}
        </Text>
      )}
    </Pressable>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    button__layout: {
      backgroundColor: colors.primary,
      flexDirection: "row",
      columnGap: 10,
      justifyContent: "center",
      alignItems: "center",
      padding: 10,
      borderRadius: 10,
      width: "100%",
      height: 40,
    },

    button__text: {
      color: colors.white,
      fontWeight: 500,
      fontSize: 12,
    },
  });
