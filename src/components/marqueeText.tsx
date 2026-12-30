import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Text,
  View,
} from "react-native";
import { MarqueeProps } from "../database/utils/types";



export default function MarqueeText({
  children,
  maxWidth = 200,
  containerStyle,
  speed = 40,
  pause = 1500,
  ...textProps
}: MarqueeProps) {
  const [textWidth, setTextWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;

  const measured = textWidth > 0;
  const containerWidth = measured ? Math.min(textWidth, maxWidth) : maxWidth;
  const overflow = textWidth - containerWidth; // 0 unless text is wider than maxWidth
  const shouldScroll = overflow > 1;

  useEffect(() => {
    translateX.setValue(0);
    if (!shouldScroll) return;

    const duration = (overflow / speed) * 1000;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(pause),
        Animated.timing(translateX, {
          toValue: -overflow,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.delay(pause),
        Animated.timing(translateX, {
          toValue: 0,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [shouldScroll, overflow, speed, pause, translateX]);

  return (
    <View
      style={[
        {
          overflow: "hidden",
          width: containerWidth,
          opacity: measured ? 1 : 0,
        },
        containerStyle,
      ]}
    >
      <Animated.View
        style={{
          width: 5000,
          flexDirection: "row",
          transform: [{ translateX }],
        }}
      >
        <Text
          {...textProps}
          numberOfLines={1}
          style={[textProps.style, { flexShrink: 0 }]}
          onLayout={(e) => setTextWidth(e.nativeEvent.layout.width)}
        >
          {children}
        </Text>
      </Animated.View>
    </View>
  );
}
