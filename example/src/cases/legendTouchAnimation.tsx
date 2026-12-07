import { LineChart } from 'expo-flash-charts';
import * as React from 'react';
import { Text, View } from 'react-native';

import {
  ANIM_A,
  ANIM_B,
  ANIM_DEFAULT,
  ANIM_DURATION_ZERO,
  ANIM_X,
  ANIM_XY,
  ANIM_Y,
  ANIMATE,
  BASE,
  EASING_CONFIGS,
  EASINGS,
  LEGEND_OFF,
  LEGEND_TOP_CENTER,
  TOUCH_HIGHLIGHT_ONLY,
  TOUCH_OFF,
} from '../data';
import { Button, CHART_STYLE, CHART_STYLE_SMALL, LABEL, ROW, type TestCase } from '../ui';

// 20: the animation plays when the data changes, and must not replay for other changes.
function AnimationProbe() {
  const [swap, setSwap] = React.useState(false);
  const [legendOff, setLegendOff] = React.useState(false);
  return (
    <View>
      <View style={ROW}>
        <Button label="Swap data" onPress={() => setSwap((s) => !s)} />
        <Button label="Toggle legend" onPress={() => setLegendOff((v) => !v)} />
      </View>
      <LineChart
        style={CHART_STYLE}
        datasets={swap ? ANIM_B : ANIM_A}
        animation={ANIMATE}
        legend={legendOff ? LEGEND_OFF : undefined}
      />
    </View>
  );
}

// 21: removing the legend prop must restore the default legend.
function LegendRemovalProbe() {
  const [legendTop, setLegendTop] = React.useState(true);
  return (
    <View>
      <View style={ROW}>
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
    </View>
  );
}

// 22: the three animation axes side by side.
function AnimationAxesProbe() {
  const [swap, setSwap] = React.useState(false);
  const datasets = swap ? ANIM_B : ANIM_A;
  return (
    <View>
      <View style={ROW}>
        <Button label="Replay" onPress={() => setSwap((s) => !s)} />
      </View>
      <Text style={LABEL}>{"axis: 'x'"}</Text>
      <LineChart style={CHART_STYLE_SMALL} datasets={datasets} animation={ANIM_X} />
      <Text style={LABEL}>{"axis: 'y'"}</Text>
      <LineChart style={CHART_STYLE_SMALL} datasets={datasets} animation={ANIM_Y} />
      <Text style={LABEL}>{"axis: 'xy'"}</Text>
      <LineChart style={CHART_STYLE_SMALL} datasets={datasets} animation={ANIM_XY} />
    </View>
  );
}

// 23: the default animation, an explicit off, and no animation prop.
function AnimationDefaultsProbe() {
  const [swap, setSwap] = React.useState(false);
  const datasets = swap ? ANIM_B : ANIM_A;
  return (
    <View>
      <View style={ROW}>
        <Button label="Replay" onPress={() => setSwap((s) => !s)} />
      </View>
      <Text style={LABEL}>{'animation={{}}  (default animation)'}</Text>
      <LineChart style={CHART_STYLE_SMALL} datasets={datasets} animation={ANIM_DEFAULT} />
      <Text style={LABEL}>{'animation={{ duration: 0 }}  (explicitly off)'}</Text>
      <LineChart style={CHART_STYLE_SMALL} datasets={datasets} animation={ANIM_DURATION_ZERO} />
      <Text style={LABEL}>no animation prop</Text>
      <LineChart style={CHART_STYLE_SMALL} datasets={datasets} />
    </View>
  );
}

// 24: all 22 easings, one at a time or as an automatic sweep.
function EasingSweepProbe() {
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
    <View>
      <View style={ROW}>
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
    </View>
  );
}

export const legendTouchAnimationCases: TestCase[] = [
  {
    title: '16. Legend hidden',
    expect: 'no legend under the chart; the plot grows to fill the space',
    render: () => <LineChart style={CHART_STYLE} datasets={BASE} legend={LEGEND_OFF} />,
  },
  {
    title: '17. Legend on top, centered',
    expect: 'the legend sits above the plot, centered horizontally',
    render: () => <LineChart style={CHART_STYLE} datasets={BASE} legend={LEGEND_TOP_CENTER} />,
  },
  {
    title: '18. All touch off',
    expect: 'tapping does nothing, and the page scrolls even when your swipe starts on this chart',
    render: () => <LineChart style={CHART_STYLE} datasets={BASE} touch={TOUCH_OFF} />,
  },
  {
    title: '19. Highlight only',
    expect:
      'a tap draws crosshair lines on the nearest point; pinching and double-tapping do nothing',
    render: () => <LineChart style={CHART_STYLE} datasets={BASE} touch={TOUCH_HIGHLIGHT_ONLY} />,
  },
  {
    title: '20. Animation (1000 ms)',
    expect:
      "the lines rise from the baseline (default axis 'y') on 'Swap data'; 'Toggle legend' must NOT replay the animation",
    render: () => <AnimationProbe />,
  },
  {
    title: '21. Legend removal (tap the button)',
    expect:
      'starts top-centered; after the tap it returns to the default bottom-left; tap again for top-centered',
    render: () => <LegendRemovalProbe />,
  },
  {
    title: '22. Animation axes: x, y, xy',
    expect:
      "tap Replay: 'x' reveals the line segment by segment (the chunky one), 'y' rises smoothly from the baseline, 'xy' does both; compare how smooth each looks",
    render: () => <AnimationAxesProbe />,
  },
  {
    title: '23. Animation defaults',
    expect:
      'tap Replay: the first chart animates (800 ms, y axis, easeOutCubic); the other two change instantly',
    render: () => <AnimationDefaultsProbe />,
  },
  {
    title: '24. Easing sweep (all 22)',
    expect:
      'every easing name is accepted without an error; the label shows the active one; the curves differ (easeInExpo starts very slowly, the bounce ones bounce at the end)',
    render: () => <EasingSweepProbe />,
  },
];
