import Ionicons from "@react-native-vector-icons/ionicons";
import {
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";

export default function AddBookOptionsButton({
  mainText,
  subText,
  icon,
  onPress,
}: {
  mainText: string;
  subText: string;
  icon: React.ReactNode;
  onPress?: () => void;
}) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  return (
    <Pressable
      style={({ pressed }) => [
        styles.container__layout,
        {
          opacity: pressed ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
      onPress={onPress}
    >
      {icon}
      <View style={styles.container__textContainerLayout}>
        <Text style={styles.container__mainText}>{mainText}</Text>
        <Text style={styles.container__subText}>{subText}</Text>
      </View>
      <Ionicons
        name="arrow-forward"
        style={{ alignSelf: "center" }}
        color={colors.text}
      />
    </Pressable>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container__layout: {
      borderWidth: 0.5,
      borderColor: colors.border,
      borderRadius: 10,
      flexDirection: "row",
      justifyContent: "space-between",
      width: "100%",
      padding: 10,
      backgroundColor: colors.background,
    },

    container__textContainerLayout: {
      flexDirection: "column",
      rowGap: 5,
      width: "70%",
    },

    container__mainText: {
      color: colors.text,
      fontWeight: 700,
      fontSize: 16,
    },

    container__subText: {
      color: "grey",
      fontSize: 12,
    },
  });
