import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";

import { StyleSheet, View, Text, Animated } from "react-native";

import Ionicons from "@react-native-vector-icons/ionicons";

import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import { ColorPalette } from "../database/controllers/ThemeController/colors";

type MessageType = "success" | "error" | "info";

interface MessageConfig {
  title: string;
  message: string;
  type?: MessageType;
  duration?: number;
}

interface MessageContextType {
  showMessage: (config: MessageConfig) => void;
}

const MessageContext = createContext<MessageContextType | null>(null);

export function MessageModalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);

  const [config, setConfig] = useState<MessageConfig | null>(null);
  const [visible, setVisible] = useState(false);

  const progress = useRef(new Animated.Value(1)).current;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Dismiss notification immediately
  const dismissMessage = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    progress.stopAnimation();
    progress.setValue(0);
    setVisible(false);
  }, [progress]);

  // Display a new notification
  const showMessage = useCallback(
    (newConfig: MessageConfig) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      progress.stopAnimation();
      progress.setValue(1);

      setConfig(newConfig);
      setVisible(true);
    },
    [progress],
  );

  // Handle countdown timer and progress animation
  useEffect(() => {
    if (!visible || !config) return;

    const duration = config.duration ?? 3000;

    progress.setValue(1);

    Animated.timing(progress, {
      toValue: 0,
      duration,
      useNativeDriver: false,
    }).start();

    timeoutRef.current = setTimeout(() => {
      dismissMessage();
    }, duration);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      progress.stopAnimation();
    };
  }, [visible, config, progress, dismissMessage]);

  // Notification icon and color
  const getMessageStyle = () => {
    switch (config?.type ?? "info") {
      case "success":
        return {
          icon: "checkmark-circle",
          color: "#2EAD67",
        };

      case "error":
        return {
          icon: "close-circle",
          color: "#E05252",
        };

      default:
        return {
          icon: "information-circle",
          color: colors.primary,
        };
    }
  };

  const messageStyle = getMessageStyle();

  return (
    <MessageContext.Provider value={{ showMessage }}>
      <View style={{ flex: 1 }}>
        {children}

        {visible && (
          <View style={styles.overlay} pointerEvents="box-none">
            <View style={styles.notificationLayout}>
              {/* Notification content */}
              <View style={styles.messageContainer}>
                <Ionicons
                  name={messageStyle.icon as any}
                  size={28}
                  color={messageStyle.color}
                />

                <View style={styles.textContainer}>
                  <Text style={styles.title}>{config?.title}</Text>

                  <Text style={styles.message}>{config?.message}</Text>
                </View>
              </View>

              {/* Countdown progress bar */}
              <View style={styles.progressBackground}>
                <Animated.View
                  style={[
                    styles.progressBar,
                    {
                      width: progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: ["0%", "100%"],
                      }),
                      backgroundColor: messageStyle.color,
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        )}
      </View>
    </MessageContext.Provider>
  );
}

export function useMessageModal() {
  const context = useContext(MessageContext);

  if (!context) {
    throw new Error(
      "useMessageModal must be wrapped within a <MessageModalProvider />",
    );
  }

  return context;
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    overlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      zIndex: 9999,
      alignItems: "center",
      paddingTop: 55,
      backgroundColor: "transparent",
    },

    notificationLayout: {
      width: "90%",
      backgroundColor: colors.card_1,
      borderRadius: 12,
      overflow: "hidden",
      elevation: 8,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 3,
      },
      shadowOpacity: 0.2,
      shadowRadius: 5,
    },

    messageContainer: {
      minHeight: 75,
      backgroundColor: colors.card_1,
      borderWidth: 1,
      borderColor: colors.border,
      borderBottomWidth: 0,
      padding: 15,
      flexDirection: "row",
      alignItems: "center",
      columnGap: 12,
    },

    textContainer: {
      flex: 1,
      flexDirection: "column",
      rowGap: 3,
    },

    title: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "700",
    },

    message: {
      color: colors.secondaryText,
      fontSize: 12,
    },

    progressBackground: {
      width: "100%",
      height: 4,
      backgroundColor: colors.border,
      overflow: "hidden",
    },

    progressBar: {
      height: "100%",
    },
  });
