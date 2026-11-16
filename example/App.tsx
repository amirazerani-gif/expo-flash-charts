import {
  LineChart,
  type AnimationConfig,
  type AnimationEasing,
  type LegendConfig,
  type LineChartProps,
  type LineChartRef,
  type LineDataset,
  type StreamingConfig,
  type TouchConfig,
  type ValueSelectedEvent,
  type XAxisConfig,
  type YAxisConfig,
} from 'expo-flash-charts';
import * as React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

// ---------------------------------------------------------------------------
// Datasets
// ---------------------------------------------------------------------------

const SALES: LineDataset = {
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

const COSTS: LineDataset = {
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

const STEPPED: LineDataset = {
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
const REVENUE: LineDataset = {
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

const REVENUE_LEFT: LineDataset = { ...REVENUE, axis: undefined, label: 'Revenue' };

const STEPPED_FORMATTED: LineDataset = {
  ...STEPPED,
  valueFormat: { type: 'number', decimals: 1, suffix: ' k' },
};

const ONE_MIN = 60 * 1000;
const T0 = Date.UTC(2026, 10, 11, 9, 0, 0); // 2026-11-11 09:00 UTC, a real 13-digit timestamp

// One point per minute: closer together than a 32-bit float can resolve at this magnitude.
const CPU: LineDataset = {
  label: 'CPU',
  data: [20, 35, 30, 55, 45, 70, 60].map((y, i) => ({ x: T0 + i * ONE_MIN, y })),
  color: '#4F46E5',
  fill: true,
  mode: 'cubic',
};

// Dataset arrays live at module level so their identity never changes between renders.
// A new array on every render would be re-sent to native (and would replay animations).
const BASE: LineDataset[] = [SALES, COSTS, STEPPED];
const WITH_RIGHT: LineDataset[] = [SALES, REVENUE];
const REVENUE_ONLY: LineDataset[] = [REVENUE_LEFT];
const CPU_ONLY: LineDataset[] = [CPU];
const STEPPED_FORMATTED_ONLY: LineDataset[] = [STEPPED_FORMATTED];
const ANIM_A: LineDataset[] = [SALES, COSTS];
const ANIM_B: LineDataset[] = [STEPPED, COSTS];

// Two datasets that coincide at x = 0, 2, 4 and split apart at x = 1 and 3.
const OVERLAP_A: LineDataset = {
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
const OVERLAP_B: LineDataset = {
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
const OVERLAP: LineDataset[] = [OVERLAP_A, OVERLAP_B];

// Seeds for the ref-method cases. Module-level, so the array identities never change.
const LIVE_SEED: LineDataset[] = [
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
const LIVE_SEED_B: LineDataset[] = [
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
const EMPTY: LineDataset[] = [];

// 50 points for the viewport cases: x = 0..49, and the same shape on a real time axis.
const wave = (i: number) => Math.round(50 + 30 * Math.sin(i / 4));
const LONG: LineDataset[] = [
  {
    label: 'Long',
    data: Array.from({ length: 50 }, (_, i) => ({ x: i, y: wave(i) })),
    color: '#10B981',
  },
];
const LONG_TIME: LineDataset[] = [
  {
    label: 'Long (time)',
    data: Array.from({ length: 50 }, (_, i) => ({ x: T0 + i * ONE_MIN, y: wave(i) })),
    color: '#10B981',
  },
];

// Datasets that define labels and styles but hold no points yet: the way to start an empty stream.
const EMPTY_SEED: LineDataset[] = [{ label: 'Live', data: [], color: '#4F46E5', circles: true }];

const LIVE_SEED_C: LineDataset[] = [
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

// Seeds for the stream cases: styles only, the points arrive through ref.append.
const STREAM_SEED_1: LineDataset[] = [{ label: 'Stream', data: [], color: '#4F46E5' }];
const STREAM_SEED_3: LineDataset[] = [
  { label: 'A', data: [], color: '#4F46E5' },
  { label: 'B', data: [], color: '#F59E0B' },
  { label: 'C', data: [], color: '#10B981' },
];

// ---------------------------------------------------------------------------
// Axis configs
// ---------------------------------------------------------------------------

const X_TOP: XAxisConfig = { position: 'top', labelCount: 5, granularity: 1, gridLines: false };
const X_OFF: XAxisConfig = { enabled: false };
const Y_OFF: YAxisConfig = { enabled: false };
const Y_RANGE: YAxisConfig = { min: 0, max: 12 };
const Y_RIGHT_OFF: YAxisConfig = { enabled: false };
const Y_FORCED: YAxisConfig = { min: 0, max: 20 };
const Y_STEP_ONE: YAxisConfig = { labelCount: 10, granularity: 1 };

const Y_CURRENCY: YAxisConfig = { format: { type: 'number', prefix: '$', decimals: 0 } };
const Y_PERCENT: YAxisConfig = { format: { type: 'number', suffix: '%', decimals: 1 } };
const X_CATEGORIES: XAxisConfig = {
  format: { type: 'labels', values: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
  granularity: 1,
  labelCount: 5,
};
const X_TIME: XAxisConfig = {
  timeReference: T0,
  format: { type: 'date', pattern: 'HH:mm' },
  granularity: ONE_MIN,
  labelCount: 4,
};
const X_TIME_NO_REF: XAxisConfig = {
  format: { type: 'date', pattern: 'HH:mm' },
  granularity: ONE_MIN,
  labelCount: 4,
};
const X_BAD_PATTERN: XAxisConfig = { format: { type: 'date', pattern: 'QQ' } };
// Same time axis, different reference: labels must look identical, the points must survive.
const X_TIME_SHIFTED: XAxisConfig = { ...X_TIME, timeReference: T0 + 3 * ONE_MIN };

// ---------------------------------------------------------------------------
// Legend, touch and animation configs
// ---------------------------------------------------------------------------

const LEGEND_OFF: LegendConfig = { enabled: false };
const LEGEND_TOP_CENTER: LegendConfig = { position: 'top', align: 'center' };
const TOUCH_OFF: TouchConfig = {
  highlight: false,
  drag: false,
  pinchZoom: false,
  doubleTapZoom: false,
};
const TOUCH_HIGHLIGHT_ONLY: TouchConfig = { drag: false, pinchZoom: false, doubleTapZoom: false };
const TOUCH_NO_HIGHLIGHT: TouchConfig = { highlight: false };
const ANIMATE: AnimationConfig = { duration: 1000 };
const ANIM_X: AnimationConfig = { axis: 'x' };
const ANIM_Y: AnimationConfig = { axis: 'y' };
const ANIM_XY: AnimationConfig = { axis: 'xy' };
const ANIM_DEFAULT: AnimationConfig = {};
const ANIM_DURATION_ZERO: AnimationConfig = { duration: 0 };
const STREAM_ON: StreamingConfig = {};
const STREAM_TRIM: StreamingConfig = { maxPoints: 50 };
const STREAM_FOLLOW: StreamingConfig = { maxPoints: 200, followLatest: true, visibleXRange: 30 };
const STREAM_STRESS: StreamingConfig = { maxPoints: 300, followLatest: true, visibleXRange: 100 };
const STREAM_FPS_5: StreamingConfig = { maxPoints: 100, maxFps: 5 };
const STREAM_FPS_60: StreamingConfig = { maxPoints: 100, maxFps: 60 };

const EASINGS: AnimationEasing[] = [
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
const EASING_CONFIGS: AnimationConfig[] = EASINGS.map((easing) => ({ easing, duration: 1200 }));

const CHART_STYLE = { height: 220 };
const CHART_STYLE_SMALL = { height: 160 };
const LABEL = { fontSize: 12, fontWeight: '600' as const, marginTop: 8, marginBottom: 2 };
const ROW = { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 8, marginBottom: 8 };

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function Section({
  title,
  expect,
  children,
}: {
  title: string;
  expect: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <View style={{ marginBottom: 12 }}>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', flex: 1 }}>{title}</Text>
        <Text style={{ fontSize: 16 }}>{open ? '−' : '+'}</Text>
      </Pressable>
      {open && (
        <View>
          <Text style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>Expect: {expect}</Text>
          {children}
        </View>
      )}
    </View>
  );
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 8,
        backgroundColor: '#4F46E5',
      }}>
      <Text style={{ color: '#fff', fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

type ProbeProps = Pick<LineChartProps, 'datasets' | 'xAxis' | 'touch'> & {
  /** Also show the reported x as an ISO time. Used for the time-axis case. */
  asTime?: boolean;
};

// Owns its own state, so a tap re-renders only this component, not the whole test bench.
function EventProbe({ datasets, xAxis, touch, asTime }: ProbeProps) {
  const [probe, setProbe] = React.useState({ text: 'no event yet', count: 0 });

  const handleSelected = React.useCallback(
    (e: ValueSelectedEvent) => {
      const time = asTime ? `  (${new Date(e.x).toISOString()})` : '';
      setProbe((p) => ({
        text: `dataset ${e.datasetIndex} | x ${e.x}${time} | y ${e.y}`,
        count: p.count + 1,
      }));
    },
    [asTime]
  );
  const handleNothing = React.useCallback(
    () => setProbe((p) => ({ text: 'nothing selected', count: p.count + 1 })),
    []
  );

  return (
    <View>
      <View style={{ backgroundColor: '#F3F4F6', borderRadius: 8, padding: 8, marginBottom: 8 }}>
        <Text style={{ fontSize: 12, fontFamily: 'monospace' }}>{probe.text}</Text>
        <Text style={{ fontSize: 11, color: '#666' }}>events received: {probe.count}</Text>
      </View>
      <LineChart
        style={CHART_STYLE}
        datasets={datasets}
        xAxis={xAxis}
        touch={touch}
        onValueSelected={handleSelected}
        onNothingSelected={handleNothing}
      />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Ref-method probes
// ---------------------------------------------------------------------------

// Ref calls return Promises that reject on invalid calls. Cases that don't test the
// rejection itself just log it to Metro and carry on.
function logRejection(promise?: Promise<void>) {
  promise?.catch((e: Error) => console.warn('ref call rejected:', e.message));
}

function Readout({ text }: { text: string }) {
  return (
    <View style={{ backgroundColor: '#F3F4F6', borderRadius: 8, padding: 8, marginBottom: 8 }}>
      <Text style={{ fontSize: 12, fontFamily: 'monospace' }}>{text}</Text>
    </View>
  );
}

// 31: no React state anywhere. The chart's data only ever changes through the ref.
function AppendProbe() {
  const ref = React.useRef<LineChartRef>(null);
  const nextX = React.useRef(3); // a ref, so changing it never re-renders
  console.log('AppendProbe render'); // should appear once

  const add = (count: number) => {
    const points = Array.from({ length: count }, (_, i) => ({
      x: nextX.current + i,
      y: Math.round(2 + Math.random() * 8),
    }));
    nextX.current += count;
    logRejection(ref.current?.append(0, points));
  };

  return (
    <View>
      <View style={ROW}>
        <Button label="Append 1 point" onPress={() => add(1)} />
        <Button label="Append 5 points" onPress={() => add(5)} />
      </View>
      <LineChart ref={ref} style={CHART_STYLE} datasets={LIVE_SEED} />
    </View>
  );
}

// 32: setData and clear. The animation prop is on, so setData should animate.
function SetDataProbe() {
  const ref = React.useRef<LineChartRef>(null);
  return (
    <View>
      <View style={ROW}>
        <Button label="setData A (2 lines)" onPress={() => logRejection(ref.current?.setData(ANIM_A))} />
        <Button label="setData red (1 line)" onPress={() => logRejection(ref.current?.setData(LIVE_SEED_B))} />
        <Button label="clear" onPress={() => logRejection(ref.current?.clear())} />
      </View>
      <LineChart ref={ref} style={CHART_STYLE} datasets={ANIM_A} animation={ANIMATE} />
    </View>
  );
}

// 33: invalid calls must reject, and the message must arrive.
function ErrorProbe() {
  const withData = React.useRef<LineChartRef>(null);
  const empty = React.useRef<LineChartRef>(null);
  const [text, setText] = React.useState('press a button');

  const attempt = async (name: string, call?: Promise<void>) => {
    try {
      await call;
      setText(`${name}: resolved`);
    } catch (e) {
      setText(`${name}: rejected | ${(e as Error).message}`);
    }
  };

  return (
    <View>
      <Readout text={text} />
      <View style={ROW}>
        <Button
          label="append to dataset 5"
          onPress={() => attempt('append(5)', withData.current?.append(5, [{ x: 9, y: 1 }]))}
        />
        <Button
          label="append to empty chart"
          onPress={() => attempt('append on empty', empty.current?.append(0, [{ x: 0, y: 1 }]))}
        />
        <Button
          label="moveToX on empty chart"
          onPress={() => attempt('moveToX on empty', empty.current?.moveToX(1))}
        />
        <Button
          label="setVisibleXRange on empty chart"
          onPress={() => attempt('setVisibleXRange on empty', empty.current?.setVisibleXRange(5))}
        />
        <Button
          label="valid append (control)"
          onPress={() => attempt('valid append', withData.current?.append(0, [{ x: 9, y: 1 }]))}
        />
      </View>
      <Text style={LABEL}>chart with data</Text>
      <LineChart ref={withData} style={CHART_STYLE_SMALL} datasets={LIVE_SEED} />
      <Text style={LABEL}>chart with no data</Text>
      <LineChart ref={empty} style={CHART_STYLE_SMALL} datasets={EMPTY} />
    </View>
  );
}

// 34: setVisibleXRange and moveToX. Gestures are off, so everything you see is the ref's doing.
type ViewportProbeProps = {
  datasets: LineDataset[];
  xAxis?: XAxisConfig;
  range: number;
  jumps: { label: string; x: number }[];
};

function ViewportProbe({ datasets, xAxis, range, jumps }: ViewportProbeProps) {
  const ref = React.useRef<LineChartRef>(null);
  return (
    <View>
      <View style={ROW}>
        <Button label="Show range" onPress={() => logRejection(ref.current?.setVisibleXRange(range))} />
        {jumps.map((jump) => (
          <Button
            key={jump.label}
            label={jump.label}
            onPress={() => logRejection(ref.current?.moveToX(jump.x))}
          />
        ))}
      </View>
      <LineChart
        ref={ref}
        style={CHART_STYLE}
        datasets={datasets}
        xAxis={xAxis}
        touch={TOUCH_HIGHLIGHT_ONLY}
      />
    </View>
  );
}

const LONG_JUMPS = [
  { label: 'Go to 0', x: 0 },
  { label: 'Go to 20', x: 20 },
  { label: 'Go to 40', x: 40 },
];
const LONG_TIME_JUMPS = [
  { label: 'Go to 09:00', x: T0 },
  { label: 'Go to 09:20', x: T0 + 20 * ONE_MIN },
  { label: 'Go to 09:40', x: T0 + 40 * ONE_MIN },
];

// 35: what happens to appended points when the parent re-renders or the prop changes.
function PropsVsRefProbe() {
  const ref = React.useRef<LineChartRef>(null);
  const nextX = React.useRef(3);
  const [renders, setRenders] = React.useState(0);
  const [inline, setInline] = React.useState(false);
  const [other, setOther] = React.useState(false);

  // The stable constant, a fresh copy with identical content, or different content.
  const datasets = other ? LIVE_SEED_B : inline ? [...LIVE_SEED] : LIVE_SEED;
  const mode = other
    ? 'different content (LIVE_SEED_B)'
    : inline
      ? 'inline copy: new array each render, same content'
      : 'stable constant';

  const append = () => {
    const x = nextX.current++;
    logRejection(ref.current?.append(0, [{ x, y: Math.round(2 + Math.random() * 8) }]));
  };

  return (
    <View>
      <Readout text={`datasets prop: ${mode} | parent re-renders: ${renders}`} />
      <View style={ROW}>
        <Button label="Append point" onPress={append} />
        <Button label="Re-render parent" onPress={() => setRenders((r) => r + 1)} />
        <Button label="Toggle inline copy" onPress={() => setInline((v) => !v)} />
        <Button label="Swap datasets prop" onPress={() => setOther((v) => !v)} />
      </View>
      <LineChart ref={ref} style={CHART_STYLE} datasets={datasets} />
    </View>
  );
}

// 36: append on a real time axis, then tap the new point. The chart lives in a memo
// component so the readout's re-render never touches the chart's props.
const TimeChart = React.memo(function TimeChart({
  chartRef,
  onSelected,
}: {
  chartRef: React.Ref<LineChartRef>;
  onSelected: (e: ValueSelectedEvent) => void;
}) {
  return (
    <LineChart
      ref={chartRef}
      style={CHART_STYLE}
      datasets={CPU_ONLY}
      xAxis={X_TIME}
      touch={TOUCH_HIGHLIGHT_ONLY}
      onValueSelected={onSelected}
    />
  );
});

function TimeAppendProbe() {
  const ref = React.useRef<LineChartRef>(null);
  const nextMinute = React.useRef(7);
  const [text, setText] = React.useState('append a minute, then tap the new point');

  const onSelected = React.useCallback(
    (e: ValueSelectedEvent) =>
      setText(`tapped: x ${e.x}  (${new Date(e.x).toISOString()}) | y ${e.y}`),
    []
  );

  const append = () => {
    const x = T0 + nextMinute.current * ONE_MIN;
    nextMinute.current += 1;
    logRejection(ref.current?.append(0, [{ x, y: Math.round(20 + Math.random() * 60) }]));
    setText(`appended: x ${x}  (${new Date(x).toISOString()})`);
  };

  return (
    <View>
      <Readout text={text} />
      <View style={ROW}>
        <Button label="Append next minute" onPress={append} />
      </View>
      <TimeChart chartRef={ref} onSelected={onSelected} />
    </View>
  );
}

// 37: a chart seeded with datasets that hold no points yet.
function StartEmptyProbe() {
  const ref = React.useRef<LineChartRef>(null);
  const nextX = React.useRef(0);
  const add = () => {
    const x = nextX.current++;
    logRejection(ref.current?.append(0, [{ x, y: Math.round(2 + Math.random() * 8) }]));
  };
  return (
    <View>
      <View style={ROW}>
        <Button label="Append point" onPress={add} />
      </View>
      <LineChart ref={ref} style={CHART_STYLE} datasets={EMPTY_SEED} />
    </View>
  );
}

// 43: change the time reference after appending. The view owns the data, so nothing is lost.
function TimeReferenceProbe() {
  const ref = React.useRef<LineChartRef>(null);
  const nextMinute = React.useRef(7);
  const [shifted, setShifted] = React.useState(false);

  const append = () => {
    const x = T0 + nextMinute.current * ONE_MIN;
    nextMinute.current += 1;
    logRejection(ref.current?.append(0, [{ x, y: Math.round(20 + Math.random() * 60) }]));
  };

  return (
    <View>
      <Readout text={`xAxis.timeReference: T0${shifted ? ' + 3 min' : ''}`} />
      <View style={ROW}>
        <Button label="Append next minute" onPress={append} />
        <Button label="Change timeReference" onPress={() => setShifted((s) => !s)} />
      </View>
      <LineChart
        ref={ref}
        style={CHART_STYLE}
        datasets={CPU_ONLY}
        xAxis={shifted ? X_TIME_SHIFTED : X_TIME}
      />
    </View>
  );
}

// A synthetic data source: a timer that calls ref.append, standing in for a websocket.
type StreamProbeProps = {
  datasets: LineDataset[];
  streaming?: StreamingConfig;
  callsPerSecond: number;
  pointsPerCall: number;
  /** Adds a button that unmounts and remounts the chart while the timer keeps running. */
  showToggle?: boolean;
};

function StreamProbe({
  datasets,
  streaming,
  callsPerSecond,
  pointsPerCall,
  showToggle,
}: StreamProbeProps) {
  const ref = React.useRef<LineChartRef>(null);
  const nextX = React.useRef(0);
  const stats = React.useRef({ calls: 0, points: 0, rejected: 0 });
  const [running, setRunning] = React.useState(false);
  const [visible, setVisible] = React.useState(true);
  const [shown, setShown] = React.useState('stopped');

  // One tick = one append call per dataset, each carrying `pointsPerCall` points.
  const tick = React.useCallback(() => {
    if (!ref.current) return; // chart hidden: nothing to feed
    const startX = nextX.current;
    datasets.forEach((_, d) => {
      const points = Array.from({ length: pointsPerCall }, (_unused, i) => {
        const x = startX + i;
        return { x, y: Math.round(50 + 30 * Math.sin(x / 10 + d) + Math.random() * 6) };
      });
      stats.current.calls += 1;
      stats.current.points += points.length;
      ref.current?.append(d, points).catch(() => {
        stats.current.rejected += 1;
      });
    });
    nextX.current = startX + pointsPerCall;
  }, [datasets, pointsPerCall]);

  React.useEffect(() => {
    if (!running) return;
    const feed = setInterval(tick, 1000 / callsPerSecond);
    const report = setInterval(() => {
      const s = stats.current;
      setShown(`calls ${s.calls} | points ${s.points} | rejected ${s.rejected}`);
    }, 500);
    return () => {
      clearInterval(feed);
      clearInterval(report);
    };
  }, [running, tick, callsPerSecond]);

  return (
    <View>
      <Readout text={shown} />
      <View style={ROW}>
        <Button label={running ? 'Stop' : 'Start'} onPress={() => setRunning((r) => !r)} />
        <Button
          label="Clear"
          onPress={() => {
            nextX.current = 0;
            logRejection(ref.current?.clear());
          }}
        />
        {showToggle && (
          <Button
            label={visible ? 'Hide chart' : 'Show chart'}
            onPress={() => setVisible((v) => !v)}
          />
        )}
      </View>
      {visible && (
        <LineChart
          ref={ref}
          style={CHART_STYLE}
          datasets={datasets}
          streaming={streaming}
          touch={TOUCH_HIGHLIGHT_ONLY}
        />
      )}
    </View>
  );
}

function Choices({
  label,
  options,
  onPick,
}: {
  label: string;
  options: number[];
  onPick: (n: number) => void;
}) {
  return (
    <View>
      <Text style={LABEL}>{label}</Text>
      <View style={ROW}>
        {options.map((n) => (
          <Button key={n} label={String(n)} onPress={() => onPick(n)} />
        ))}
      </View>
    </View>
  );
}

// 38: the stress screen. The three knobs set how much work the stream creates.
function StressProbe() {
  const [datasetCount, setDatasetCount] = React.useState(1);
  const [calls, setCalls] = React.useState(30);
  const [points, setPoints] = React.useState(1);
  const bridgeCalls = datasetCount * calls;

  return (
    <View>
      <Choices label="datasets" options={[1, 3]} onPick={setDatasetCount} />
      <Choices
        label="append calls per second, per dataset"
        options={[10, 30, 60]}
        onPick={setCalls}
      />
      <Choices label="points per call" options={[1, 10, 100]} onPick={setPoints} />
      <Readout
        text={`${datasetCount} dataset(s) | ${bridgeCalls} bridge calls/s | ${bridgeCalls * points} points/s`}
      />
      {/* The key remounts the probe, so a new setting starts from a clean, stopped chart. */}
      <StreamProbe
        key={`${datasetCount}-${calls}-${points}`}
        datasets={datasetCount === 3 ? STREAM_SEED_3 : STREAM_SEED_1}
        streaming={STREAM_STRESS}
        callsPerSecond={calls}
        pointsPerCall={points}
      />
    </View>
  );
}

// 42: seed-once. While `streaming` is set, a changed `datasets` prop is ignored; ref.setData still works.
function SeedOnceProbe() {
  const ref = React.useRef<LineChartRef>(null);
  const nextX = React.useRef(3);
  const [propB, setPropB] = React.useState(false);
  const [streamingOn, setStreamingOn] = React.useState(true);

  const append = () => {
    const x = nextX.current++;
    logRejection(ref.current?.append(0, [{ x, y: Math.round(2 + Math.random() * 8) }]));
  };

  // 20 points are queued, then setData replaces the datasets in the same tick:
  // the queued points belonged to the old data and must not appear on the new one.
  const appendThenSetData = () => {
    const base = nextX.current;
    nextX.current += 20;
    const points = Array.from({ length: 20 }, (_, i) => ({ x: base + i, y: 9 }));
    logRejection(ref.current?.append(0, points));
    logRejection(ref.current?.setData(LIVE_SEED_C));
  };

  return (
    <View>
      <Readout
        text={`datasets prop: ${propB ? 'B (red)' : 'A (indigo)'} | streaming prop: ${streamingOn ? 'on' : 'off'}`}
      />
      <View style={ROW}>
        <Button label="Append point" onPress={append} />
        <Button label="Toggle datasets prop (A/B)" onPress={() => setPropB((v) => !v)} />
        <Button label="ref.setData (green)" onPress={() => logRejection(ref.current?.setData(LIVE_SEED_C))} />
        <Button label="Append 20 + setData" onPress={appendThenSetData} />
        <Button label="Toggle streaming prop" onPress={() => setStreamingOn((v) => !v)} />
      </View>
      <LineChart
        ref={ref}
        style={CHART_STYLE}
        datasets={propB ? LIVE_SEED_B : LIVE_SEED}
        streaming={streamingOn ? STREAM_ON : undefined}
      />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Test bench
// ---------------------------------------------------------------------------

export default function App() {
  const [forced, setForced] = React.useState(true);
  const [currency, setCurrency] = React.useState(true);
  const [legendTop, setLegendTop] = React.useState(true);
  const [swap, setSwap] = React.useState(false);
  const [animLegendOff, setAnimLegendOff] = React.useState(false);
  const [axisSwap, setAxisSwap] = React.useState(false);
  const [defaultsSwap, setDefaultsSwap] = React.useState(false);
  const [easingIndex, setEasingIndex] = React.useState(0);
  const [easingSwap, setEasingSwap] = React.useState(false);
  const [sweeping, setSweeping] = React.useState(false);

  // Next easing: change the curve AND swap the data, because the animation only plays when
  // the data changes. Both updates reach native in the same batch.
  const nextEasing = React.useCallback(() => {
    setEasingIndex((i) => (i + 1) % EASINGS.length);
    setEasingSwap((s) => !s);
  }, []);

  React.useEffect(() => {
    if (!sweeping) return;
    const id = setInterval(nextEasing, 1500);
    return () => clearInterval(id);
  }, [sweeping, nextEasing]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#fff' }}
      contentContainerStyle={{ paddingTop: 60, paddingHorizontal: 16, paddingBottom: 60 }}>
      <Text style={{ fontSize: 20, fontWeight: '700', marginBottom: 20 }}>expo-flash-charts</Text>

      {/* ---- Axes ---- */}

      <Section
        title="1. Defaults"
        expect="same as before; x labels are fractional (0.7, 1.4...) because no granularity is set">
        <LineChart style={CHART_STYLE} datasets={BASE} />
      </Section>

      <Section
        title="2. X axis on top, granularity 1, no grid"
        expect="labels 0 to 4 on the top edge, whole numbers only, no vertical grid lines">
        <LineChart style={CHART_STYLE} datasets={BASE} xAxis={X_TOP} />
      </Section>

      <Section
        title="3. Left axis forced to 0 to 12"
        expect="y axis spans 0 to 12 even though the data peaks at 9">
        <LineChart style={CHART_STYLE} datasets={BASE} yAxisLeft={Y_RANGE} />
      </Section>

      <Section
        title="4. Dataset on the right axis (auto-enabled)"
        expect="a right axis appears with values in the hundreds, the left axis shows 0 to 10">
        <LineChart style={CHART_STYLE} datasets={WITH_RIGHT} />
      </Section>

      <Section
        title="5. Right axis explicitly disabled"
        expect="no right axis labels, even though Revenue still uses the right scale">
        <LineChart style={CHART_STYLE} datasets={WITH_RIGHT} yAxisRight={Y_RIGHT_OFF} />
      </Section>

      <Section
        title="6. Both axes disabled"
        expect="only the lines and the legend, no axis labels or axis lines">
        <LineChart style={CHART_STYLE} datasets={BASE} xAxis={X_OFF} yAxisLeft={Y_OFF} />
      </Section>

      <Section
        title="6b. Left axis with a step of 1"
        expect="y labels 0, 1, 2, 3 ... 10 instead of 0, 2, 4, 6, 8, 10">
        <LineChart style={CHART_STYLE} datasets={BASE} yAxisLeft={Y_STEP_ONE} />
      </Section>

      <Section
        title="7. Prop removal (tap the button)"
        expect="starts at 0 to 20; after the tap the axis goes back to automatic (about 0 to 10); tap again to force it back">
        <View style={{ flexDirection: 'row', marginBottom: 8 }}>
          <Button
            label={forced ? 'Remove yAxisLeft' : 'Add yAxisLeft'}
            onPress={() => setForced((f) => !f)}
          />
        </View>
        <LineChart style={CHART_STYLE} datasets={BASE} yAxisLeft={forced ? Y_FORCED : undefined} />
      </Section>

      {/* ---- Formatters and time axis ---- */}

      <Section
        title="8. Currency labels on the left axis"
        expect="y labels like $0, $100, $200 ... $500, no decimals">
        <LineChart style={CHART_STYLE} datasets={REVENUE_ONLY} yAxisLeft={Y_CURRENCY} />
      </Section>

      <Section title="9. Percent with fixed decimals" expect="y labels like 0.0%, 2.0%, 4.0% ...">
        <LineChart style={CHART_STYLE} datasets={BASE} yAxisLeft={Y_PERCENT} />
      </Section>

      <Section
        title="10. Category labels on x"
        expect="Mon, Tue, Wed, Thu, Fri under the five points">
        <LineChart style={CHART_STYLE} datasets={BASE} xAxis={X_CATEGORIES} />
      </Section>

      <Section
        title="11. Time axis with timeReference"
        expect="HH:mm labels about every minute or two (in the device's time zone, so the hour may not be 09), and 7 evenly spaced points">
        <LineChart style={CHART_STYLE} datasets={CPU_ONLY} xAxis={X_TIME} />
      </Section>

      <Section
        title="12. Same data without timeReference"
        expect="the precision problem: points land on a coarse grid, so the line looks stepped and labels repeat or jump unevenly">
        <LineChart style={CHART_STYLE} datasets={CPU_ONLY} xAxis={X_TIME_NO_REF} />
      </Section>

      <Section
        title="13. Formatted value labels on a dataset"
        expect="the stepped line's point labels read like 6.0 k, 4.0 k, 8.0 k">
        <LineChart style={CHART_STYLE} datasets={STEPPED_FORMATTED_ONLY} />
      </Section>

      <Section
        title="14. Invalid date pattern"
        expect="plain numeric x labels (the fallback) and no crash; Logcat shows a warning from ExpoFlashCharts">
        <LineChart style={CHART_STYLE} datasets={BASE} xAxis={X_BAD_PATTERN} />
      </Section>

      <Section
        title="15. Format removal (tap the button)"
        expect="starts with $ labels; after the tap the y labels go back to plain numbers; tap again for $ labels">
        <View style={{ flexDirection: 'row', marginBottom: 8 }}>
          <Button
            label={currency ? 'Remove format' : 'Add format'}
            onPress={() => setCurrency((c) => !c)}
          />
        </View>
        <LineChart
          style={CHART_STYLE}
          datasets={REVENUE_ONLY}
          yAxisLeft={currency ? Y_CURRENCY : undefined}
        />
      </Section>

      {/* ---- Legend, touch, animation ---- */}

      <Section
        title="16. Legend hidden"
        expect="no legend under the chart; the plot grows to fill the space">
        <LineChart style={CHART_STYLE} datasets={BASE} legend={LEGEND_OFF} />
      </Section>

      <Section
        title="17. Legend on top, centered"
        expect="the legend sits above the plot, centered horizontally">
        <LineChart style={CHART_STYLE} datasets={BASE} legend={LEGEND_TOP_CENTER} />
      </Section>

      <Section
        title="18. All touch off"
        expect="tapping does nothing, and the page scrolls even when your swipe starts on this chart">
        <LineChart style={CHART_STYLE} datasets={BASE} touch={TOUCH_OFF} />
      </Section>

      <Section
        title="19. Highlight only"
        expect="a tap draws crosshair lines on the nearest point; pinching and double-tapping do nothing">
        <LineChart style={CHART_STYLE} datasets={BASE} touch={TOUCH_HIGHLIGHT_ONLY} />
      </Section>

      <Section
        title="20. Animation (1000 ms)"
        expect="the lines rise from the baseline (default axis 'y') on 'Swap data'; 'Toggle legend' must NOT replay the animation">
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          <Button label="Swap data" onPress={() => setSwap((s) => !s)} />
          <Button label="Toggle legend" onPress={() => setAnimLegendOff((v) => !v)} />
        </View>
        <LineChart
          style={CHART_STYLE}
          datasets={swap ? ANIM_B : ANIM_A}
          animation={ANIMATE}
          legend={animLegendOff ? LEGEND_OFF : undefined}
        />
      </Section>

      <Section
        title="21. Legend removal (tap the button)"
        expect="starts top-centered; after the tap it returns to the default bottom-left; tap again for top-centered">
        <View style={{ flexDirection: 'row', marginBottom: 8 }}>
          <Button
            label={legendTop ? 'Remove legend prop' : 'Add legend prop'}
            onPress={() => setLegendTop((v) => !v)}
          />
        </View>
        <LineChart
          style={CHART_STYLE}
          datasets={BASE}
          legend={legendTop ? LEGEND_TOP_CENTER : undefined}
        />
      </Section>

      {/* ---- Animation: axis, defaults, easing ---- */}

      <Section
        title="22. Animation axes: x, y, xy"
        expect="tap Replay: 'x' reveals the line segment by segment (the chunky one), 'y' rises smoothly from the baseline, 'xy' does both; compare how smooth each looks">
        <View style={{ flexDirection: 'row', marginBottom: 8 }}>
          <Button label="Replay" onPress={() => setAxisSwap((s) => !s)} />
        </View>
        <Text style={LABEL}>{"axis: 'x'"}</Text>
        <LineChart
          style={CHART_STYLE_SMALL}
          datasets={axisSwap ? ANIM_B : ANIM_A}
          animation={ANIM_X}
        />
        <Text style={LABEL}>{"axis: 'y'"}</Text>
        <LineChart
          style={CHART_STYLE_SMALL}
          datasets={axisSwap ? ANIM_B : ANIM_A}
          animation={ANIM_Y}
        />
        <Text style={LABEL}>{"axis: 'xy'"}</Text>
        <LineChart
          style={CHART_STYLE_SMALL}
          datasets={axisSwap ? ANIM_B : ANIM_A}
          animation={ANIM_XY}
        />
      </Section>

      <Section
        title="23. Animation defaults"
        expect="tap Replay: the first chart animates (800 ms, y axis, easeOutCubic); the other two change instantly">
        <View style={{ flexDirection: 'row', marginBottom: 8 }}>
          <Button label="Replay" onPress={() => setDefaultsSwap((s) => !s)} />
        </View>
        <Text style={LABEL}>{'animation={{}}  (default animation)'}</Text>
        <LineChart
          style={CHART_STYLE_SMALL}
          datasets={defaultsSwap ? ANIM_B : ANIM_A}
          animation={ANIM_DEFAULT}
        />
        <Text style={LABEL}>{'animation={{ duration: 0 }}  (explicitly off)'}</Text>
        <LineChart
          style={CHART_STYLE_SMALL}
          datasets={defaultsSwap ? ANIM_B : ANIM_A}
          animation={ANIM_DURATION_ZERO}
        />
        <Text style={LABEL}>no animation prop</Text>
        <LineChart style={CHART_STYLE_SMALL} datasets={defaultsSwap ? ANIM_B : ANIM_A} />
      </Section>

      <Section
        title="24. Easing sweep (all 22)"
        expect="every easing name is accepted without an error; the label shows the active one; the curves differ (easeInExpo starts very slowly, the bounce ones bounce at the end)">
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          <Button label="Next easing" onPress={nextEasing} />
          <Button
            label={sweeping ? 'Stop sweep' : 'Run sweep'}
            onPress={() => setSweeping((s) => !s)}
          />
        </View>
        <Text style={LABEL}>{`${easingIndex + 1}/${EASINGS.length}: ${EASINGS[easingIndex]}`}</Text>
        <LineChart
          style={CHART_STYLE}
          datasets={easingSwap ? ANIM_B : ANIM_A}
          animation={EASING_CONFIGS[easingIndex]}
        />
      </Section>

      {/* ---- Events ---- */}

      <Section
        title="25. Tap and drag: readout"
        expect="tapping a point sets the readout to its dataset, x and y (x 0 to 4, y from the data); dragging slowly across the chart raises the event counter by one per point reached, not one per touch move">
        <EventProbe datasets={BASE} touch={TOUCH_HIGHLIGHT_ONLY} />
      </Section>

      <Section
        title="26. Two overlapping datasets"
        expect="at x = 1, tapping the high point (y 9) reports dataset 1 and tapping the low point (y 2) reports dataset 0; where the lines coincide (x = 0, 2, 4) one of the two is reported, consistently">
        <EventProbe datasets={OVERLAP} touch={TOUCH_HIGHLIGHT_ONLY} />
      </Section>

      <Section
        title="27. Time axis: timeReference add-back"
        expect="the ISO time in the readout is exactly 2026-11-11T09:0n:00.000Z, n = 0 to 6 (UTC), with zero seconds and zero milliseconds, and x is a 13-digit timestamp, not a small offset">
        <EventProbe datasets={CPU_ONLY} xAxis={X_TIME} touch={TOUCH_HIGHLIGHT_ONLY} asTime />
      </Section>

      <Section
        title="28. Highlight off"
        expect="tapping and dragging draw no crosshair and the readout stays at 'no event yet' with 0 events">
        <EventProbe datasets={BASE} touch={TOUCH_NO_HIGHLIGHT} />
      </Section>

      <Section
        title="29. Tap the same point twice"
        expect="my understanding: the second tap on the already-selected point clears it ('nothing selected'); note what you actually see, because this confirms or corrects that">
        <EventProbe datasets={BASE} touch={TOUCH_HIGHLIGHT_ONLY} />
      </Section>

      <Section
        title="30. Right-axis dataset"
        expect="tapping a Revenue point (green) reports its data value (120, 340, 210, 480 or 300), not a position scaled to the left axis (0 to 10)">
        <EventProbe datasets={WITH_RIGHT} touch={TOUCH_HIGHLIGHT_ONLY} />
      </Section>

      {/* ---- Ref methods ---- */}

      <Section
        title="31. append"
        expect="each 'Append 1 point' adds one point at the right end and the axes grow, earlier points stay; 'Append 5 points' adds five at once; Metro shows 'AppendProbe render' once, because no React state holds the data">
        <AppendProbe />
      </Section>

      <Section
        title="32. setData and clear"
        expect="'setData A' shows an indigo and an orange line, rising with the animation; 'setData red' shows one red line (so colors survive setData's conversion); 'clear' leaves the chart empty; 'setData A' brings it back">
        <SetDataProbe />
      </Section>

      <Section
        title="33. Rejections"
        expect="append(5) rejects with a message about dataset index 5 and 1 dataset; the three calls on the empty chart reject with a 'no data yet' message; the control append resolves; write down the exact messages shown, so I can tell whether Expo changes them on the way">
        <ErrorProbe />
      </Section>

      <Section
        title="34. setVisibleXRange and moveToX"
        expect="'Go to 20' before 'Show range' changes nothing (the chart is not zoomed); 'Show range' zooms in to about 10 x-units; then 'Go to 0/20' put the left edge at that x; 'Go to 40' stops where the data ends (x 49), so the left edge sits near 39">
        <ViewportProbe datasets={LONG} range={10} jumps={LONG_JUMPS} />
      </Section>

      <Section
        title="34b. The same on a time axis"
        expect="'Show range' leaves about 10 minutes visible; 'Go to 09:20' shows labels starting near 09:20 UTC (shifted by your device's UTC offset); landing on the right minute proves moveToX subtracts timeReference, otherwise it would jump past the end of the data">
        <ViewportProbe
          datasets={LONG_TIME}
          xAxis={X_TIME}
          range={10 * ONE_MIN}
          jumps={LONG_TIME_JUMPS}
        />
      </Section>

      <Section
        title="35. Props vs ref"
        expect="'Append point' adds a point; after 'Re-render parent' (same constant array) I expect the point to stay; 'Swap datasets prop' resets the chart to the prop's data; 'Toggle inline copy' is a question: do appended points vanish when an identical-content array arrives? Tell me what you see">
        <PropsVsRefProbe />
      </Section>

      <Section
        title="36. Append on a time axis, then tap"
        expect="'Append next minute' adds 09:07, 09:08 ... (UTC); tapping the new point reports exactly the appended x and ISO time, with zero seconds">
        <TimeAppendProbe />
      </Section>

      {/* ---- Streaming ---- */}

      <Section
        title="37. Start empty"
        expect="the chart starts with no line (tell me what the empty chart looks like: legend, axes), and each 'Append point' starts and then extends the line without errors">
        <StartEmptyProbe />
      </Section>

      <Section
        title="38. Stress screen"
        expect="Start: the line streams and slides (window 100 wide, at most 300 points). Switch on the dev menu's performance monitor and raise the load: 1 dataset x 30 calls x 1 point, then 3 datasets x 60 calls x 100 points (18,000 points/s). Compare '60 calls x 1 point' with '10 calls x 10 points' (6x fewer bridge calls). Tell me where the UI fps drops, and whether 'rejected' ever rises above 0">
        <StressProbe />
      </Section>

      <Section
        title="39. maxPoints"
        expect="after about 10 seconds the x axis spans only about 50 units: its left edge keeps moving right (labels near 50, 60, 70...) instead of staying at 0; 'Clear' then 'Start' restarts from x 0">
        <StreamProbe
          datasets={STREAM_SEED_1}
          streaming={STREAM_TRIM}
          callsPerSecond={10}
          pointsPerCall={1}
        />
      </Section>

      <Section
        title="40. followLatest with visibleXRange"
        expect="the visible window stays about 30 units wide and slides so the newest point is at the right edge; after 'Stop' it stays where it is">
        <StreamProbe
          datasets={STREAM_SEED_1}
          streaming={STREAM_FOLLOW}
          callsPerSecond={10}
          pointsPerCall={1}
        />
      </Section>

      <Section
        title="41. maxFps: 5 vs 60"
        expect="press Start on both: the 5 fps chart advances in visible steps (about 5 per second, about 6 points per step), the 60 fps chart advances smoothly">
        <Text style={LABEL}>maxFps: 5</Text>
        <StreamProbe
          datasets={STREAM_SEED_1}
          streaming={STREAM_FPS_5}
          callsPerSecond={30}
          pointsPerCall={1}
        />
        <Text style={LABEL}>maxFps: 60</Text>
        <StreamProbe
          datasets={STREAM_SEED_1}
          streaming={STREAM_FPS_60}
          callsPerSecond={30}
          pointsPerCall={1}
        />
      </Section>

      <Section
        title="42. Seed-once and the queue"
        expect="with streaming on: 'Append point' adds a point; 'Toggle datasets prop' changes nothing (ignored); 'ref.setData (green)' replaces everything with a green line, and toggling the datasets prop afterwards still changes nothing; 'Toggle streaming prop' to off, then 'Toggle datasets prop', applies it (normal behavior); 'Append 20 + setData' leaves only the green line with its 3 points, none of the 20 queued ones">
        <SeedOnceProbe />
      </Section>

      <Section
        title="43. Change timeReference after appending"
        expect="append a few minutes, then toggle 'Change timeReference' several times: every point stays and the chart looks identical each time (same labels, same positions); before this increment the appended points vanished">
        <TimeReferenceProbe />
      </Section>

      <Section
        title="44. Unmount while streaming"
        expect="press Start, then tap 'Hide chart' and 'Show chart' repeatedly, also while it runs: no crash, no red screen, no errors in Logcat; each show starts a fresh empty chart that streams again">
        <StreamProbe
          datasets={STREAM_SEED_1}
          streaming={STREAM_FOLLOW}
          callsPerSecond={60}
          pointsPerCall={1}
          showToggle
        />
      </Section>
    </ScrollView>
  );
}
