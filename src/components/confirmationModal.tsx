import React, { createContext, useContext, useState } from "react";
import { StyleSheet, View, Text, Modal, TouchableOpacity } from "react-native";
import Button from "./button";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import { ColorPalette } from "../database/controllers/ThemeController/colors";

interface ModalConfig {
  title: string;
  message: string;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void | Promise<void>;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
}

interface ModalContextType {
  showConfirm: (config: ModalConfig) => void;
}

const ModalContext = createContext<ModalContextType | null>(null);

export function GlobalModalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  const [visible, setVisible] = useState(false);
  const [config, setConfig] = useState<ModalConfig | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const showConfirm = (newConfig: ModalConfig) => {
    setConfig(newConfig);
    setVisible(true);
    loading;
    setLoading;
  };

  const handleConfirm = async () => {
    if (config?.onConfirm) {
      setLoading(true);
      await config.onConfirm();
    }
    setVisible(false);
    setLoading(false);
  };

  const handleCancel = async () => {
    if (config?.onCancel) {
      setLoading(true);
      await config.onCancel();
    }
    setVisible(false);
    setLoading(false);
  };

  return (
    <ModalContext.Provider value={{ showConfirm }}>
      {children}

      <Modal
        animationType="fade"
        transparent={true}
        visible={visible}
        statusBarTranslucent
        navigationBarTranslucent
        presentationStyle="overFullScreen"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.content}>
            <View style={styles.iconBox__layout}>
              <Ionicons name="warning" size={50} color={colors.primary} />
            </View>
            <View style={styles.textContainer__layout}>
              <Text style={styles.textContainer__title}>
                {config?.title || "Are you sure?"}
              </Text>
              <Text style={styles.textContainer__message}>
                {config?.message || ""}
              </Text>
            </View>

            <View style={styles.buttonContainer__layout}>
              <Button
                text={config?.cancelText || "Cancel"}
                iconShown={false}
                style={{
                  backgroundColor: colors.card_2,
                  borderWidth: 0.5,
                  borderColor: colors.border,
                  width: "45%",
                }}
                textColor={colors.primary}
                onPress={handleCancel}
              />
              <Button
                text={config?.confirmText || "Confirm"}
                style={{ width: "45%" }}
                iconShown={false}
                onPress={handleConfirm}
                loading={loading}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ModalContext.Provider>
  );
}

export function useGlobalModal() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error(
      "useGlobalModal must be wrapped within a <GlobalModalProvider />",
    );
  }
  return context;
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    overlay: {
      backgroundColor: colors.overlay,
      justifyContent: "center",
      alignItems: "center",
      width: "100%",
      height: "100%",
    },
    content: {
      width: "80%",
      backgroundColor: colors.background,
      borderRadius: 10,
      padding: 20,
      alignItems: "center",
      justifyContent: "center",
      rowGap: 20,
    },

    iconBox__layout: {
      justifyContent: "center",
      alignItems: "center",
      padding: 10,
      backgroundColor: colors.card_2,
      borderRadius: 100,
    },

    textContainer__layout: {
      flexDirection: "column",
      rowGap: 10,
      alignItems: "center",
      justifyContent: "center",
    },

    textContainer__title: {
      fontSize: 20,
      fontWeight: "bold",
      color: colors.text,
      textAlign: "center",
    },

    textContainer__message: {
      fontSize: 14,
      color: colors.secondaryText,
      textAlign: "center",
    },

    buttonContainer__layout: {
      flexDirection: "row",
      width: "100%",
      columnGap: "5%",
      justifyContent: "center",
    },
  });
