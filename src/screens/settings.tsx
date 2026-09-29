import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { colors, test } from "../themes";
import Card from "../components/card";
import Ionicons from "@react-native-vector-icons/ionicons";

const items = [
  {
    id: "1",
    text: "Account Settings",
    icon: <Ionicons name="person-outline" size={22} color={colors.primary} />,
  },
  {
    id: "2",
    text: "Reset Library",
    icon: (
      <Ionicons name="trash-bin-outline" size={22} color={colors.primary} />
    ),
  },
  {
    id: "3",
    text: "Appearance",
    icon: (
      <Ionicons name="color-palette-outline" size={22} color={colors.primary} />
    ),
  },
  {
    id: "4",
    text: "About",
    icon: (
      <Ionicons
        name="information-circle-outline"
        size={22}
        color={colors.primary}
      />
    ),
  },
];

export default function SettingsScreen() {
  return (
    <View style={test.styles.centerContainer}>
      <Card>
        {items.map((item, index) => {
          return (
            <React.Fragment key={item.id}>
              <TouchableOpacity style={styles.item__Layout} activeOpacity={0.5}>
                {item.icon}
                <Text style={styles.item__mainText}>{item.text}</Text>
                <Ionicons name="arrow-forward" color={colors.text} />
              </TouchableOpacity>

              {index < items.length - 1 && (
                <View style={styles.item__divider} />
              )}
            </React.Fragment>
          );
        })}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  item__Layout: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    paddingVertical: 10,
  },

  item__mainText: {
    color: colors.text,
    fontSize: 12,
    width: "70%",
  },

  item__divider: {
    alignSelf: "center",
    width: "100%",
    height: 0.5,
    backgroundColor: "grey",
  },
});
