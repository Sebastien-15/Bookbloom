import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  ScrollView,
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
import ThemeSettingCard from "../components/themeSettingsCard";
import BackgroundIconSettingsCard from "../components/backgroundIconSettingsCard";

export default function SettingsScreen({ navigation }: any) {
  const { setting, changeColorPalette, colors } = useThemeProvider();
  const styles = createStyles(colors);

  return (
    <PatternScreen style={{ width: "100%", height: "100%" }}>
      <ScrollView
        contentContainerStyle={[
          {
            flexGrow: 0,
            width: "100%",
            justifyContent: "flex-start",
            paddingBottom: 30,
            alignItems: "center",
            paddingHorizontal: 16,
            rowGap: 10,
          },
        ]}
      >
        <ThemeSettingCard styles={styles} />
        <BackgroundIconSettingsCard />
      </ScrollView>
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
