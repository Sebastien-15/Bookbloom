import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, Easing } from "react-native";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import FloatingIcon, { ShootingStar } from "./floatingIcon";

// Reuse your existing components

export default function BookLoader() {
  const { colors } = useThemeProvider();

  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.04,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => animation.stop();
  }, [pulse]);

  const icons = [
    { name: "heart", top: "10%", left: "20%", size: 17 },
    { name: "book-outline", top: "25%", right: "15%", size: 22 },
    { name: "flower-outline", top: "45%", left: "12%", size: 20 },
    { name: "sparkles", top: "65%", right: "18%", size: 18 },
    { name: "leaf-outline", top: "15%", right: "40%", size: 19 },
    { name: "star-outline", top: "75%", left: "35%", size: 17 },
  ];

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.circle,
          {
            backgroundColor: colors.primary,
            transform: [{ scale: pulse }],
          },
        ]}
      >
        {icons.map((icon, index) => (
          <FloatingIcon key={index} {...icon} color={colors.background} />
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
      </Animated.View>

      <Text style={[styles.loadingText, { color: colors.text }]}>
        Loading your library...
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 24,
  },
  circle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 15,
    fontWeight: "500",
  },
});
