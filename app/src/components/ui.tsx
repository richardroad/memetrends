import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, Easing } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ACCENT_GRADIENT, C, F, R } from '@/brand/theme';

export const tap = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
};

type TxtProps = TextProps & { v?: 'h1' | 'h2' | 'h3' | 'body' | 'small' | 'label' | 'num'; color?: string };
export function Txt({ v = 'body', color, style, ...rest }: TxtProps) {
  return <Text {...rest} style={[styles[v], color ? { color } : null, style]} />;
}

export function Screen({ children, scroll = true, style }: { children: ReactNode; scroll?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <LinearGradient colors={['#241A12', C.bg2, C.bg, C.bg]} locations={[0, 0.22, 0.6, 1]} style={{ flex: 1 }} start={{ x: 0.2, y: 0 }} end={{ x: 0.5, y: 1 }}>
      <SafeAreaView edges={['top', 'left', 'right']} style={[{ flex: 1 }, style]}>
        {children}
      </SafeAreaView>
    </LinearGradient>
  );
}

/** Pressable that springs down a little and taps the haptic engine. */
export function Press({
  onPress, children, style, disabled, scaleTo = 0.96, outer,
}: { onPress?: () => void; children: ReactNode; style?: StyleProp<ViewStyle>; disabled?: boolean; scaleTo?: number; outer?: StyleProp<ViewStyle> }) {
  const s = useSharedValue(1);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Pressable
      disabled={disabled}
      style={outer}
      onPressIn={() => (s.value = withSpring(scaleTo, { damping: 15, stiffness: 400 }))}
      onPressOut={() => (s.value = withSpring(1, { damping: 12, stiffness: 300 }))}
      onPress={() => { tap(); onPress?.(); }}>
      <Animated.View style={[st, style, disabled && { opacity: 0.4 }]}>{children}</Animated.View>
    </Pressable>
  );
}

export function Button({ title, onPress, disabled, ghost }: { title: string; onPress?: () => void; disabled?: boolean; ghost?: boolean }) {
  return (
    <Press onPress={onPress} disabled={disabled} style={[styles.btn, ghost && styles.btnGhost]}>
      {!ghost && <LinearGradient colors={ACCENT_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />}
      <Txt style={[styles.btnTxt, ghost && { color: C.ink }]}>{title}</Txt>
    </Press>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Press onPress={onPress} style={[styles.chip, active && styles.chipOn]}>
      <Txt v="small" color={active ? C.bg : C.ink} style={{ fontFamily: F.semi }}>{label}</Txt>
    </Press>
  );
}

/** Horizontal bar that grows to its value. */
export function Bar({ value, color, height = 10, delay = 0 }: { value: number; color: string; height?: number; delay?: number }) {
  const w = useSharedValue(0);
  useEffect(() => {
    const id = setTimeout(() => (w.value = withTiming(Math.max(0, Math.min(1, value)), { duration: 900, easing: Easing.out(Easing.cubic) })), delay);
    return () => clearTimeout(id);
  }, [value, delay, w]);
  const st = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: 'rgba(246,239,230,0.1)', overflow: 'hidden' }}>
      <Animated.View style={[{ height, borderRadius: height / 2, backgroundColor: color }, st]} />
    </View>
  );
}

/** Animated count-up for big numbers. Runs on the JS thread so it works with any text. */
export function useCountUp(target: number, duration = 1100) {
  const [v, setV] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = Date.now(), a = from.current;
    let raf = 0;
    const step = () => {
      const p = Math.min(1, (Date.now() - start) / duration);
      const e = 1 - (1 - p) ** 3;
      setV(a + (target - a) * e);
      if (p < 1) raf = requestAnimationFrame(step);
      else from.current = target;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

export const fmt = (n: number) => Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ');

const styles = StyleSheet.create({
  h1: { fontFamily: F.display, fontSize: 30, lineHeight: 36, color: C.ink, letterSpacing: -0.5 },
  h2: { fontFamily: F.display, fontSize: 22, lineHeight: 28, color: C.ink, letterSpacing: -0.3 },
  h3: { fontFamily: F.bold, fontSize: 18, lineHeight: 24, color: C.ink },
  body: { fontFamily: F.body, fontSize: 16, lineHeight: 23, color: C.ink },
  small: { fontFamily: F.medium, fontSize: 13, lineHeight: 18, color: C.mute },
  label: { fontFamily: F.semi, fontSize: 14, lineHeight: 19, color: C.mute },
  num: { fontFamily: F.display, fontSize: 20, color: C.ink, fontVariant: ['tabular-nums'] } as TextStyle,
  btn: { backgroundColor: C.accent, borderRadius: R.pill, paddingVertical: 17, alignItems: 'center', overflow: 'hidden', shadowColor: C.accent, shadowOpacity: 0.4, shadowRadius: 18, shadowOffset: { width: 0, height: 6 } },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: C.line, shadowOpacity: 0 },
  btnTxt: { fontFamily: F.bold, fontSize: 17, color: '#1A0F05' },
  card: { backgroundColor: C.card, borderRadius: R.l, padding: 18, borderWidth: 1, borderColor: C.line },
  chip: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: R.pill, borderWidth: 1, borderColor: C.line, backgroundColor: 'rgba(246,239,230,0.05)' },
  chipOn: { backgroundColor: C.accentHi, borderColor: C.accentHi },
});
