import type { StyleProp, ViewStyle } from 'react-native';

export type LinePoint = { x: number; y: number };

export type NumberFormat = {
  type: 'number';
  /** Fixed number of decimal places. Omit to show up to 2, with trailing zeros trimmed (3, 2.5, 0.07). */
  decimals?: number;
  /** Text placed before the number, e.g. '$'. */
  prefix?: string;
  /** Text placed after the number, e.g. '%'. */
  suffix?: string;
};

export type DateFormat = {
  type: 'date';
  /**
   * Treats the value as milliseconds since the Unix epoch and formats it in the device's time zone.
   * Supported pattern letters: yyyy, MM, dd, HH, mm, ss. Other characters are literal, e.g. 'HH:mm:ss'.
   */
  pattern: string;
};

export type LabelsFormat = {
  type: 'labels';
  /** Category names. A value of 0 shows values[0], 1 shows values[1], and so on. Values outside the list show nothing. */
  values: string[];
};

export type ValueFormat = NumberFormat | DateFormat | LabelsFormat;

export type LineDataset = {
  label?: string;
  data: LinePoint[];
  /** Any CSS color string. Converted to a number before it reaches native. */
  color?: string;
  lineWidth?: number;
  mode?: 'linear' | 'cubic' | 'stepped';
  fill?: boolean;
  circles?: boolean;
  drawValues?: boolean;
  /** How the value labels are formatted when `drawValues` is on. */
  valueFormat?: ValueFormat;
  /**
   * Which y-axis this dataset uses. Default: 'left'. A dataset on 'right'
   * switches the right axis on automatically unless `yAxisRight.enabled` is false.
   */
  axis?: 'left' | 'right';
};

export type XAxisConfig = {
  enabled?: boolean;
  position?: 'top' | 'bottom';
  /** In the same units as your data (real timestamps, not offsets). */
  min?: number;
  /** In the same units as your data (real timestamps, not offsets). */
  max?: number;
  /** A hint, not a guarantee: the native library may pick a nearby count to keep labels readable. */
  labelCount?: number;
  /** Floor on the spacing between labels, not a target step. Raise `labelCount` to get more labels. */
  granularity?: number;
  gridLines?: boolean;
  /** How the axis labels are formatted. Omit for the library's default number labels. */
  format?: ValueFormat;
  /**
   * Subtracted from every x value (data, min, max) before it reaches the chart, then added back when
   * labels are formatted and when events report positions. The native chart stores x as a 32-bit float,
   * which cannot hold a millisecond timestamp precisely. Set it to a timestamp near your data, for
   * example the first point's x. Default: 0 (no offset).
   */
  timeReference?: number;
};

export type YAxisConfig = {
  enabled?: boolean;
  min?: number;
  max?: number;
  /** A hint, not a guarantee: the native library may pick a nearby count to keep labels readable. */
  labelCount?: number;
  /** Floor on the spacing between labels, not a target step. Raise `labelCount` to get more labels. */
  granularity?: number;
  gridLines?: boolean;
  /** How the axis labels are formatted. Omit for the library's default number labels. */
  format?: ValueFormat;
};

export type LegendConfig = {
  /** Default: true. */
  enabled?: boolean;
  /** Default: 'bottom'. */
  position?: 'top' | 'bottom';
  /** Default: 'left'. */
  align?: 'left' | 'center' | 'right';
};

/**
 * Every option defaults to true. Inside a ScrollView, set `drag` and `pinchZoom` to false
 * so the page can scroll when a swipe starts on the chart.
 */
export type TouchConfig = {
  /**
   * Tapping (or dragging across) the chart draws crosshair lines on the nearest point.
   * `onValueSelected` and `onNothingSelected` only fire while this is on.
   */
  highlight?: boolean;
  /** One-finger panning when the chart is zoomed in. */
  drag?: boolean;
  /** Pinch to zoom. */
  pinchZoom?: boolean;
  /** Double-tap to zoom in. */
  doubleTapZoom?: boolean;
};

export type AnimationAxis = 'x' | 'y' | 'xy';

