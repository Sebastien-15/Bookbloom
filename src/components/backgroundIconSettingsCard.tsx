import { Pressable, StyleSheet, Text, View } from "react-native";
import Card from "./card";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import {
  ColorPalette,
  Colors,
} from "../database/controllers/ThemeController/colors";

export default function BackgroundIconSettingsCard() {
  const { setting, changeColorPalette, colors } = useThemeProvider();
  const styles = createStyles(colors);
  const titleCase = (str: string) =>
    str.replace(/\b\w/g, (char) => char.toUpperCase());
  return (
    <Card>
      <View style={{ width: "100%", rowGap: 10 }}>
        <Text style={styles.container__headerText}>Background Icon Pack</Text>
        <View
          style={[
            styles.itemContainer__layout,
            { flexDirection: "row", flexWrap: "wrap" },
          ]}
        >
          {Object.keys(Colors).map((item, index) => {
            const active = !setting ? false : setting.color_palette === item;

            return (
              <View
                key={index}
                style={[styles.option__layout, { width: "33.33%" }]}
              >
                <Pressable
                  onPress={() =>
                    !active ? changeColorPalette({ color_palette: item }) : null
                  }
                  style={({ pressed }) => [
                    styles.option,
                    active && styles.selectedOption,
                    {
                      opacity: pressed ? 0.8 : 1,
                      transform: [{ scale: pressed ? 0.95 : 1 }],
                    },
                  ]}
                >
                  <View style={[styles.radio, active && styles.radioActive]}>
                    {active && <View style={styles.dot} />}
                  </View>
                  <Text style={styles.optionText}>
                    {titleCase(item.split("_").join(" "))}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      </View>
    </Card>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container__headerText: {
      color: colors.text,
      fontWeight: 700,
      fontSize: 20,
    },

    itemContainer__layout: {
      width: "100%",
    },

    item__Layout: {
      flexDirection: "row",
      justifyContent: "space-evenly",
      alignItems: "center",
      paddingVertical: 10,
    },

    item__mainText: {
      // color: colors.text,
      fontSize: 12,
      width: "70%",
    },

    item__divider: {
      alignSelf: "center",
      width: "100%",
      height: 0.5,
      backgroundColor: "grey",
    },
    option__layout: {
      width: "30%",
      height: 100,
      justifyContent: "center",
      alignItems: "center",
    },
    option: {
      minHeight: 46,
      borderRadius: 10,
      width: "100%",
      padding: 12,
      rowGap: 10,
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "space-between",
    },
    selectedOption: {
      backgroundColor: colors.card_2,
    },
    optionText: {
      color: colors.text,
      fontSize: 15,
    },
    radio: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    radioActive: {
      borderColor: colors.primary,
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.primary,
    },
  });
