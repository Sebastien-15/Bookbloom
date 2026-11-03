export interface ColorPalette {
  background: string;
  card_1: string;
  card_2: string;
  primary: string;
  primaryDark: string;
  text: string;
  secondaryText: string;
  input: string;
  border: string;
  softRose: string;
  lightBlush: string;
  tabBackground: string;
  tabActive: string;
  tabInactive: string;
  tabBorder: string;
  white: string;
  overlay: string;
  mode: "light" | "dark";
}

export type ColorPaletteName =
  | "rose_gold"
  | "midnight"
  | "ocean"
  | "forest"
  | "lavender"
  | "mint"
  | "vs_code"
  | "pinkilicious"
  | "discord"
  | "robinhood";

export const Colors: Record<ColorPaletteName, ColorPalette> = {
  rose_gold: {
    background: "#FFF7F3",
    card_1: "#FFFDFC",
    card_2: "#FCEDE8",
    primary: "#C98278",
    primaryDark: "#9E5F58",
    text: "#4A2927",
    secondaryText: "#76504B",
    input: "#FFFDFC",
    border: "#D8C2BC",
    softRose: "#D99A91",
    lightBlush: "#EBC0B9",
    tabBackground: "#FCEDE8",
    tabActive: "#C98278",
    tabInactive: "#76504B",
    tabBorder: "#D8C2BC",
    white: "#FFFFFF",
    overlay: "rgba(40,20,20,0.45)",
    mode: "dark",
  },

  midnight: {
    mode: "light",
    background: "#171A2B",
    card_1: "#22263D",
    card_2: "#2D3352",
    primary: "#8B7CFF",
    primaryDark: "#6556D9",
    text: "#E8EAF6",
    secondaryText: "#A5AAC8",
    input: "#22263D",
    border: "#3B4263",
    softRose: "#A99EFF",
    lightBlush: "#39345F",
    tabBackground: "#22263D",
    tabActive: "#8B7CFF",
    tabInactive: "#A5AAC8",
    tabBorder: "#3B4263",
    white: "#FFFFFF",
    overlay: "rgba(5, 7, 20, 0.70)",
  },

  ocean: {
    mode: "light",
    background: "#10232D",
    card_1: "#193441",
    card_2: "#244653",
    primary: "#20B8A6",
    primaryDark: "#148A80",
    text: "#E3F4F7",
    secondaryText: "#9ABCC6",
    input: "#193441",
    border: "#345563",
    softRose: "#54D6C5",
    lightBlush: "#245B5A",
    tabBackground: "#193441",
    tabActive: "#20B8A6",
    tabInactive: "#9ABCC6",
    tabBorder: "#345563",
    white: "#FFFFFF",
    overlay: "rgba(3, 15, 22, 0.70)",
  },

  forest: {
    mode: "light",
    background: "#17251D",
    card_1: "#22352A",
    card_2: "#304638",
    primary: "#78B889",
    primaryDark: "#4D9163",
    text: "#E7F1E8",
    secondaryText: "#A7BDAA",
    input: "#22352A",
    border: "#405B48",
    softRose: "#A0D2A9",
    lightBlush: "#344F3B",
    tabBackground: "#22352A",
    tabActive: "#78B889",
    tabInactive: "#A7BDAA",
    tabBorder: "#405B48",
    white: "#FFFFFF",
    overlay: "rgba(5, 15, 8, 0.70)",
  },

  lavender: {
    mode: "dark",
    background: "#F6F3FF",
    card_1: "#FFFFFF",
    card_2: "#EAE3FA",
    primary: "#9474D4",
    primaryDark: "#7051B2",
    text: "#392D58",
    secondaryText: "#796B96",
    input: "#FFFFFF",
    border: "#D7CBEF",
    softRose: "#AD95E4",
    lightBlush: "#D9CCF2",
    tabBackground: "#EAE3FA",
    tabActive: "#9474D4",
    tabInactive: "#796B96",
    tabBorder: "#D7CBEF",
    white: "#FFFFFF",
    overlay: "rgba(35, 20, 60, 0.45)",
  },

  mint: {
    mode: "dark",
    background: "#F0FAF6",
    card_1: "#FFFFFF",
    card_2: "#DDF1E7",
    primary: "#36A878",
    primaryDark: "#247D58",
    text: "#244A3B",
    secondaryText: "#648575",
    input: "#FFFFFF",
    border: "#C5E3D3",
    softRose: "#6BC49A",
    lightBlush: "#BCE6D0",
    tabBackground: "#DDF1E7",
    tabActive: "#36A878",
    tabInactive: "#648575",
    tabBorder: "#C5E3D3",
    white: "#FFFFFF",
    overlay: "rgba(15, 45, 30, 0.45)",
  },

  vs_code: {
    background: "#1E1E1E",
    card_1: "#252526",
    card_2: "#2D2D30",
    primary: "#007ACC",
    primaryDark: "#005A9E",
    text: "#D4D4D4",
    secondaryText: "#9DA5B4",
    input: "#3C3C3C",
    border: "#454545",
    softRose: "#4FC1FF",
    lightBlush: "#264F78",
    tabBackground: "#252526",
    tabActive: "#007ACC",
    tabInactive: "#9DA5B4",
    tabBorder: "#454545",
    white: "#FFFFFF",
    overlay: "rgba(0, 0, 0, 0.65)",
    mode: "light",
  },

  pinkilicious: {
    background: "#FFF3FA",
    card_1: "#FFFBFE",
    card_2: "#FCE1F0",
    primary: "#E85DAD",
    primaryDark: "#B83280",
    text: "#48213A",
    secondaryText: "#87516F",
    input: "#FFFBFE",
    border: "#E8B8D2",
    softRose: "#F18BC4",
    lightBlush: "#F8C5E1",
    tabBackground: "#FCE1F0",
    tabActive: "#E85DAD",
    tabInactive: "#87516F",
    tabBorder: "#E8B8D2",
    white: "#FFFFFF",
    overlay: "rgba(65, 15, 45, 0.45)",
    mode: "dark",
  },

  discord: {
    background: "#313338",
    card_1: "#2B2D31",
    card_2: "#383A40",
    primary: "#5865F2",
    primaryDark: "#4752C4",
    text: "#F2F3F5",
    secondaryText: "#B5BAC1",
    input: "#1E1F22",
    border: "#404249",
    softRose: "#7983F5",
    lightBlush: "#A5ACFA",
    tabBackground: "#2B2D31",
    tabActive: "#5865F2",
    tabInactive: "#B5BAC1",
    tabBorder: "#404249",
    white: "#FFFFFF",
    overlay: "rgba(0, 0, 0, 0.65)",
    mode: "light",
  },

  robinhood: {
    background: "#FFFFFF",
    card_1: "#FFFFFF",
    card_2: "#F7F7F7",
    primary: "#00C805",
    primaryDark: "#00A804",
    text: "#191919",
    secondaryText: "#737373",
    input: "#F7F7F7",
    border: "#E5E5E5",
    softRose: "#5AC53A",
    lightBlush: "#D9F5D6",
    tabBackground: "#FFFFFF",
    tabActive: "#00C805",
    tabInactive: "#737373",
    tabBorder: "#E5E5E5",
    white: "#FFFFFF",
    overlay: "rgba(0, 0, 0, 0.40)",
    mode: "dark",
  },
};
