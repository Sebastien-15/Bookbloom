import React from "react";
import { View, StyleSheet } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

interface RatingStarsProps {
  rating: number;
  size?: number;
  color?: string;
}

export default function RatingStars({
  rating,
  size = 20,
  color = "#E5A34B",
}: RatingStarsProps) {
  return (
    <View style={styles.container}>
      {[1, 2, 3, 4, 5].map((star) => {
        const fill = Math.max(0, Math.min(1, rating - (star - 1)));

        return (
          <View key={star} style={{ width: size, height: size }}>
            <Ionicons
              name="star-outline"
              size={size}
              color={color}
              style={StyleSheet.absoluteFill}
            />

            <View
              style={{
                width: `${fill * 100}%`,
                height: "100%",
                overflow: "hidden",
              }}
            >
              <Ionicons name="star" size={size} color={color} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
});
