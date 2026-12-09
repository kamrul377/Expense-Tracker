import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

// Donut / ring chart drawn with SVG circles. `children` are shown in the centre.
// segments: [{ id, value, color }], total: sum used for the full circle
export default function DonutChart({ size = 150, stroke = 24, track = '#E5E7EB', segments = [], total = 1, rounded = false, children }) {
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  const center = size / 2;
  const gap = segments.length > 1 ? 3 : 0;
  let offset = 0;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <G rotation="-90" origin={`${center}, ${center}`}>
          <Circle cx={center} cy={center} r={r} stroke={track} strokeWidth={stroke} fill="none" />
          {total > 0 &&
            segments.map((s, i) => {
              const share = (s.value / total) * C;
              const len = Math.max(0, share - gap);
              const el = (
                <Circle
                  key={s.id || i}
                  cx={center}
                  cy={center}
                  r={r}
                  stroke={s.color}
                  strokeWidth={stroke}
                  fill="none"
                  strokeDasharray={`${len} ${C - len}`}
                  strokeDashoffset={-offset}
                  strokeLinecap={rounded ? 'round' : 'butt'}
                />
              );
              offset += share;
              return el;
            })}
        </G>
      </Svg>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>{children}</View>
      </View>
    </View>
  );
}