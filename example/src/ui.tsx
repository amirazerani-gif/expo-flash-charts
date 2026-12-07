import * as React from 'react';
import { Pressable, Text, View } from 'react-native';

/** One test bench case. `render` is only called while its section is open. */
export type TestCase = {
  title: string;
  expect: string;
  render: () => React.ReactElement;
};

export const CHART_STYLE = { height: 220 };
export const CHART_STYLE_SMALL = { height: 160 };
export const LABEL = { fontSize: 12, fontWeight: '600' as const, marginTop: 8, marginBottom: 2 };
export const ROW = {
  flexDirection: 'row' as const,
  flexWrap: 'wrap' as const,
  gap: 8,
  marginBottom: 8,
};

/** A collapsible case. Collapsed means unmounted: nothing inside it exists until it is opened. */
export function Section({ title, expect, render }: TestCase) {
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
          {render()}
        </View>
      )}
    </View>
  );
}

export function Button({ label, onPress }: { label: string; onPress: () => void }) {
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

export function Readout({ text }: { text: string }) {
  return (
    <View style={{ backgroundColor: '#F3F4F6', borderRadius: 8, padding: 8, marginBottom: 8 }}>
      <Text style={{ fontSize: 12, fontFamily: 'monospace' }}>{text}</Text>
    </View>
  );
}

export function Choices({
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

// Ref calls return Promises that reject on invalid calls. Cases that don't test the
// rejection itself just log it to Metro and carry on.
export function logRejection(promise?: Promise<void>) {
  promise?.catch((e: Error) => console.warn('ref call rejected:', e.message));
}