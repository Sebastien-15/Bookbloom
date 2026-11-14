import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";

export default function FloatingIcon({
  name,
  size,
  color,
  style,
}: {
  name: string;
  size: number;
  color: string;
  style?: any;
}) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 4000 + Math.random() * 5000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    animation.start();

    return () => {
      animation.stop();
      progress.setValue(0);
    };
  }, [progress]);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -100],
  });

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 130],
  });

  const opacity = progress.interpolate({
    inputRange: [0, 0.65, 1],
    outputRange: [0, 1, 0],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        style,
        {
          opacity,
          transform: [{ translateX }, { translateY }],
        },
      ]}
    >
      <Ionicons name={name as any} size={size} color={color} />
    </Animated.View>
  );
}

export function ShootingStar({
  delay = 0,
  color,
}: {
  delay?: number;
  color: string;
}) {
  const progress = useRef(new Animated.Value(0)).current;

  const [startPosition, setStartPosition] = React.useState({
    top: 15,
    right: -5,
  });

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    let cancelled = false;

    const runAnimation = () => {
      if (cancelled) return;

      // Pick a new starting position
      setStartPosition({
        top: 5 + Math.random() * 65,
        right: -5 + Math.random() * 45,
      });

      progress.setValue(0);

      Animated.timing(progress, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished && !cancelled) {
          timeout = setTimeout(runAnimation, 1800 + Math.random() * 2500);
        }
      });
    };

    timeout = setTimeout(runAnimation, delay);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      progress.stopAnimation();
    };
  }, [delay, progress]);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -500],
  });

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 600],
  });

  const opacity = progress.interpolate({
    inputRange: [0, 0.08, 0.75, 1],
    outputRange: [0, 1, 1, 0],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: `${startPosition.top}%`,
        right: `${startPosition.right}%`,
        opacity,
        transform: [{ translateX }, { translateY }, { rotate: "-50deg" }],
      }}
    >
      <View
        style={{ flexDirection: "row", alignItems: "center", opacity: 0.2 }}
      >
        <Ionicons name="sparkles" size={13} color={color} />
        <View
          style={{
            width: 55,
            height: 2,
            backgroundColor: color,
            borderRadius: 5,
            opacity: 0.65,
          }}
        />
      </View>
    </Animated.View>
  );
}