export type AnimationEasing =
  | 'linear'
  | 'easeInQuad'
  | 'easeOutQuad'
  | 'easeInOutQuad'
  | 'easeInCubic'
  | 'easeOutCubic'
  | 'easeInOutCubic'
  | 'easeInQuart'
  | 'easeOutQuart'
  | 'easeInOutQuart'
  | 'easeInSine'
  | 'easeOutSine'
  | 'easeInOutSine'
  | 'easeInExpo'
  | 'easeOutExpo'
  | 'easeInOutExpo'
  | 'easeInCirc'
  | 'easeOutCirc'
  | 'easeInOutCirc'
  | 'easeInBounce'
  | 'easeOutBounce'
  | 'easeInOutBounce';

export type AnimationConfig = {
  /**
   * Milliseconds. Passing `animation` at all turns animation on, so `animation={{}}` gives the
   * default animation. Use 0 to turn it off. Default: 800.
   */
  duration?: number;
  /**
   * Which axis builds up. 'x' reveals the line left to right, 'y' grows it up from the baseline,
   * 'xy' does both. Default: 'y'.
   */
  axis?: AnimationAxis;
  /** The speed curve. Default: 'easeOutCubic'. */
  easing?: AnimationEasing;
};

export type StreamingConfig = {
  /** Oldest points are dropped past this count. */
  maxPoints?: number;
  /** Scroll the viewport to the newest point as data arrives. */
  followLatest?: boolean;
  /** Width of the visible x window while following. */
  visibleXRange?: number;
  /** Upper bound on redraws per second. */
  maxFps?: number;
};

export type ValueSelectedEvent = {
  /** Index into `datasets` of the dataset the selected point belongs to. */
  datasetIndex: number;
  /** The point's real x value, with `xAxis.timeReference` already added back. */
  x: number;
  /** The point's data value, as you passed it in, whichever y-axis the dataset uses. */
  y: number;
};

export type LineChartProps = {
  /**
   * Chart data. Whenever this prop changes it replaces everything on the chart, including points added
   * with `ref.append`, so keep the array stable (a module-level constant or `useMemo`) when you use the
   * ref methods. When `streaming` is set, this only seeds the chart once on
   * mount; use `ref.setData` to replace data afterwards.
   */
  datasets: LineDataset[];
  xAxis?: XAxisConfig;
  yAxisLeft?: YAxisConfig;
  yAxisRight?: YAxisConfig;
  legend?: LegendConfig;
  touch?: TouchConfig;
  animation?: AnimationConfig;
  streaming?: StreamingConfig;
  /**
   * Called when a point is selected by tapping, or by dragging across the chart. Fires when the
   * selected point changes, not on every touch move. Needs `touch.highlight` (default: true).
   */
  onValueSelected?: (event: ValueSelectedEvent) => void;
  /** Called when the selection is cleared, for example by tapping empty space. Needs `touch.highlight`. */
  onNothingSelected?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Methods you call through a ref: `ref.current?.append(...)`. Every call crosses to the native side,
 * so each returns a Promise. It resolves when the chart has been updated and rejects, with a message,
 * when the call is invalid (see each method).
 */
export type LineChartRef = {
  /**
   * Adds points to the end of one dataset and redraws once.
   * - Points must be in ascending x order, at or after the dataset's last x. The native library assumes sorted data.
   * - x is a real value: `xAxis.timeReference` is subtracted for you.
   * - Rejects if the chart has no data or `datasetIndex` does not exist.
   * - Appended points live only in the native chart. A changed `datasets` prop or a `setData` call replaces them,
   *   and so does changing `xAxis.timeReference`, so set the reference once before you start appending.
   */
  append(datasetIndex: number, points: LinePoint[]): Promise<void>;
  /**
   * Replaces all datasets. Same effect as passing a new `datasets` prop, including playing the
   * `animation` prop if you set one.
   */
  setData(datasets: LineDataset[]): Promise<void>;
  /** Removes all data and leaves the chart empty. Same as `setData([])`. */
  clear(): Promise<void>;
  /**
   * Moves the left edge of the visible window to `x`, a real x value. It only has a visible effect
   * when the chart is zoomed in (for example after `setVisibleXRange`).
   * Rejects if the chart has no data yet.
   */
  moveToX(x: number): Promise<void>;
  /**
   * Sets the widest x range that is visible at once, in data units. A chart holding 50 units of data
   * and a range of 10 zooms in to show about 10 units.
   * Rejects if the chart has no data yet.
   */
  setVisibleXRange(range: number): Promise<void>;
};
