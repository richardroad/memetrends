import { useEffect, useId, useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

/**
 * The Eatlas mark: a glossy 3D orange that is also a globe.
 * Meridians turn like a spinning atlas; a leaf on top keeps it a fruit.
 */
type Props = { size?: number; animate?: boolean; spin?: boolean };

const R = 34; // sphere radius in a 100×100 box
const CX = 50;
const CY = 55;

export function LogoMark({ size = 120, animate = false, spin = false }: Props) {
  const phase = usePhase(animate, spin);
  const pop = useSharedValue(animate ? 0 : 1);
  const leaf = useSharedValue(animate ? 0 : 1);

  useEffect(() => {
    if (!animate) return;
    pop.value = withSpring(1, { damping: 9, stiffness: 110 });
    leaf.value = withDelay(650, withSpring(1, { damping: 7, stiffness: 150 }));
  }, [animate, pop, leaf]);

  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }], opacity: Math.min(1, pop.value * 2) }));
  const leafStyle = useAnimatedStyle(() => ({ transform: [{ scale: leaf.value }, { rotate: `${(1 - leaf.value) * -50}deg` }], opacity: Math.min(1, leaf.value) }));

  const id = `lg${size}${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const meridians = [0, 1, 2, 3].map((k) => {
    const th = phase + (k * Math.PI) / 4;
    return { rx: Math.abs(Math.cos(th)) * R, front: Math.sin(th) > 0 };
  });

  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={[{ position: 'absolute', width: size, height: size }, popStyle]}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id={`${id}b`} cx="36%" cy="30%" r="78%">
              <Stop offset="0" stopColor="#FFE7BE" />
              <Stop offset="0.3" stopColor="#FFB25A" />
              <Stop offset="0.7" stopColor="#EC6E1E" />
              <Stop offset="1" stopColor="#7E2C0A" />
            </RadialGradient>
            <RadialGradient id={`${id}h`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#FF9A3C" stopOpacity="0.45" />
              <Stop offset="1" stopColor="#FF9A3C" stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id={`${id}s`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
            </RadialGradient>
            <LinearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0.55" stopColor="#FFD9A0" stopOpacity="0" />
              <Stop offset="1" stopColor="#FFD9A0" stopOpacity="0.7" />
            </LinearGradient>
            <ClipPath id={`${id}c`}>
              <Circle cx={CX} cy={CY} r={R} />
            </ClipPath>
          </Defs>
          {/* halo and ground shadow */}
          <Circle cx={CX} cy={CY} r={48} fill={`url(#${id}h)`} />
          <Ellipse cx={CX} cy={95} rx={24} ry={3.2} fill="#000" opacity={0.5} />
          {/* body */}
          <Circle cx={CX} cy={CY} r={R} fill={`url(#${id}b)`} />
          <G clipPath={`url(#${id}c)`}>
            {/* latitudes */}
            {[-20, 0, 20].map((dy) => {
              const rr = Math.sqrt(R * R - dy * dy);
              return <Ellipse key={dy} cx={CX} cy={CY + dy} rx={rr} ry={rr * 0.2} stroke="#FFE3BA" strokeOpacity={0.22} strokeWidth={1.1} fill="none" />;
            })}
            {/* meridians */}
            {meridians.map((m, k) => (
              <Ellipse key={k} cx={CX} cy={CY} rx={Math.max(0.6, m.rx)} ry={R} stroke="#FFE3BA" strokeOpacity={m.front ? 0.38 : 0.12} strokeWidth={1.2} fill="none" />
            ))}
            {/* peel pores */}
            {PORES.map(([x, y, r], k) => <Circle key={k} cx={x} cy={y} r={r} fill="#7E2C0A" opacity={0.18} />)}
          </G>
          {/* rim light and specular */}
          <Circle cx={CX} cy={CY} r={R - 0.6} stroke={`url(#${id}r)`} strokeWidth={1.6} fill="none" />
          <Ellipse cx={38} cy={40} rx={11} ry={7} fill={`url(#${id}s)`} transform="rotate(-32 38 40)" />
          <Circle cx={31} cy={51} r={1.6} fill="#FFF" opacity={0.6} />
          {/* stem */}
          <Path d="M49 22 C49 19 50 17 52 16" stroke="#5B3A1E" strokeWidth={3} strokeLinecap="round" fill="none" />
        </Svg>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', width: size * 0.4, height: size * 0.4, left: size * 0.47, top: -size * 0.15 }, leafStyle]}>
        <Svg width="100%" height="100%" viewBox="0 0 40 40">
          <Defs>
            <LinearGradient id={`${id}l`} x1="0" y1="1" x2="1" y2="0">
              <Stop offset="0" stopColor="#1C6B3E" />
              <Stop offset="0.55" stopColor="#47B566" />
              <Stop offset="1" stopColor="#C9F29A" />
            </LinearGradient>
          </Defs>
          <Path d="M4 34 C4 15 17 4 37 3 C37 22 25 34 4 34 Z" fill={`url(#${id}l)`} />
          <Path d="M6 32 C15 22 23 14 33 7" stroke="#E6FFD0" strokeOpacity={0.7} strokeWidth={1.6} strokeLinecap="round" fill="none" />
        </Svg>
      </Animated.View>
    </View>
  );
}

// fixed pseudo-random pores so every render looks the same
const PORES: [number, number, number][] = (() => {
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const out: [number, number, number][] = [];
  for (let i = 0; i < 46; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * R;
    out.push([CX + Math.cos(a) * d, CY + Math.sin(a) * d, 0.5 + rnd() * 0.5]);
  }
  return out;
})();

/** Rotation of the globe: a decelerating turn on launch, or a steady spin while thinking. */
function usePhase(animate: boolean, spin: boolean) {
  const [phase, setPhase] = useState(0.6);
  useEffect(() => {
    if (!animate && !spin) return;
    const start = Date.now();
    let raf = 0;
    const tick = () => {
      const t = (Date.now() - start) / 1000;
      if (spin) setPhase(0.6 + t * 2.2);
      else {
        const p = Math.min(1, t / 2.2);
        setPhase(0.6 + (1 - (1 - p) ** 3) * Math.PI * 1.5);
        if (p >= 1) return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate, spin]);
  return phase;
}
