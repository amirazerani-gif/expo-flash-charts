import {
  LineChart,
  type LineChartRef,
  type LineDataset,
  type StreamingConfig,
} from 'expo-flash-charts';
import * as React from 'react';
import { Text, View } from 'react-native';

import {
  CPU_ONLY,
  EMPTY_SEED,
  LIVE_SEED,
  LIVE_SEED_B,
  LIVE_SEED_C,
  ONE_MIN,
  STREAM_FOLLOW,
  STREAM_FPS_5,
  STREAM_FPS_60,
  STREAM_ON,
  STREAM_SEED_1,
  STREAM_SEED_3,
  STREAM_TRIM,
  T0,
  TOUCH_HIGHLIGHT_ONLY,
  X_TIME,
  X_TIME_SHIFTED,
} from '../data';
import {
  Button,
  CHART_STYLE,
  Choices,
  LABEL,
  logRejection,
  Readout,
  ROW,
  type TestCase,
} from '../ui';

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

// 38: the stress screen. The knobs set how much work the stream creates.
function StressProbe() {
  const [datasetCount, setDatasetCount] = React.useState(1);
  const [calls, setCalls] = React.useState(30);
  const [points, setPoints] = React.useState(1);
  const [fps, setFps] = React.useState(30);

  // The window holds about 5 seconds of data (capped), so the line can actually look like it flows.
  const pointsPerSecond = calls * points; // per dataset
  const windowUnits = Math.min(2000, Math.max(50, pointsPerSecond * 5));
  const streaming = React.useMemo<StreamingConfig>(
    () => ({
      maxPoints: windowUnits * 2,
      followLatest: true,
      visibleXRange: windowUnits,
      maxFps: fps,
    }),
    [windowUnits, fps]
  );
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
      <Choices label="maxFps" options={[15, 30, 60]} onPick={setFps} />
      <Readout
        text={`${datasetCount} dataset(s) | ${bridgeCalls} bridge calls/s | ${bridgeCalls * points} points/s | window ${windowUnits} | maxFps ${fps}`}
      />
      {/* The key remounts the probe, so a new setting starts from a clean, stopped chart. */}
      <StreamProbe
        key={`${datasetCount}-${calls}-${points}-${fps}`}
        datasets={datasetCount === 3 ? STREAM_SEED_3 : STREAM_SEED_1}
        streaming={streaming}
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
        <Button
          label="ref.setData (green)"
          onPress={() => logRejection(ref.current?.setData(LIVE_SEED_C))}
        />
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

export const streamingCases: TestCase[] = [
  {
    title: '37. Start empty',
    expect:
      "the chart starts completely blank (no line, no legend, no axes); the first 'Append point' draws a line with its legend, and each next one extends it, without errors",
    render: () => <StartEmptyProbe />,
  },
  {
    title: '38. Stress screen',
    expect:
      "Start: the line streams and slides; the window holds about 5 seconds of data (capped at 2000 points). Raise the load one knob at a time and watch the performance monitor, or use the gfxinfo commands. Tell me where the UI fps drops, whether 'rejected' ever rises above 0, and how maxFps 15, 30 and 60 differ",
    render: () => <StressProbe />,
  },
  {
    title: '39. maxPoints',
    expect:
      "after about 10 seconds the x axis spans only about 50 units: its left edge keeps moving right (labels near 50, 60, 70...) instead of staying at 0; 'Clear' then 'Start' restarts from x 0",
    render: () => (
      <StreamProbe
        datasets={STREAM_SEED_1}
        streaming={STREAM_TRIM}
        callsPerSecond={10}
        pointsPerCall={1}
      />
    ),
  },
  {
    title: '40. followLatest with visibleXRange',
    expect:
      "the visible window stays about 30 units wide and slides so the newest point is at the right edge; after 'Stop' it stays where it is",
    render: () => (
      <StreamProbe
        datasets={STREAM_SEED_1}
        streaming={STREAM_FOLLOW}
        callsPerSecond={10}
        pointsPerCall={1}
      />
    ),
  },
  {
    title: '41. maxFps: 5 vs 60',
    expect:
      'press Start on both: the 5 fps chart advances in visible steps (about 5 per second, about 6 points per step), the 60 fps chart advances smoothly',
    render: () => (
      <>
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
      </>
    ),
  },
  {
    title: '42. Seed-once and the queue',
    expect:
      "with streaming on: 'Append point' adds a point; 'Toggle datasets prop' changes nothing (ignored); 'ref.setData (green)' replaces everything with a green line, and toggling the datasets prop afterwards still changes nothing; 'Toggle streaming prop' to off, then 'Toggle datasets prop', applies it (normal behavior); 'Append 20 + setData' leaves only the green line with its 3 points, none of the 20 queued ones",
    render: () => <SeedOnceProbe />,
  },
  {
    title: '43. Change timeReference after appending',
    expect:
      "append a few minutes, then toggle 'Change timeReference' several times: every point stays and the chart looks identical each time (same labels, same positions); before streaming existed the appended points vanished",
    render: () => <TimeReferenceProbe />,
  },
  {
    title: '44. Unmount while streaming',
    expect:
      "press Start, then tap 'Hide chart' and 'Show chart' repeatedly, also while it runs: no crash, no red screen, no errors in Logcat; each show starts a fresh empty chart that streams again",
    render: () => (
      <StreamProbe
        datasets={STREAM_SEED_1}
        streaming={STREAM_FOLLOW}
        callsPerSecond={60}
        pointsPerCall={1}
        showToggle
      />
    ),
  },
];
