import { StyleSheet, Text, View } from "react-native";
import { colors } from "../themes";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Header({
  headerText,
  headerSubText,
  icon,
}: {
  headerText: string;
  headerSubText: string;
  icon?: React.ReactNode;
}) {
  return (
    <SafeAreaView edges={["top"]} style={styles.safeAreaBackground}>
      <View style={styles.header__layout}>
        {icon}
        <View style={styles.header__textContainer}>
          <Text style={styles.header__mainText}>{headerText}</Text>
          <Text style={styles.header__subText}>{headerSubText}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeAreaBackground: {
    backgroundColor: colors.background,
  },

  header__layout: {
    width: "100%",
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    columnGap: 10,
  },

  header__textContainer: {
    flexDirection: "column",
  },

  header__mainText: {
    color: colors.text,
    fontWeight: 700,
    fontSize: 24,
  },

  header__subText: {
    color: colors.secondaryText,
    fontSize: 14,
  },
});
