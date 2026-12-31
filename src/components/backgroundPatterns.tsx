import React from "react";
import { View, StyleSheet, useWindowDimensions } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

interface BackgroundPatternProps {
  color: string;
  backgroundColor: string;
  opacity?: number;
  iconSize?: number;
  spacing?: number;
}

const ICONS = [
  "book-outline",
  "bookmark-outline",
  "heart-outline",
  "library-outline",
  "leaf-outline",
  "bookmarks-outline",
  "journal-outline",
] as const;

export default function BackgroundPattern({
  color,
  backgroundColor,
  opacity = 0.08,
  iconSize = 24,
  spacing = 85,
}: BackgroundPatternProps) {
  const { width, height } = useWindowDimensions();

  const columns = Math.ceil(width / spacing) + 2;
  const rows = Math.ceil(height / spacing) + 2;

  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundColor,
          overflow: "hidden",
        },
      ]}
    >
      {Array.from({ length: rows }).map((_, row) =>
        Array.from({ length: columns }).map((_, column) => {
          const index = (row * columns + column) % ICONS.length;
          const offset = row % 2 === 0 ? 0 : spacing / 2;

          return (
            <View
              key={`${row}-${column}`}
              style={{
                position: "absolute",
                left: column * spacing + offset,
                top: row * spacing,
                width: iconSize,
                height: iconSize,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name={ICONS[index]}
                size={iconSize}
                color={color}
                style={{ opacity }}
              />
            </View>
          );
        }),
      )}
    </View>
  );
}
