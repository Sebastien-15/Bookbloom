import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  BackHandler,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import { Portal } from "@gorhom/portal";
import { Platform } from "expo";
import { useNavigation } from "@react-navigation/native";

export default function SimpleModal({
  children,
  visible,
  setVisible,
  title,
  maxHeight = "70%",
}: {
  children: React.ReactNode;
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
  title: string;
  maxHeight?: string;
}) {
  const { colors } = useThemeProvider();
  const navigation = useNavigation();
  const styles = createStyles(colors);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [renderModal, setRenderModal] = useState(visible);

  useEffect(() => {
    if (!visible) return;

    if (Platform.OS == "android") {
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          setVisible(false);
          return true;
        },
      );

      return () => subscription.remove();
    } else {
      const unsubscribe = navigation.addListener("beforeRemove", (event) => {
        event.preventDefault();
        setVisible(false);
      });

      return unsubscribe;
    }
  }, [visible, setVisible]);

  useEffect(() => {
    if (visible) {
      setRenderModal(true);

      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          setRenderModal(false);
        }
      });
    }
  }, [visible, fadeAnim]);

  if (!renderModal) return null;

  return (
    <Portal>
      <Animated.View
        pointerEvents={visible ? "auto" : "none"}
        style={[
          styles.overlay,
          {
            opacity: fadeAnim,
          },
        ]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => setVisible(false)}
        />

        <View style={[styles.modal, { maxHeight }]}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>

            <Pressable onPress={() => setVisible(false)} hitSlop={10}>
              <Text style={styles.close}>✕</Text>
            </Pressable>
          </View>

          {children}
        </View>
      </Animated.View>
    </Portal>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    overlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: colors.overlay,
      justifyContent: "flex-end",
      zIndex: 999,
      elevation: 999,
    },
    modal: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 22,
      paddingBottom: 35,
      rowGap: 30,
      width: "100%",
    },
    header: {
      width: "100%",
      justifyContent: "space-between",
      flexDirection: "row",
    },
    title: {
      fontSize: 23,
      fontWeight: "700",
      color: colors.text,
    },
    close: {
      fontSize: 24,
      color: colors.primaryDark,
    },
  });
