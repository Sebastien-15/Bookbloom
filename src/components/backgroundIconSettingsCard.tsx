import { Pressable, StyleSheet, Text, View } from "react-native";
import Card from "./card";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import {
  ColorPalette,
  Colors,
} from "../database/controllers/ThemeController/colors";
import { useIconPackProvider } from "../database/controllers/IconPackController/iconPackProvider";
import {
  ICON_PACKS,
  type IconPack,
  type IoniconName,
} from "../database/controllers/IconPackController/iconPacks";
import Ionicons from "@react-native-vector-icons/ionicons";

export default function BackgroundIconSettingsCard() {
  const { colors } = useThemeProvider();
  const { changeIconPack, iconPack } = useIconPackProvider();
  const styles = createStyles(colors);
  const titleCase = (str: string) =>
    str.replace(/\b\w/g, (char) => char.toUpperCase());
  return (
    <Card>
      <View style={{ width: "100%", rowGap: 10 }}>
        <Text style={styles.container__headerText}>Background Icon Pack</Text>
        <View
          style={[
            styles.itemContainer__layout,
            { flexDirection: "row", flexWrap: "wrap", rowGap: 20 },
          ]}
        >
          {(
            Object.entries(ICON_PACKS) as [IconPack, readonly IoniconName[]][]
          ).map(([item, icons]) => {
            const active = iconPack === item;

            return (
              <View style={[styles.option__layout, { width: "33.33%" }]}>
                <Pressable
                  onPress={() =>
                    !active ? changeIconPack({ icon_pack: item }) : null
                  }
                  style={({ pressed }) => [
                    styles.option,
                    active && styles.selectedOption,
                    {
                      opacity: pressed ? 0.8 : 1,
                      transform: [{ scale: pressed ? 0.95 : 1 }],
                    },
                  ]}
                >
                  <View style={[styles.radio, active && styles.radioActive]}>
                    {active && <View style={styles.dot} />}
                  </View>

                  <View style={styles.iconPreview}>
                    {icons.length === 0 ? (
                      <Ionicons
                        name="ban-outline"
                        size={36}
                        color={colors.text}
                        style={{ marginTop: 10 }}
                      />
                    ) : (
                      icons
                        .slice(0, 9)
                        .map((icon, index) => (
                          <Ionicons
                            key={`${icon}-${index}`}
                            name={icon}
                            size={16}
                            color={colors.text}
                          />
                        ))
                    )}
                  </View>
                </Pressable>
              </View>
            );
          })}
        </View>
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

    itemContainer__layout: {
      width: "100%",
    },

    item__Layout: {
      flexDirection: "row",
      justifyContent: "space-evenly",
      alignItems: "center",
      paddingVertical: 10,
    },

    item__mainText: {
      // color: colors.text,
      fontSize: 12,
      width: "70%",
    },

    item__divider: {
      alignSelf: "center",
      width: "100%",
      height: 0.5,
      backgroundColor: "grey",
    },
    option__layout: {
      width: "30%",
      height: 100,
      justifyContent: "center",
      alignItems: "center",
    },
    option: {
      minHeight: 110,
      borderRadius: 10,
      width: "100%",
      padding: 10,
      rowGap: 10,
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "flex-start",
    },
    selectedOption: {
      backgroundColor: colors.card_2,
    },
    optionText: {
      color: colors.text,
      fontSize: 15,
    },
    radio: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    radioActive: {
      borderColor: colors.primary,
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.primary,
    },
    iconPreview: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "center",
      width: "100%",
      gap: 8,
      opacity: 0.5,
    },
  });
