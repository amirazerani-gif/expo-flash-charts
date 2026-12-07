import { LineChart } from 'expo-flash-charts';
import * as React from 'react';
import { View } from 'react-native';

import {
  BASE,
  CPU_ONLY,
  REVENUE_ONLY,
  STEPPED_FORMATTED_ONLY,
  X_BAD_PATTERN,
  X_CATEGORIES,
  X_TIME,
  X_TIME_NO_REF,
  Y_CURRENCY,
  Y_PERCENT,
} from '../data';
import { Button, CHART_STYLE, ROW, type TestCase } from '../ui';

// 15: removing a format must restore the plain number labels.
function FormatRemovalProbe() {
  const [currency, setCurrency] = React.useState(true);
  return (
    <View>
      <View style={ROW}>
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
    </View>
  );
}

export const formatterCases: TestCase[] = [
  {
    title: '8. Currency labels on the left axis',
    expect: 'y labels like $0, $100, $200 ... $500, no decimals',
    render: () => <LineChart style={CHART_STYLE} datasets={REVENUE_ONLY} yAxisLeft={Y_CURRENCY} />,
  },
  {
    title: '9. Percent with fixed decimals',
    expect: 'y labels like 0.0%, 2.0%, 4.0% ...',
    render: () => <LineChart style={CHART_STYLE} datasets={BASE} yAxisLeft={Y_PERCENT} />,
  },
  {
    title: '10. Category labels on x',
    expect: 'Mon, Tue, Wed, Thu, Fri under the five points',
    render: () => <LineChart style={CHART_STYLE} datasets={BASE} xAxis={X_CATEGORIES} />,
  },
  {
    title: '11. Time axis with timeReference',
    expect:
      "HH:mm labels about every minute or two (in the device's time zone, so the hour may not be 09), and 7 evenly spaced points",
    render: () => <LineChart style={CHART_STYLE} datasets={CPU_ONLY} xAxis={X_TIME} />,
  },
  {
    title: '12. Same data without timeReference',
    expect:
      'the precision problem: points land on a coarse grid, so the line looks stepped and labels repeat or jump unevenly',
    render: () => <LineChart style={CHART_STYLE} datasets={CPU_ONLY} xAxis={X_TIME_NO_REF} />,
  },
  {
    title: '13. Formatted value labels on a dataset',
    expect: "the stepped line's point labels read like 6.0 k, 4.0 k, 8.0 k",
    render: () => <LineChart style={CHART_STYLE} datasets={STEPPED_FORMATTED_ONLY} />,
  },
  {
    title: '14. Invalid date pattern',
    expect:
      'plain numeric x labels (the fallback) and no crash; Logcat shows a warning from ExpoFlashCharts',
    render: () => <LineChart style={CHART_STYLE} datasets={BASE} xAxis={X_BAD_PATTERN} />,
  },
  {
    title: '15. Format removal (tap the button)',
    expect:
      'starts with $ labels; after the tap the y labels go back to plain numbers; tap again for $ labels',
    render: () => <FormatRemovalProbe />,
  },
];
