import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { C } from './theme';

// The mark: an orange cut in half, its segments read as the meridians of a globe — an atlas of food.
const SEGMENTS = 8;
const GAP = 7; // degrees between segments

function wedge(i: number, size: number) {
  const cx = size / 2;
  const r = size * 0.36;
  const rin = size * 0.06;
  const a0 = ((i * 360) / SEGMENTS + GAP / 2 - 90) * (Math.PI / 180);
  const a1 = (((i + 1) * 360) / SEGMENTS - GAP / 2 - 90) * (Math.PI / 180);
  const p = (a: number, rr: number) => `${cx + rr * Math.cos(a)},${cx + rr * Math.sin(a)}`;
  return `M${p(a0, rin)} L${p(a0, r)} A${r},${r} 0 0 1 ${p(a1, r)} L${p(a1, rin)} Z`;
}

type Props = { size?: number; animate?: boolean; spin?: boolean };

export function LogoMark({ size = 120, animate = false, spin = false }: Props) {
  const rind = useSharedValue(animate ? 0 : 1);
  const leaf = useSharedValue(animate ? 0 : 1);
  const turn = useSharedValue(0);

  useEffect(() => {
    if (animate) {
      rind.value = withSpring(1, { damping: 11, stiffness: 120 });
      leaf.value = withDelay(SEGMENTS * 70 + 250, withSpring(1, { damping: 8, stiffness: 140 }));
    }
    if (spin) {
      turn.value = withRepeat(withTiming(360, { duration: 2400, easing: Easing.inOut(Easing.cubic) }), -1);
    }
  }, [animate, spin, rind, leaf, turn]);

  const rindStyle = useAnimatedStyle(() => ({
    transform: [{ scale: rind.value }, { rotate: `${turn.value}deg` }],
    opacity: Math.min(1, rind.value * 1.5),
  }));
  const leafStyle = useAnimatedStyle(() => ({
    transform: [{ scale: leaf.value }, { rotate: `${(1 - leaf.value) * -40}deg` }],
    opacity: leaf.value,
  }));

  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={[StyleSheet.absoluteFill, rindStyle]}>
        <Svg width={size} height={size}>
          <Circle cx={size / 2} cy={size / 2} r={size * 0.44} fill={C.citrus} />
          <Circle cx={size / 2} cy={size / 2} r={size * 0.395} fill={C.pith} />
        </Svg>
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <Segment key={i} i={i} size={size} animate={animate} />
        ))}
      </Animated.View>
      <Animated.View
        style={[
          { position: 'absolute', right: size * 0.02, top: -size * 0.04, width: size * 0.34, height: size * 0.34 },
          leafStyle,
        ]}>
        <Svg width="100%" height="100%" viewBox="0 0 40 40">
          <Path d="M6 34 C6 14 18 4 36 4 C36 22 26 34 6 34 Z" fill={C.leaf} />
          <Path d="M8 32 C16 22 24 14 32 8" stroke={C.forest} strokeWidth={2} strokeLinecap="round" fill="none" />
        </Svg>
      </Animated.View>
    </View>
  );
}

function Segment({ i, size, animate }: { i: number; size: number; animate: boolean }) {
  const s = useSharedValue(animate ? 0 : 1);
  useEffect(() => {
    if (animate) s.value = withDelay(200 + i * 70, withSpring(1, { damping: 13, stiffness: 170 }));
  }, [animate, i, s]);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: s.value }], opacity: Math.min(1, s.value) }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, st]}>
      <Svg width={size} height={size}>
        <Path d={wedge(i, size)} fill={i % 2 ? C.citrus : C.citrusHi} />
      </Svg>
    </Animated.View>
  );
}
