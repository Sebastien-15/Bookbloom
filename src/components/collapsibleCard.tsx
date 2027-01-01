import { Pressable, StyleSheet, Text, View } from "react-native";
import Card from "./card";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useState } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";

export default function CollapsibleCard({
  children,
  headerText,
  rowGap,
}: {
  children: React.ReactNode;
  headerText: string;
  rowGap?: number;
}) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);

  const [isCollapsed, setIsCollapsed] = useState<boolean>(true);

  const handlePress = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <Card>
      <View style={{ width: "100%", rowGap: rowGap ? rowGap : 10 }}>
        <Pressable
          onPress={handlePress}
          style={({ pressed }) => [
            styles.container__headerLayout,
            {
              opacity: pressed ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.95 : 1 }],
            },
          ]}
        >
          <Text style={styles.container__headerText}>
            {headerText ? headerText : "Add Header Text"}
          </Text>
          <Ionicons
            name={isCollapsed ? "arrow-down" : "arrow-up"}
            color={colors.text}
            size={16}
          />
        </Pressable>
        {isCollapsed ? null : children}
      </View>
    </Card>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container__headerText: {
      color: colors.text,
      fontWeight: 700,
      fontSize: 20,
    },

    container__headerLayout: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 10,
    },

    itemContainer__layout: {
      width: "100%",
    },
  });
