import React, { useState, useEffect } from "react";
import { View, Text } from "react-native";
import { test } from "../themes";

export default function SettingsScreen() {
  return (
    <View style={test.styles.centerContainer}>
      <Text style={test.styles.text}>Settings Screen</Text>
    </View>
  );
}
