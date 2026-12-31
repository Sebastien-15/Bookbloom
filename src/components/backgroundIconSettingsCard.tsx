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
import { useGlobalModal } from "./confirmationModal";

export default function BackgroundIconSettingsCard() {
  const { colors } = useThemeProvider();
  const { showConfirm } = useGlobalModal();
  const {
    changeIconPack,
    iconPack,
    changeAnimateBackground,
    animateBackground,
    isLoading,
  } = useIconPackProvider();
  const styles = createStyles(colors);
  const titleCase = (str: string) =>
    str.replace(/\b\w/g, (char) => char.toUpperCase());

  const HandleToggle = () => {
    animateBackground
      ? changeAnimateBackground({ animate_background: false })
      : showConfirm({
          loading: isLoading,
          title: "Animate Icons?",
          message:
            "Adds a subtle up-and-down animation to background icons. May increase battery usage and affect performance on older devices.",
          onConfirm: () =>
            changeAnimateBackground({ animate_background: true }),
        });
  };
  return (
    <Card>
      <View style={{ width: "100%", rowGap: 30 }}>
        <Text style={styles.container__headerText}>Background Icon Pack</Text>
        <View
          style={[
            styles.itemContainer__layout,
            { flexDirection: "row", flexWrap: "wrap", rowGap: 20 },
          ]}
        >
          {(
            Object.entries(ICON_PACKS) as [IconPack, readonly IoniconName[]][]
          ).map(([item, icons], index) => {
            const active = iconPack === item;

            return (
              <View
                style={[styles.option__layout, { width: "33.33%" }]}
                key={index}
              >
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

        <Pressable
          onPress={() => HandleToggle()}
          style={({ pressed }) => [
            styles.toggleContainer__layout,
            {
              opacity: pressed ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.95 : 1 }],
            },
          ]}
        >
          <Text style={{ color: colors.text, fontWeight: 500, fontSize: 16 }}>
            Animate Icons?
          </Text>
          <View style={styles.toggle__layout}>
            <View
              style={[
                styles.toggle__itemLayout,
                {
                  borderTopLeftRadius: 10,
                  borderBottomLeftRadius: 10,
                },
                animateBackground
                  ? {
                      backgroundColor: colors.primary,
                      borderTopLeftRadius: 10,
                      borderBottomLeftRadius: 10,
                    }
                  : null,
              ]}
            >
              <Text
                style={[
                  {
                    color: colors.text,
                    fontWeight: 500,
                  },
                  animateBackground ? { color: colors.white } : null,
                ]}
              >
                Yes
              </Text>
            </View>
            <View
              style={[
                styles.toggle__itemLayout,
                {
                  borderTopRightRadius: 10,
                  borderBottomRightRadius: 10,
                },
                !animateBackground
                  ? {
                      backgroundColor: colors.primary,
                      borderTopRightRadius: 10,
                      borderBottomRightRadius: 10,
                    }
                  : null,
              ]}
            >
              <Text
                style={[
                  {
                    color: colors.text,
                    fontWeight: 500,
                  },
                  !animateBackground ? { color: colors.white } : null,
                ]}
              >
                No
              </Text>
            </View>
          </View>
        </Pressable>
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

    toggleContainer__layout: {
      width: "100%",
      justifyContent: "space-between",
      flexDirection: "row",
      alignItems: "center",
    },

    toggle__layout: {
      width: "40%",
      borderRadius: 10,
      borderColor: colors.border,
      borderWidth: 0.5,
      flexDirection: "row",
    },

    toggle__itemLayout: {
      width: "50%",
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: 10,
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
