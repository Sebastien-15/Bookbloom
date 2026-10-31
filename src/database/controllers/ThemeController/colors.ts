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
