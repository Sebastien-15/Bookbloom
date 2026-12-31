import { StyleSheet, Text, View } from "react-native";
import { test } from "../../themes";
import Ionicons from "@react-native-vector-icons/ionicons";
import AddBookOptionsButton from "../../components/addBookOptionsBtn";
import { ColorPalette } from "../../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../../database/controllers/ThemeController/themeProvider";
import PatternScreen from "../../components/patternScreen";

export default function AddBookOptions({ navigation }: any) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  return (
    <PatternScreen style={{ width: "100%", height: "100%" }}>
      <View style={[test.styles.centerContainer, styles.container__layout]}>
        <View style={styles.header__layout}>
          <Ionicons name="book" color={colors.primary} size={50} />
          <Text style={styles.header__mainText}>Add Book</Text>
          <Text style={styles.header__subText}>
            How would you like to add this book?
          </Text>
        </View>
        <View style={styles.buttonContainer__layout}>
          <AddBookOptionsButton
            mainText="Scan Barcode"
            subText="Use your camera to scan the book's barcode and automatically fill in the details (if available)"
            icon={
              <Ionicons
                name="barcode-outline"
                color={colors.primary}
                size={45}
              />
            }
            onPress={() => navigation.navigate("AddBookScanner")}
          />
          <AddBookOptionsButton
            mainText="Manual Entry"
            subText="Enter the book details yourself"
            icon={
              <Ionicons
                name="pencil-outline"
                color={colors.primary}
                size={45}
              />
            }
            onPress={() => navigation.navigate("AddBookManual")}
          />
        </View>
      </View>
    </PatternScreen>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container__layout: {
      rowGap: 70,
    },

    buttonContainer__layout: {
      flexDirection: "column",
      rowGap: 20,
    },

    header__layout: {
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      width: "100%",
      rowGap: 5,
    },

    header__mainText: {
      color: colors.text,
      fontSize: 30,
      fontWeight: 700,
    },

    header__subText: {
      color: colors.text,
      fontSize: 15,
    },
  });
