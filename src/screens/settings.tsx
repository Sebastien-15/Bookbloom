import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from "react-native";
import { test } from "../themes";
import Card from "../components/card";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import {
  ColorPalette,
  Colors,
} from "../database/controllers/ThemeController/colors";
import Button from "../components/button";
import PatternScreen from "../components/patternScreen";

export default function SettingsScreen({ navigation }: any) {
  const { setting, changeColorPalette, colors } = useThemeProvider();
  const styles = createStyles(colors);
  const titleCase = (str: string) =>
    str.replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <PatternScreen style={{ width: "100%", height: "100%" }}>
      <View
        style={[test.styles.centerContainer, { justifyContent: "flex-start" }]}
      >
        <Card>
          <View style={{ width: "100%", rowGap: 10 }}>
            <Text style={styles.container__headerText}>Themes</Text>
            <View style={styles.itemContainer__layout}>
              {Object.keys(Colors).map((item, index) => {
                const active = !setting
                  ? false
                  : setting.color_palette === item;

                return (
                  <Pressable
                    key={index}
                    onPress={() =>
                      !active
                        ? changeColorPalette({ color_palette: item })
                        : null
                    }
                    style={({ pressed }) => [
                      [styles.option, active && styles.selectedOption],
                      {
                        opacity: pressed ? 0.8 : 1,
                        transform: [{ scale: pressed ? 0.95 : 1 }],
                      },
                    ]}
                  >
                    <Text style={styles.optionText}>
                      {titleCase(item.split("_").join(" "))}
                    </Text>

                    <View style={[styles.radio, active && styles.radioActive]}>
                      {active && <View style={styles.dot} />}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Card>
        <Button
          text="???"
          iconShown={false}
          onPress={() => navigation.navigate("Surprise")}
        />
      </View>
    </PatternScreen>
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
    option: {
      minHeight: 46,
      borderRadius: 10,
      paddingHorizontal: 12,
      flexDirection: "row",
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
