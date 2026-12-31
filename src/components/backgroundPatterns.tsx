import React from "react";
import { View, StyleSheet, useWindowDimensions } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useIconPackProvider } from "../database/controllers/IconPackController/iconPackProvider";

interface BackgroundPatternProps {
  color: string;
  backgroundColor: string;
  opacity?: number;
  iconSize?: number;
  spacing?: number;
}

const ICON_PACKS = {
  none: [],
  books: [
    "book-outline",
    "bookmark-outline",
    "heart-outline",
    "library-outline",
    "leaf-outline",
    "bookmarks-outline",
    "journal-outline",
  ],
  reading: [
    "book",
    "book-outline",
    "book-sharp",
    "bookmarks",
    "bookmark",
    "library",
    "library-outline",
    "reader-outline",
  ],
  nature: [
    "leaf-outline",
    "flower-outline",
    "earth-outline",
    "sunny-outline",
    "moon-outline",
    "rose-outline",
    "rainy-outline",
    "water-outline",
  ],
  cozy: [
    "cafe-outline",
    "home-outline",
    "heart-outline",
    "sunny-outline",
    "moon-outline",
    "cloud-outline",
    "headset-outline",
    "musical-notes-outline",
  ],
  mixed: [
    "book-outline",
    "bookmark-outline",
    "heart-outline",
    "leaf-outline",
    "flower-outline",
    "cafe-outline",
    "star-outline",
    "moon-outline",
    "sunny-outline",
    "library-outline",
  ],
  cats: [
    "paw-outline",
    "heart-outline",
    "fish-outline",
    "moon-outline",
    "sparkles-outline",
    "happy-outline",
    "gift-outline",
    "balloon-outline",
  ],

  stars: [
    "star-outline",
    "star",
    "sparkles-outline",
    "moon-outline",
    "sunny-outline",
    "planet-outline",
    "telescope-outline",
    "infinite-outline",
  ],
} as const;

// Change this to select the active icon pack.
type IconPack = keyof typeof ICON_PACKS;
const ACTIVE_ICON_PACK: IconPack = "stars";

// Generates a consistent pseudo-random number between 0 and 1.
function getRandom(row: number, column: number, seed: number) {
  const value =
    Math.sin(row * 127.1 + column * 311.7 + seed * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

export default function BackgroundPattern({
  color,
  backgroundColor,
  opacity = 0.08,
  iconSize = 24,
  spacing = 85,
}: BackgroundPatternProps) {
  const { width, height } = useWindowDimensions();
  const { iconPack } = useIconPackProvider();

  console.log(iconPack);
  const ICONS = ICON_PACKS[iconPack ? iconPack : "none"];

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
      {ICONS.length > 0 &&
        Array.from({ length: rows }).map((_, row) =>
          Array.from({ length: columns }).map((_, column) => {
            const index = (row * columns + column) % ICONS.length;
            const offset = row % 2 === 0 ? 0 : spacing / 2;

            const sizeVariation = 0.65 + getRandom(row, column, 1) * 0.7;
            const rotation = Math.floor(getRandom(row, column, 2) * 360);

            const size = iconSize * sizeVariation;

            return (
              <View
                key={`${row}-${column}`}
                style={{
                  position: "absolute",
                  left: column * spacing + offset - iconSize * 0.2,
                  top: row * spacing - iconSize * 0.2,
                  width: iconSize * 1.4,
                  height: iconSize * 1.4,
                  alignItems: "center",
                  justifyContent: "center",
                  transform: [{ rotate: `${rotation}deg` }],
                }}
              >
                <Ionicons
                  name={ICONS[index]}
                  size={size}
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
