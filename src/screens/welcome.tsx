import React, { useState, useEffect } from "react";
import { View, Text, Button } from "react-native";
import { test } from "../themes";

export default function WelcomeScreen({ navigation }: any) {
  return (
    <View style={test.styles.centerContainer}>
      <Text style={test.styles.titleText}>Welcome to the App!</Text>
      <Button
        title="Get Started"
        onPress={() => navigation.replace("MainTabs")}
      />
    </View>
  );
}
