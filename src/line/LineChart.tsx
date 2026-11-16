import { requireNativeView } from 'expo';
import * as React from 'react';
import { processColor, type StyleProp, type ViewStyle } from 'react-native';

import type {
  AnimationConfig,
  LegendConfig,
  LineChartProps,
  LineChartRef,
  LineDataset,
  LinePoint,
  StreamingConfig,
  TouchConfig,
  ValueSelectedEvent,
  XAxisConfig,
  YAxisConfig,
} from './LineChart.types';

type NativeLineDataset = Omit<LineDataset, 'color'> & { color?: number };

// What the native view's ref holds: the AsyncFunctions declared in the module's View block.
type NativeLineChartRef = {
  append(datasetIndex: number, points: LinePoint[]): Promise<void>;
  setData(datasets: NativeLineDataset[]): Promise<void>;
  clear(): Promise<void>;
  moveToX(x: number): Promise<void>;
  setVisibleXRange(range: number): Promise<void>;
};

type NativeLineChartProps = {
  datasets: NativeLineDataset[];
  xAxis?: XAxisConfig;
  yAxisLeft?: YAxisConfig;
  yAxisRight?: YAxisConfig;
  legend?: LegendConfig;
  touch?: TouchConfig;
  animation?: AnimationConfig;
  streaming?: StreamingConfig;
  onValueSelected?: (event: { nativeEvent: ValueSelectedEvent }) => void;
  onNothingSelected?: () => void;
  style?: StyleProp<ViewStyle>;
  ref?: React.Ref<NativeLineChartRef>;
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

// Used by the `datasets` prop and by ref.setData, so both convert colors the same way.
function toNativeDatasets(datasets: LineDataset[]): NativeLineDataset[] {
  return datasets.map(({ color, ...rest }) => ({ ...rest, color: toNativeColor(color) }));
}

export default function LineChart({
  datasets,
  xAxis,
  yAxisLeft,
  yAxisRight,
  legend,
  touch,
  animation,
  streaming,
  onValueSelected,
  onNothingSelected,
  style,
  ref,
}: LineChartProps & { ref?: React.Ref<LineChartRef> }) {
  const nativeRef = React.useRef<NativeLineChartRef>(null);

  const nativeDatasets = React.useMemo(() => toNativeDatasets(datasets), [datasets]);

  const handleValueSelected = React.useCallback(
    (event: { nativeEvent: ValueSelectedEvent }) => onValueSelected?.(event.nativeEvent),
    [onValueSelected]
  );
  const handleNothingSelected = React.useCallback(() => onNothingSelected?.(), [onNothingSelected]);

  // The ref the library user receives: the public contract, forwarding to the native ref.
  React.useImperativeHandle(ref, (): LineChartRef => {
    const view = () => {
      const current = nativeRef.current;
      if (!current) throw new Error('LineChart: the native view is not mounted');
      return current;
    };
    return {
      append: async (datasetIndex, points) => view().append(datasetIndex, points),
      setData: async (next) => view().setData(toNativeDatasets(next)),
      clear: async () => view().clear(),
      moveToX: async (x) => view().moveToX(x),
      setVisibleXRange: async (range) => view().setVisibleXRange(range),
    };
  }, []);

  return (
    <NativeLineChart
      ref={nativeRef}
      datasets={nativeDatasets}
      xAxis={xAxis}
      yAxisLeft={yAxisLeft}
      yAxisRight={yAxisRight}
      legend={legend}
      touch={touch}
      animation={animation}
      streaming={streaming}
      onValueSelected={onValueSelected ? handleValueSelected : undefined}
      onNothingSelected={onNothingSelected ? handleNothingSelected : undefined}
      style={style}
    />
  );
}
