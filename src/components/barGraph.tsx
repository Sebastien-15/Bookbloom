import React, { memo, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { BarChart } from "react-native-gifted-charts";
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

function BarGraphComponent({
  title,
  data,
  suffix = "%",
  maxValue = undefined,
  stepValue = undefined,
  noOfSections = undefined,
}: {
  title: string;
  data: ChartEntry[];
  suffix?: string;
  maxValue?: number | undefined;
  stepValue?: number | undefined;
  noOfSections?: number | undefined;
}) {
  const [chartWidth, setChartWidth] = useState(0);
  const { colors } = useThemeProvider();

  const chartData = useMemo(
    () =>
      data.map((entry, index) => ({
        label: entry.text,
        value: entry.value,
        frontColor: chartColors[index % chartColors.length],
        topLabelComponent: () => (
          <Text
            style={{
              fontSize: 10,
              color: chartColors[index % chartColors.length],
              fontWeight: "500",
            }}
          >
            {entry.value}
            {suffix}
          </Text>
        ),
        labelComponent: () => (
          <Text style={{ fontSize: 10, maxWidth: 50, color: colors.text }}>
            {entry.text}
          </Text>
        ),
      })),
    [data],
  );

  const styles = StyleSheet.create({
    container__layout: {
      width: "100%",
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
  });

  return (
    <View
      style={styles.container__layout}
      onLayout={(event) => {
        const width = event.nativeEvent.layout.width;
        setChartWidth((previous) => (previous === width ? previous : width));
      }}
    >
      <Text style={styles.container__headerText}>{title}</Text>

      {chartWidth > 0 && (
        <BarChart
          hideRules
          maxValue={maxValue}
          noOfSections={noOfSections}
          stepValue={stepValue}
          data={chartData}
          spacing={25}
          barBorderRadius={5}
          width={chartWidth * 0.75}
          xAxisLabelsHeight={50}
          xAxisLabelsVerticalShift={30}
          xAxisColor={colors.border}
          yAxisColor={colors.border}
          yAxisTextStyle={{
            fontSize: 12,
            fontWeight: "500",
            color: colors.text,
          }}
        />
      )}
    </View>
  );
}

export default memo(BarGraphComponent);
