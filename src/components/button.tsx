import Ionicons from "@react-native-vector-icons/ionicons";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors } from "../themes";
import React from "react";

export default function Button({
  text,
  onPress,
  iconShown = true,
  icon,
  style,
  textColor,
  loading = false,
}: {
  text: string;
  onPress?: () => void;
  iconShown?: boolean;
  icon?: React.ReactNode;
  style?: object;
  textColor?: string;
  loading?: boolean;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        [styles.button__layout, style],
        {
          opacity: pressed ? 0.8 : loading ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
      onPress={onPress}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator color={colors.input} size={16} />
      ) : iconShown ? (
        icon ? (
          icon
        ) : (
          <Ionicons name="add" color={colors.input} size={20} />
        )
      ) : null}
      <Text
        style={[styles.button__text, textColor ? { color: textColor } : null]}
      >
        {text}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button__layout: {
    backgroundColor: colors.primary,
    flexDirection: "row",
    columnGap: 10,
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
    width: "100%",
  },

  button__text: {
    color: colors.input,
    fontWeight: 500,
    fontSize: 12,
  },
});
