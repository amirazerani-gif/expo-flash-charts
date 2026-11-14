import { requireNativeView } from 'expo';
import * as React from 'react';
import { processColor, type StyleProp, type ViewStyle } from 'react-native';

import type {
  AnimationConfig,
  LegendConfig,
  LineChartProps,
  LineDataset,
  TouchConfig,
  ValueSelectedEvent,
  XAxisConfig,
  YAxisConfig,
} from './LineChart.types';

type NativeLineDataset = Omit<LineDataset, 'color'> & { color?: number };

type NativeLineChartProps = {
  datasets: NativeLineDataset[];
  xAxis?: XAxisConfig;
  yAxisLeft?: YAxisConfig;
  yAxisRight?: YAxisConfig;
  legend?: LegendConfig;
  touch?: TouchConfig;
  animation?: AnimationConfig;
  onValueSelected?: (event: { nativeEvent: ValueSelectedEvent }) => void;
  onNothingSelected?: () => void;
  style?: StyleProp<ViewStyle>;
};

const NativeLineChart = requireNativeView<NativeLineChartProps>(
  'ExpoFlashCharts',
  'FlashLineChartView'
);

function toNativeColor(color?: string): number | undefined {
  if (color == null) return undefined;
  const processed = processColor(color);
  return typeof processed === 'number' ? processed : undefined;
}

export default function LineChart({
  datasets,
  xAxis,
  yAxisLeft,
  yAxisRight,
  legend,
  touch,
  animation,
  onValueSelected,
  onNothingSelected,
  style,
}: LineChartProps) {
  const nativeDatasets = React.useMemo<NativeLineDataset[]>(
    () => datasets.map(({ color, ...rest }) => ({ ...rest, color: toNativeColor(color) })),
    [datasets]
  );

   const handleValueSelected = React.useCallback(
     (event: { nativeEvent: ValueSelectedEvent }) => onValueSelected?.(event.nativeEvent),
     [onValueSelected]
   );
   const handleNothingSelected = React.useCallback(
     () => onNothingSelected?.(),
     [onNothingSelected]
   );

  return (
    <NativeLineChart
      datasets={nativeDatasets}
      xAxis={xAxis}
      yAxisLeft={yAxisLeft}
      yAxisRight={yAxisRight}
      legend={legend}
      touch={touch}
      animation={animation}
      onValueSelected={onValueSelected ? handleValueSelected : undefined}
      onNothingSelected={onNothingSelected ? handleNothingSelected : undefined}
      style={style}
    />
  );
}
