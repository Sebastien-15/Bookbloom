import { StyleSheet } from "react-native";
import { useThemeProvider } from "./database/controllers/ThemeController/themeProvider";

export class Colors {
  background = "#FFF7F3";
  card_1 = "#FFFDFC";
  card_2 = "#FCEDE8";
  primary = "#C98278";
  primaryDark = "#9E5F58";
  text = "#4A2927";
  secondaryText = "#76504B";
  input = "#FFFDFC";
  border = "#D8C2BC";
  softRose = "#D99A91";
  lightBlush = "#EBC0B9";
  tabBackground = "#FCEDE8";
  tabActive = "#C98278";
  tabInactive = "#76504B";
  tabBorder = "#D8C2BC";
  white = "#ffffff";
}

class TextSize {
  headerMain = 24;
  headerSub = 12;
}

class Styles {
  styles = StyleSheet.create({
    centerContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 16,
      rowGap: 10,
    },
    titleText: {
      fontSize: 24,
      fontWeight: "bold",
      marginBottom: 20,
    },
    text: {
      fontSize: 18,
    },
  });
}

export const textSize = new TextSize();
export const test = new Styles();
