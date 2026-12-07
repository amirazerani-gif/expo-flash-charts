import { LineChart } from 'expo-flash-charts';
import * as React from 'react';
import { View } from 'react-native';

import {
  BASE,
  WITH_RIGHT,
  X_OFF,
  X_TOP,
  Y_FORCED,
  Y_OFF,
  Y_RANGE,
  Y_RIGHT_OFF,
  Y_STEP_ONE,
} from '../data';
import { Button, CHART_STYLE, ROW, type TestCase } from '../ui';

// 7: removing a prop must restore the default.
function PropRemovalProbe() {
  const [forced, setForced] = React.useState(true);
  return (
    <View>
      <View style={ROW}>
        <Button
          label={forced ? 'Remove yAxisLeft' : 'Add yAxisLeft'}
          onPress={() => setForced((f) => !f)}
        />
      </View>
      <LineChart style={CHART_STYLE} datasets={BASE} yAxisLeft={forced ? Y_FORCED : undefined} />
    </View>
  );
}

export const axesCases: TestCase[] = [
  {
    title: '1. Defaults',
    expect: 'same as before; x labels are fractional (0.7, 1.4...) because no granularity is set',
    render: () => <LineChart style={CHART_STYLE} datasets={BASE} />,
  },
  {
    title: '2. X axis on top, granularity 1, no grid',
    expect: 'labels 0 to 4 on the top edge, whole numbers only, no vertical grid lines',
    render: () => <LineChart style={CHART_STYLE} datasets={BASE} xAxis={X_TOP} />,
  },
  {
    title: '3. Left axis forced to 0 to 12',
    expect: 'y axis spans 0 to 12 even though the data peaks at 9',
    render: () => <LineChart style={CHART_STYLE} datasets={BASE} yAxisLeft={Y_RANGE} />,
  },
  {
    title: '4. Dataset on the right axis (auto-enabled)',
    expect: 'a right axis appears with values in the hundreds, the left axis shows 0 to 10',
    render: () => <LineChart style={CHART_STYLE} datasets={WITH_RIGHT} />,
  },
  {
    title: '5. Right axis explicitly disabled',
    expect: 'no right axis labels, even though Revenue still uses the right scale',
    render: () => <LineChart style={CHART_STYLE} datasets={WITH_RIGHT} yAxisRight={Y_RIGHT_OFF} />,
  },
  {
    title: '6. Both axes disabled',
    expect: 'only the lines and the legend, no axis labels or axis lines',
    render: () => <LineChart style={CHART_STYLE} datasets={BASE} xAxis={X_OFF} yAxisLeft={Y_OFF} />,
  },
  {
    title: '6b. Left axis with a step of 1',
    expect: 'y labels 0, 1, 2, 3 ... 10 instead of 0, 2, 4, 6, 8, 10',
    render: () => <LineChart style={CHART_STYLE} datasets={BASE} yAxisLeft={Y_STEP_ONE} />,
  },
  {
    title: '7. Prop removal (tap the button)',
    expect:
      'starts at 0 to 20; after the tap the axis goes back to automatic (about 0 to 10); tap again to force it back',
    render: () => <PropRemovalProbe />,
  },
];
