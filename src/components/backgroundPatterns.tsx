import React from "react";
import {
  Animated,
  Easing,
  View,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useIconPackProvider } from "../database/controllers/IconPackController/iconPackProvider";
import { ICON_PACKS } from "../database/controllers/IconPackController/iconPacks";
import { useEffect, useRef } from "react";

interface BackgroundPatternProps {
  color: string;
  backgroundColor: string;
  opacity?: number;
  iconSize?: number;
  spacing?: number;
}

function FloatingIcon({
  children,
  delay = 0,
  animate = true,
}: {
  children: React.ReactNode;
  delay?: number;
  animate: boolean;
}) {
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animate) {
      translateY.stopAnimation();
      translateY.setValue(0);
      return;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(translateY, {
          toValue: -10,
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => {
      animation.stop();
      translateY.stopAnimation();
      translateY.setValue(0);
    };
  }, [animate, delay, translateY]);

  return (
    <Animated.View style={{ transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}
// Generates a consistent pseudo-random number between 0 and 1.
function getRandom(row: number, column: number, seed: number) {
  const value =
    Math.sin(row * 127.1 + column * 311.7 + seed * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

export default function BackgroundPattern({
  color,
  backgroundColor,
  opacity = 0.08,
  iconSize = 24,
  spacing = 85,
}: BackgroundPatternProps) {
  const { width, height } = useWindowDimensions();
  const { iconPack, animateBackground } = useIconPackProvider();

  const ICONS = ICON_PACKS[iconPack ? iconPack : "none"];

  const columns = Math.ceil(width / spacing) + 2;
  const rows = Math.ceil(height / spacing) + 2;

  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundColor,
          overflow: "hidden",
        },
      ]}
    >
      {ICONS.length > 0 &&
        Array.from({ length: rows }).map((_, row) =>
          Array.from({ length: columns }).map((_, column) => {
            const index = (row * columns + column) % ICONS.length;
            const offset = row % 2 === 0 ? 0 : spacing / 2;

            const sizeVariation = 0.65 + getRandom(row, column, 1) * 0.7;
            const rotation = Math.floor(getRandom(row, column, 2) * 360);

            const size = iconSize * sizeVariation;

            return (
              <View
                key={`${row}-${column}`}
                style={{
                  position: "absolute",
                  left: column * spacing + offset - iconSize * 0.2,
                  top: row * spacing - iconSize * 0.2,
                  width: iconSize * 1.4,
                  height: iconSize * 1.4,
                  alignItems: "center",
                  justifyContent: "center",
                  transform: [{ rotate: `${rotation}deg` }],
                }}
              >
                <FloatingIcon
                  delay={getRandom(row, column, 3) * 2000}
                  animate={animateBackground}
                >
                  <Ionicons
                    name={ICONS[index]}
                    size={size}
                    color={color}
                    style={{ opacity }}
                  />
                </FloatingIcon>
              </View>
            );
          }),
        )}
    </View>
  );
}
