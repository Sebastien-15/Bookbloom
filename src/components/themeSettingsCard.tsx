import { Pressable, Text, View } from "react-native";
import Card from "./card";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";
import { Colors } from "../database/controllers/ThemeController/colors";

export default function ThemeSettingCard({ styles }: any) {
  const { setting, changeColorPalette, colors } = useThemeProvider();
  const titleCase = (str: string) =>
    str.replace(/\b\w/g, (char) => char.toUpperCase());
  return (
    <Card>
      <View style={{ width: "100%", rowGap: 10 }}>
        <Text style={styles.container__headerText}>Themes</Text>
        <View style={styles.itemContainer__layout}>
          {Object.keys(Colors).map((item, index) => {
            const active = !setting ? false : setting.color_palette === item;

            return (
              <Pressable
                key={index}
                onPress={() =>
                  !active ? changeColorPalette({ color_palette: item }) : null
                }
                style={({ pressed }) => [
                  [styles.option, active && styles.selectedOption],
                  {
                    opacity: pressed ? 0.8 : 1,
                    transform: [{ scale: pressed ? 0.95 : 1 }],
                  },
                ]}
              >
                <Text style={styles.optionText}>
                  {titleCase(item.split("_").join(" "))}
                </Text>

                <View style={[styles.radio, active && styles.radioActive]}>
                  {active && <View style={styles.dot} />}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Card>
  );
}
