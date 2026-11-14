import React from "react";
import { Modal, View, Pressable, StyleSheet, Dimensions } from "react-native";
import { Image } from "expo-image";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import Button from "./button";

const { width, height } = Dimensions.get("window");

interface BookImageModalProps {
  visible: boolean;
  onClose: () => void;
  image: string | null;
}

export default function BookImageModal({
  visible,
  onClose,
  image,
}: BookImageModalProps) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.content}>
          {/* <Button
            text="Close"
            iconShown={false}
            style={styles.closeButton}
            onPress={onClose}
          /> */}

          {image && (
            <Image
              source={{ uri: image }}
              contentFit="contain"
              style={styles.bookImage}
              transition={200}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: "center",
      alignItems: "center",
    },
    content: {
      width: width * 0.85,
      height: height * 0.7,
      alignItems: "center",
      justifyContent: "center",
    },
    bookImage: {
      width: "100%",
      height: "90%",
    },
    closeButton: {
      position: "absolute",
      top: 30,
      right: 0,
      zIndex: 2,
      width: "25%",
    },
  });
