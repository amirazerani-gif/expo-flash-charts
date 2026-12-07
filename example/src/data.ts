import type {
  AnimationConfig,
  AnimationEasing,
  LegendConfig,
  LineDataset,
  StreamingConfig,
  TouchConfig,
  XAxisConfig,
  YAxisConfig,
} from 'expo-flash-charts';

// Everything here lives at module level, so identities never change between renders.
// A new array on every render would be re-sent to native (and would replay animations).

// ---------------------------------------------------------------------------
// Datasets
// ---------------------------------------------------------------------------

export const SALES: LineDataset = {
  label: 'Sales',
  data: [
    { x: 0, y: 3 },
    { x: 1, y: 7 },
    { x: 2, y: 5 },
    { x: 3, y: 9 },
    { x: 4, y: 6 },
  ],
  color: '#4F46E5',
  mode: 'cubic',
  fill: true,
  lineWidth: 3,
};

export const COSTS: LineDataset = {
  label: 'Costs',
  data: [
    { x: 0, y: 2 },
    { x: 1, y: 3 },
    { x: 2, y: 4 },
    { x: 3, y: 4 },
    { x: 4, y: 5 },
  ],
  color: '#F59E0B',
  circles: true,
  fill: true,
};

export const STEPPED: LineDataset = {
  label: 'Stepped',
  data: [
    { x: 0, y: 6 },
    { x: 1, y: 4 },
    { x: 2, y: 8 },
    { x: 3, y: 2 },
    { x: 4, y: 7 },
  ],
  mode: 'stepped',
  lineWidth: 3,
  drawValues: true,
};

// Values in the hundreds, so it needs its own scale.
export const REVENUE: LineDataset = {
  label: 'Revenue (right axis)',
  data: [
    { x: 0, y: 120 },
    { x: 1, y: 340 },
    { x: 2, y: 210 },
    { x: 3, y: 480 },
    { x: 4, y: 300 },
  ],
  color: '#10B981',
  circles: true,
  axis: 'right',
};

export const REVENUE_LEFT: LineDataset = { ...REVENUE, axis: undefined, label: 'Revenue' };

export const STEPPED_FORMATTED: LineDataset = {
  ...STEPPED,
  valueFormat: { type: 'number', decimals: 1, suffix: ' k' },
};

export const ONE_MIN = 60 * 1000;
export const T0 = Date.UTC(2026, 10, 11, 9, 0, 0); // 2026-11-11 09:00 UTC, a real 13-digit timestamp

// One point per minute: closer together than a 32-bit float can resolve at this magnitude.
export const CPU: LineDataset = {
  label: 'CPU',
  data: [20, 35, 30, 55, 45, 70, 60].map((y, i) => ({ x: T0 + i * ONE_MIN, y })),
  color: '#4F46E5',
  fill: true,
  mode: 'cubic',
};

export const BASE: LineDataset[] = [SALES, COSTS, STEPPED];
export const WITH_RIGHT: LineDataset[] = [SALES, REVENUE];
export const REVENUE_ONLY: LineDataset[] = [REVENUE_LEFT];
export const CPU_ONLY: LineDataset[] = [CPU];
export const STEPPED_FORMATTED_ONLY: LineDataset[] = [STEPPED_FORMATTED];
export const ANIM_A: LineDataset[] = [SALES, COSTS];
export const ANIM_B: LineDataset[] = [STEPPED, COSTS];

// Two datasets that coincide at x = 0, 2, 4 and split apart at x = 1 and 3.
export const OVERLAP_A: LineDataset = {
  label: 'A (index 0)',
  data: [
    { x: 0, y: 3 },
    { x: 1, y: 2 },
    { x: 2, y: 5 },
    { x: 3, y: 2 },
    { x: 4, y: 3 },
  ],
  color: '#4F46E5',
  circles: true,
};
export const OVERLAP_B: LineDataset = {
  label: 'B (index 1)',
  data: [
    { x: 0, y: 3 },
    { x: 1, y: 9 },
    { x: 2, y: 5 },
    { x: 3, y: 8 },
    { x: 4, y: 3 },
  ],
  color: '#F59E0B',
  circles: true,
};
export const OVERLAP: LineDataset[] = [OVERLAP_A, OVERLAP_B];

// Seeds for the ref-method cases.
export const LIVE_SEED: LineDataset[] = [
  {
    label: 'Live',
    data: [
      { x: 0, y: 5 },
      { x: 1, y: 7 },
      { x: 2, y: 4 },
    ],
    color: '#4F46E5',
    circles: true,
  },
];
export const LIVE_SEED_B: LineDataset[] = [
  {
    label: 'Other',
    data: [
      { x: 0, y: 2 },
      { x: 1, y: 2 },
      { x: 2, y: 9 },
    ],
    color: '#EF4444',
    circles: true,
  },
];
export const LIVE_SEED_C: LineDataset[] = [
  {
    label: 'ref.setData',
    data: [
      { x: 0, y: 8 },
      { x: 1, y: 3 },
      { x: 2, y: 6 },
    ],
    color: '#10B981',
    circles: true,
  },
];
export const EMPTY: LineDataset[] = [];

