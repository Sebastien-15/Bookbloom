import type { ComponentProps } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";

export type IoniconName = ComponentProps<typeof Ionicons>["name"];

export const ICON_PACKS = {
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
} satisfies Record<string, IoniconName[]>;

export type IconPack = keyof typeof ICON_PACKS;
