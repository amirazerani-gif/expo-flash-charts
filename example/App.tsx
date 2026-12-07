import * as React from 'react';
import { ScrollView, Text } from 'react-native';

import { axesCases } from './src/cases/axes';
import { eventCases } from './src/cases/events';
import { formatterCases } from './src/cases/formatters';
import { legendTouchAnimationCases } from './src/cases/legendTouchAnimation';
import { refMethodCases } from './src/cases/refMethods';
import { streamingCases } from './src/cases/streaming';
import { Section, type TestCase } from './src/ui';

const CASES: TestCase[] = [
  ...axesCases,
  ...formatterCases,
  ...legendTouchAnimationCases,
  ...eventCases,
  ...refMethodCases,
  ...streamingCases,
];

// Every case is a collapsed section: nothing is mounted until you open it.
export default function App() {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#fff' }}
      contentContainerStyle={{ paddingTop: 60, paddingHorizontal: 16, paddingBottom: 60 }}>
      <Text style={{ fontSize: 20, fontWeight: '700', marginBottom: 12 }}>expo-flash-charts</Text>
      {CASES.map((testCase) => (
        <Section key={testCase.title} {...testCase} />
      ))}
    </ScrollView>
  );
}
