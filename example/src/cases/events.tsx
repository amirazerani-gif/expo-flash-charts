import { LineChart, type LineChartProps, type ValueSelectedEvent } from 'expo-flash-charts';
import * as React from 'react';
import { Text, View } from 'react-native';

import {
  BASE,
  CPU_ONLY,
  OVERLAP,
  TOUCH_HIGHLIGHT_ONLY,
  TOUCH_NO_HIGHLIGHT,
  WITH_RIGHT,
  X_TIME,
} from '../data';
import { CHART_STYLE, type TestCase } from '../ui';

type ProbeProps = Pick<LineChartProps, 'datasets' | 'xAxis' | 'touch'> & {
  /** Also show the reported x as an ISO time. Used for the time-axis case. */
  asTime?: boolean;
};

// Owns its own state, so a tap re-renders only this component, not the whole screen.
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

export const eventCases: TestCase[] = [
  {
    title: '25. Tap and drag: readout',
    expect:
      'tapping a point sets the readout to its dataset, x and y (x 0 to 4, y from the data); dragging slowly across the chart raises the event counter by one per point reached, not one per touch move',
    render: () => <EventProbe datasets={BASE} touch={TOUCH_HIGHLIGHT_ONLY} />,
  },
  {
    title: '26. Two overlapping datasets',
    expect:
      'at x = 1, tapping the high point (y 9) reports dataset 1 and tapping the low point (y 2) reports dataset 0; where the lines coincide (x = 0, 2, 4) one of the two is reported, consistently',
    render: () => <EventProbe datasets={OVERLAP} touch={TOUCH_HIGHLIGHT_ONLY} />,
  },
  {
    title: '27. Time axis: timeReference add-back',
    expect:
      'the ISO time in the readout is exactly 2026-11-11T09:0n:00.000Z, n = 0 to 6 (UTC), with zero seconds and zero milliseconds, and x is a 13-digit timestamp, not a small offset',
    render: () => (
      <EventProbe datasets={CPU_ONLY} xAxis={X_TIME} touch={TOUCH_HIGHLIGHT_ONLY} asTime />
    ),
  },
  {
    title: '28. Highlight off',
    expect:
      "tapping and dragging draw no crosshair and the readout stays at 'no event yet' with 0 events",
    render: () => <EventProbe datasets={BASE} touch={TOUCH_NO_HIGHLIGHT} />,
  },
  {
    title: '29. Tap the same point twice',
    expect:
      "the second tap on the already-selected point clears it ('nothing selected'); note what you actually see, because this confirms or corrects that",
    render: () => <EventProbe datasets={BASE} touch={TOUCH_HIGHLIGHT_ONLY} />,
  },
  {
    title: '30. Right-axis dataset',
    expect:
      'tapping a Revenue point (green) reports its data value (120, 340, 210, 480 or 300), not a position scaled to the left axis (0 to 10)',
    render: () => <EventProbe datasets={WITH_RIGHT} touch={TOUCH_HIGHLIGHT_ONLY} />,
  },
];
