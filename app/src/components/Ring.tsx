import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { C } from '@/brand/theme';

import { Txt, fmt, useCountUp } from './ui';

/** Calorie ring: fills as you eat, turns tomato when over budget. */
export function Ring({ eaten, budget, size = 240, label, overLabel }: { eaten: number; budget: number; size?: number; label: string; overLabel: string }) {
  const e = useCountUp(eaten);
  const left = budget - e;
  const sw = 20;
  const r = (size - sw) / 2;
  const circ = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, e / Math.max(1, budget)));
  const over = left < 0;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Defs>
          <LinearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={over ? C.tomato : C.citrusHi} />
            <Stop offset="1" stopColor={over ? '#FF8A6E' : C.citrus} />
          </LinearGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(241,248,243,0.09)" strokeWidth={sw} fill="none" />
        {frac > 0.005 && <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#g)"
          strokeWidth={sw}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circ * frac} ${circ}`}
        />}
      </Svg>
      <Txt style={{ fontFamily: 'Unbounded_700Bold', fontSize: size * 0.2, lineHeight: size * 0.25, color: C.ink, letterSpacing: -1 }}>{fmt(Math.abs(left))}</Txt>
      <Txt v="small">{over ? overLabel : label}</Txt>
    </View>
  );
}
