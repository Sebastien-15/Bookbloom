import React, { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";
import { View, Text, StyleSheet, Pressable, Dimensions } from "react-native";
import { Image } from "expo-image";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import Button from "../components/button";
import FloatingIcon, { ShootingStar } from "../components/floatingIcon";

const { width, height } = Dimensions.get("window");

export default function WelcomeScreen({ navigation }: any) {
  const { colors, completeFirstUse, isLoading } = useThemeProvider();

  const handleGetStarted = () => {
    completeFirstUse().then(() => {
      console.log("ooo");
      navigation.replace("MainTabs");
    });
  };

  const floatingIcons = [
    // Hearts
    { name: "heart-outline", top: "12%", left: "13%", size: 25 },
    { name: "heart", top: "57%", left: "23%", size: 19 },
    { name: "heart-outline", top: "43%", right: "12%", size: 21 },
    { name: "heart", top: "72%", right: "35%", size: 17 },
    { name: "heart-outline", top: "30%", left: "65%", size: 20 },

    // Books and reading
    { name: "book-outline", top: "35%", left: "8%", size: 30 },
    { name: "book", top: "64%", left: "12%", size: 21 },
    { name: "bookmark-outline", top: "18%", right: "28%", size: 23 },
    { name: "library-outline", top: "48%", right: "8%", size: 24 },

    // Flowers and nature
    { name: "flower-outline", top: "29%", left: "38%", size: 21 },
    { name: "leaf-outline", top: "53%", right: "22%", size: 27 },
    { name: "rose-outline", top: "33%", right: "31%", size: 25 },
    { name: "flower", top: "72%", left: "38%", size: 19 },
    { name: "leaf", top: "15%", right: "12%", size: 19 },
    { name: "flower-outline", top: "62%", left: "55%", size: 22 },
    { name: "leaf-outline", top: "42%", left: "20%", size: 18 },

    // Stars and sparkles
    { name: "sparkles-outline", top: "22%", right: "14%", size: 32 },
    { name: "star-outline", top: "40%", right: "10%", size: 24 },
    { name: "sparkles", top: "48%", left: "42%", size: 20 },
    { name: "star", top: "68%", right: "12%", size: 18 },
    { name: "sunny-outline", top: "19%", left: "58%", size: 22 },
    { name: "moon-outline", top: "12%", right: "35%", size: 23 },
    { name: "sparkles-outline", top: "75%", left: "17%", size: 19 },
    { name: "star-outline", top: "25%", left: "18%", size: 16 },

    // Extra decorative details
    { name: "gift-outline", top: "59%", right: "43%", size: 23 },
    { name: "ribbon-outline", top: "47%", left: "67%", size: 20 },
    { name: "paw-outline", top: "66%", right: "27%", size: 21 },
    { name: "balloon-outline", top: "36%", left: "53%", size: 20 },
    { name: "cloud-outline", top: "15%", left: "38%", size: 22 },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Large primary circle */}
      <View
        style={[
          styles.circle,
          {
            backgroundColor: colors.primary,
            width: width * 1.55,
            height: width * 1.55,
            borderRadius: width,
            top: -width * 0.25,
            left: -(width * 0.275),
          },
        ]}
      >
        {/* Floating decorative icons */}
        {floatingIcons.map((item, index) => (
          <FloatingIcon
            key={index}
            name={item.name}
            size={item.size}
            color={colors.background}
            style={{
              position: "absolute",
              top: item.top,
              left: "left" in item ? item.left : undefined,
              right: "right" in item ? item.right : undefined,
            }}
          />
        ))}
        <ShootingStar delay={0} color={colors.background} />
        <ShootingStar delay={700} color={colors.background} />
        <ShootingStar delay={1500} color={colors.background} />
        <ShootingStar delay={2300} color={colors.background} />
        <ShootingStar delay={3100} color={colors.background} />
        <ShootingStar delay={4000} color={colors.background} />
        <ShootingStar delay={4900} color={colors.background} />
        <ShootingStar delay={5700} color={colors.background} />
        <ShootingStar delay={6500} color={colors.background} />
        <ShootingStar delay={7400} color={colors.background} />
      </View>

      {/* Bottom content */}
      <View style={styles.bottomContent}>
        <Text style={[styles.heading, { color: colors.text }]}>
          Welcome to BookBloom
        </Text>

        <Text style={[styles.subtitle, { color: colors.secondaryText }]}>
          Every story, all in one place.
        </Text>

        <Button
          onPress={handleGetStarted}
          text="Get Started"
          iconShown={false}
          loading={isLoading}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
  },

  circle: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },

  illustration: {
    width: width * 0.55,
    height: width * 0.55,
    position: "absolute",
    top: "28%",
    alignSelf: "center",
  },

  floatingIcon: {
    position: "absolute",
  },

  bottomContent: {
    position: "absolute",
    bottom: height * 0.07,
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 30,
    gap: 12,
  },

  heading: {
    fontSize: 27,
    fontWeight: "700",
    textAlign: "center",
  },

  subtitle: {
    fontSize: 15,
    textAlign: "center",
    marginBottom: 18,
  },

  button: {
    width: "100%",
    paddingVertical: 17,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonText: {
    fontSize: 16,
    fontWeight: "700",
  },
});