// 50 points for the viewport cases: x = 0..49, and the same shape on a real time axis.
const wave = (i: number) => Math.round(50 + 30 * Math.sin(i / 4));
export const LONG: LineDataset[] = [
  {
    label: 'Long',
    data: Array.from({ length: 50 }, (_, i) => ({ x: i, y: wave(i) })),
    color: '#10B981',
  },
];
export const LONG_TIME: LineDataset[] = [
  {
    label: 'Long (time)',
    data: Array.from({ length: 50 }, (_, i) => ({ x: T0 + i * ONE_MIN, y: wave(i) })),
    color: '#10B981',
  },
];

// Datasets that define labels and styles but hold no points yet: the way to start an empty stream.
export const EMPTY_SEED: LineDataset[] = [
  { label: 'Live', data: [], color: '#4F46E5', circles: true },
];

// Seeds for the stream cases: styles only, the points arrive through ref.append.
export const STREAM_SEED_1: LineDataset[] = [{ label: 'Stream', data: [], color: '#4F46E5' }];
export const STREAM_SEED_3: LineDataset[] = [
  { label: 'A', data: [], color: '#4F46E5' },
  { label: 'B', data: [], color: '#F59E0B' },
  { label: 'C', data: [], color: '#10B981' },
];

// ---------------------------------------------------------------------------
// Axis configs
// ---------------------------------------------------------------------------

export const X_TOP: XAxisConfig = {
  position: 'top',
  labelCount: 5,
  granularity: 1,
  gridLines: false,
};
export const X_OFF: XAxisConfig = { enabled: false };
export const Y_OFF: YAxisConfig = { enabled: false };
export const Y_RANGE: YAxisConfig = { min: 0, max: 12 };
export const Y_RIGHT_OFF: YAxisConfig = { enabled: false };
export const Y_FORCED: YAxisConfig = { min: 0, max: 20 };
export const Y_STEP_ONE: YAxisConfig = { labelCount: 10, granularity: 1 };

export const Y_CURRENCY: YAxisConfig = { format: { type: 'number', prefix: '$', decimals: 0 } };
export const Y_PERCENT: YAxisConfig = { format: { type: 'number', suffix: '%', decimals: 1 } };
export const X_CATEGORIES: XAxisConfig = {
  format: { type: 'labels', values: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
  granularity: 1,
  labelCount: 5,
};
export const X_TIME: XAxisConfig = {
  timeReference: T0,
  format: { type: 'date', pattern: 'HH:mm' },
  granularity: ONE_MIN,
  labelCount: 4,
};
export const X_TIME_NO_REF: XAxisConfig = {
  format: { type: 'date', pattern: 'HH:mm' },
  granularity: ONE_MIN,
  labelCount: 4,
};
export const X_BAD_PATTERN: XAxisConfig = { format: { type: 'date', pattern: 'QQ' } };
// Same time axis, different reference: labels must look identical, the points must survive.
export const X_TIME_SHIFTED: XAxisConfig = { ...X_TIME, timeReference: T0 + 3 * ONE_MIN };

// ---------------------------------------------------------------------------
// Legend, touch and animation configs
// ---------------------------------------------------------------------------

export const LEGEND_OFF: LegendConfig = { enabled: false };
export const LEGEND_TOP_CENTER: LegendConfig = { position: 'top', align: 'center' };
export const TOUCH_OFF: TouchConfig = {
  highlight: false,
  drag: false,
  pinchZoom: false,
  doubleTapZoom: false,
};
export const TOUCH_HIGHLIGHT_ONLY: TouchConfig = {
  drag: false,
  pinchZoom: false,
  doubleTapZoom: false,
};
export const TOUCH_NO_HIGHLIGHT: TouchConfig = { highlight: false };
export const ANIMATE: AnimationConfig = { duration: 1000 };
export const ANIM_X: AnimationConfig = { axis: 'x' };
export const ANIM_Y: AnimationConfig = { axis: 'y' };
export const ANIM_XY: AnimationConfig = { axis: 'xy' };
export const ANIM_DEFAULT: AnimationConfig = {};
export const ANIM_DURATION_ZERO: AnimationConfig = { duration: 0 };

export const EASINGS: AnimationEasing[] = [
  'linear',
  'easeInQuad',
  'easeOutQuad',
  'easeInOutQuad',
  'easeInCubic',
  'easeOutCubic',
  'easeInOutCubic',
  'easeInQuart',
  'easeOutQuart',
  'easeInOutQuart',
  'easeInSine',
  'easeOutSine',
  'easeInOutSine',
  'easeInExpo',
  'easeOutExpo',
  'easeInOutExpo',
  'easeInCirc',
  'easeOutCirc',
  'easeInOutCirc',
  'easeInBounce',
  'easeOutBounce',
  'easeInOutBounce',
];
export const EASING_CONFIGS: AnimationConfig[] = EASINGS.map((easing) => ({
  easing,
  duration: 1200,
}));

// ---------------------------------------------------------------------------
// Streaming configs
// ---------------------------------------------------------------------------

export const STREAM_ON: StreamingConfig = {};
export const STREAM_TRIM: StreamingConfig = { maxPoints: 50 };
export const STREAM_FOLLOW: StreamingConfig = {
  maxPoints: 200,
  followLatest: true,
  visibleXRange: 30,
};
export const STREAM_FPS_5: StreamingConfig = { maxPoints: 100, maxFps: 5 };
export const STREAM_FPS_60: StreamingConfig = { maxPoints: 100, maxFps: 60 };
