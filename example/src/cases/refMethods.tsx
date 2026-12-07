import {
  LineChart,
  type LineChartRef,
  type LineDataset,
  type ValueSelectedEvent,
  type XAxisConfig,
} from 'expo-flash-charts';
import * as React from 'react';
import { Text, View } from 'react-native';

import {
  ANIM_A,
  ANIMATE,
  CPU_ONLY,
  EMPTY,
  LIVE_SEED,
  LIVE_SEED_B,
  LONG,
  LONG_TIME,
  ONE_MIN,
  T0,
  TOUCH_HIGHLIGHT_ONLY,
  X_TIME,
} from '../data';
import {
  Button,
  CHART_STYLE,
  CHART_STYLE_SMALL,
  LABEL,
  logRejection,
  Readout,
  ROW,
  type TestCase,
} from '../ui';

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
        <Button
          label="setData A (2 lines)"
          onPress={() => logRejection(ref.current?.setData(ANIM_A))}
        />
        <Button
          label="setData red (1 line)"
          onPress={() => logRejection(ref.current?.setData(LIVE_SEED_B))}
        />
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
        <Button
          label="Show range"
          onPress={() => logRejection(ref.current?.setVisibleXRange(range))}
        />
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

export const refMethodCases: TestCase[] = [
  {
    title: '31. append',
    expect:
      "each 'Append 1 point' adds one point at the right end and the axes grow, earlier points stay; 'Append 5 points' adds five at once; Metro shows 'AppendProbe render' once, because no React state holds the data",
    render: () => <AppendProbe />,
  },
  {
    title: '32. setData and clear',
    expect:
      "'setData A' shows an indigo and an orange line, rising with the animation; 'setData red' shows one red line (so colors survive setData's conversion); 'clear' empties the chart completely; 'setData A' brings it back",
    render: () => <SetDataProbe />,
  },
  {
    title: '33. Rejections',
    expect:
      "append(5) rejects with a message about dataset index 5 and 1 dataset; the three calls on the empty chart reject with a 'no data yet' message; the control append resolves; write down the exact messages shown, so I can tell whether Expo changes them on the way",
    render: () => <ErrorProbe />,
  },
  {
    title: '34. setVisibleXRange and moveToX',
    expect:
      "'Go to 20' before 'Show range' changes nothing (the chart is not zoomed); 'Show range' zooms in to about 10 x-units; then 'Go to 0/20' put the left edge at that x; 'Go to 40' stops where the data ends (x 49), so the left edge sits near 39",
    render: () => <ViewportProbe datasets={LONG} range={10} jumps={LONG_JUMPS} />,
  },
  {
    title: '34b. The same on a time axis',
    expect:
      "'Show range' leaves about 10 minutes visible; 'Go to 09:20' shows labels starting near 09:20 UTC (shifted by your device's UTC offset); landing on the right minute proves moveToX subtracts timeReference, otherwise it would jump past the end of the data",
    render: () => (
      <ViewportProbe
        datasets={LONG_TIME}
        xAxis={X_TIME}
        range={10 * ONE_MIN}
        jumps={LONG_TIME_JUMPS}
      />
    ),
  },
  {
    title: '35. Props vs ref',
    expect:
      "'Append point' adds a point; after 'Re-render parent' (same constant array) the point stays; 'Swap datasets prop' resets the chart to the prop's data; 'Toggle inline copy' keeps the appended points, because an identical-content array is not re-applied",
    render: () => <PropsVsRefProbe />,
  },
  {
    title: '36. Append on a time axis, then tap',
    expect:
      "'Append next minute' adds 09:07, 09:08 ... (UTC); tapping the new point reports exactly the appended x and ISO time, with zero seconds",
    render: () => <TimeAppendProbe />,
  },
];
