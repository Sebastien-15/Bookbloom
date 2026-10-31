import React, { memo, useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { PieChart } from "react-native-gifted-charts";
import { ColorPalette } from "../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../database/controllers/ThemeController/themeProvider";

const chartColors = [
  "#C77D70",
  "#A9826D",
  "#89957C",
  "#A18AB1",
  "#D8A16F",
  "#788FA0",
  "#9E5F58",
  "#C39AAB",
  "#8D8178",
  "#D8C2BC",
];

type ChartEntry = {
  text: string;
  value: number;
};

function DonutGraphComponent({
  title,
  data,
}: {
  title: string;
  data: ChartEntry[];
}) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  const chartData = useMemo(
    () =>
      data.map((entry, index) => ({
        text: entry.text,
        value: entry.value,
        color: chartColors[index % chartColors.length],
      })),
    [data],
  );

  return (
    <View style={styles.container__layout}>
      <Text style={styles.container__headerText}>{title}</Text>

      <PieChart
        data={chartData}
        donut
        radius={60}
        innerRadius={40}
        innerCircleColor={colors.input}
      />

      <View style={styles.legendList_layout}>
        {chartData.map((entry, index) => (
          <View
            style={styles.legendContainer__layout}
            key={`${entry.text}-${index}`}
          >
            <View style={[styles.bubble, { backgroundColor: entry.color }]} />
            <View
              style={{
                width: "80%",
                justifyContent: "space-between",
                flexDirection: "row",
              }}
            >
              <Text style={styles.legendContainer__legendText}>
                {entry.text}
              </Text>
              <Text style={styles.legendContainer__legendText}>
                {entry.value}%
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

export default memo(DonutGraphComponent);

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container__layout: {
      width: "47.5%",
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.input,
      padding: 10,
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
      rowGap: 20,
    },
    container__headerText: {
      color: colors.text,
      fontWeight: "700",
      fontSize: 12,
    },
    legendList_layout: {
      flexDirection: "column",
      width: "100%",
      rowGap: 10,
    },
    legendContainer__layout: {
      width: "100%",
      flexDirection: "row",
      columnGap: 5,
      justifyContent: "flex-start",
      alignItems: "center",
    },
    legendContainer__legendText: {
      fontSize: 10,
      fontWeight: "500",
      color: colors.text,
    },
    bubble: {
      width: 10,
      height: 10,
      borderRadius: 10,
    },
  });
