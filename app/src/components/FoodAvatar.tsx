import { memo, useId, type ReactElement } from 'react';
import Svg, { Circle, Defs, Ellipse, G, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';

/**
 * Food characters: glossy, softly lit, with a little face.
 * Each food maps to a drawn shape; colours come from the food itself.
 * Drawn in a 100×100 box, light from the top left.
 */

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
const L = (c: string, t: number) => mix(c, '#ffffff', t);
const D = (c: string, t: number) => mix(c, '#000000', t);

const INK = '#2A160C';
const GREEN = '#4CAF50';
const BROWN = '#7A4A26';

type Kit = { p: (c: string) => string; spec: (x: number, y: number, rx: number, ry: number, rot?: number) => ReactElement };

function Face({ x, y, s = 1, ink = INK }: { x: number; y: number; s?: number; ink?: string }) {
  return (
    <G>
      <Ellipse cx={x - 12 * s} cy={y + 5 * s} rx={3.6 * s} ry={2.2 * s} fill="#FF6F8E" opacity={0.45} />
      <Ellipse cx={x + 12 * s} cy={y + 5 * s} rx={3.6 * s} ry={2.2 * s} fill="#FF6F8E" opacity={0.45} />
      <Ellipse cx={x - 6.5 * s} cy={y} rx={2.5 * s} ry={3.1 * s} fill={ink} />
      <Ellipse cx={x + 6.5 * s} cy={y} rx={2.5 * s} ry={3.1 * s} fill={ink} />
      <Circle cx={x - 5.6 * s} cy={y - 1.2 * s} r={0.95 * s} fill="#fff" />
      <Circle cx={x + 7.4 * s} cy={y - 1.2 * s} r={0.95 * s} fill="#fff" />
      <Path d={`M${x - 3.6 * s} ${y + 4.6 * s} Q${x} ${y + 8.4 * s} ${x + 3.6 * s} ${y + 4.6 * s}`} stroke={ink} strokeWidth={1.8 * s} strokeLinecap="round" fill="none" />
    </G>
  );
}

const leaf = (x: number, y: number, rot: number, s = 1, c = GREEN) => (
  <G transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <Path d="M0 0 C4 -8 14 -10 20 -6 C14 0 6 4 0 0 Z" fill={c} />
    <Path d="M1 -1 C7 -4 12 -5 17 -6" stroke={L(c, 0.5)} strokeWidth={0.9} fill="none" />
  </G>
);

type Shape = (k: Kit, c: string) => { body: ReactElement; face?: { x: number; y: number; s?: number; ink?: string } };

const round = (extra: (k: Kit, c: string) => ReactElement | null, r = 31, cy = 57): Shape => (k, c) => ({
  body: (
    <G>
      <Circle cx={50} cy={cy} r={r} fill={k.p(c)} />
      {k.spec(38, cy - r * 0.52, r * 0.32, r * 0.2, -30)}
      {extra(k, c)}
    </G>
  ),
  face: { x: 50, y: cy + 4 },
});

const SHAPES: Record<string, Shape> = {
  apple: round(() => (
    <G>
      <Path d="M44 28 Q50 32 56 28" stroke={D('#c8352b', 0.35)} strokeWidth={2} fill="none" strokeLinecap="round" />
      <Path d="M50 30 C50 24 51 20 54 16" stroke={BROWN} strokeWidth={3} strokeLinecap="round" fill="none" />
      {leaf(54, 20, -20, 0.9)}
    </G>
  )),
  tomato: round(() => (
    <G>
      <Polygon points="50,22 54,29 63,27 57,33 61,40 50,35 39,40 43,33 37,27 46,29" fill="#3E9A45" />
      <Path d="M50 24 L50 16" stroke="#2F7A35" strokeWidth={3} strokeLinecap="round" />
    </G>
  )),
  orange: round((k, c) => (
    <G>
      {[[34, 50], [62, 44], [44, 78], [66, 70], [56, 58], [30, 66]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={0.9} fill={D(c, 0.25)} />)}
      <Circle cx={50} cy={27} r={2} fill="#6B8E23" />
      {leaf(51, 26, -30, 0.8)}
    </G>
  )),
  blueberry: round((k, c) => (
    <G>
      <Polygon points="50,24 53,29 59,28 55,32 57,37 50,34 43,37 45,32 41,28 47,29" fill={D(c, 0.45)} />
      <Circle cx={50} cy={31} r={2.4} fill={D(c, 0.6)} />
    </G>
  ), 29, 59),
  kiwi: (k, c) => ({
    body: (
      <G>
        <Circle cx={50} cy={57} r={32} fill={k.p('#8B6A3E')} />
        <Circle cx={50} cy={57} r={27} fill={k.p('#8DC63F')} />
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2;
          return <Ellipse key={i} cx={50 + Math.cos(a) * 14} cy={57 + Math.sin(a) * 14} rx={1.2} ry={2.2} fill="#1E1E1E" transform={`rotate(${(a * 180) / Math.PI + 90} ${50 + Math.cos(a) * 14} ${57 + Math.sin(a) * 14})`} />;
        })}
        <Ellipse cx={50} cy={57} rx={9} ry={11} fill="#F3F7D4" />
        {k.spec(38, 40, 9, 5, -30)}
      </G>
    ),
    face: { x: 50, y: 56, s: 0.62 },
  }),
  onion: (k, c) => ({
    body: (
      <G>
        <Path d="M50 18 C54 30 82 40 80 62 C78 82 62 90 50 90 C38 90 22 82 20 62 C18 40 46 30 50 18 Z" fill={k.p(c)} />
        <Path d="M50 22 C44 40 40 70 46 88 M50 22 C58 40 62 70 56 88" stroke={L(c, 0.4)} strokeWidth={1.2} fill="none" opacity={0.7} />
        {k.spec(37, 50, 8, 5, -40)}
      </G>
    ),
    face: { x: 50, y: 64 },
  }),
  garlic: (k) => ({
    body: (
      <G>
        <Path d="M50 16 C52 28 80 40 78 62 C76 82 62 88 50 88 C38 88 24 82 22 62 C20 40 48 28 50 16 Z" fill={k.p('#F3EEDF')} />
        <Path d="M50 20 C40 40 38 70 44 86 M50 20 C60 40 62 70 56 86" stroke="#D8CDB2" strokeWidth={1.6} fill="none" />
        <Path d="M42 88 L40 93 M50 89 L50 94 M58 88 L60 93" stroke="#CDBE9C" strokeWidth={1.4} strokeLinecap="round" />
        {k.spec(36, 50, 8, 5, -40)}
      </G>
    ),
    face: { x: 50, y: 64 },
  }),
  beet: (k, c) => ({
    body: (
      <G>
        {leaf(48, 30, -110, 1.3, '#3E9A45')}
        {leaf(52, 30, -60, 1.2, '#4CAF50')}
        <Path d="M50 30 C70 30 82 46 80 62 C78 80 62 90 50 96 C38 90 22 80 20 62 C18 46 30 30 50 30 Z" fill={k.p(c)} />
        {k.spec(36, 46, 9, 6, -35)}
      </G>
    ),
    face: { x: 50, y: 62 },
  }),
  cabbage: round((k, c) => (
    <G>
      <Path d="M28 46 C40 36 60 36 72 46 M24 62 C38 50 62 50 76 62 M50 28 C44 46 44 70 50 88" stroke={D(c, 0.2)} strokeWidth={1.6} fill="none" opacity={0.7} />
    </G>
  ), 32),
  walnut: round((k, c) => (
    <G>
      <Path d="M50 26 L50 88" stroke={D(c, 0.35)} strokeWidth={2} />
      <Path d="M30 44 q6 4 0 8 q-6 4 0 8 M70 44 q-6 4 0 8 q6 4 0 8 M38 34 q4 6 10 4 M62 34 q-4 6 -10 4 M38 80 q4 -6 10 -4 M62 80 q-4 -6 -10 -4" stroke={D(c, 0.3)} strokeWidth={1.6} fill="none" />
    </G>
  ), 31),
  potato: (k, c) => ({
    body: (
      <G>
        <Path d="M22 58 C20 40 36 28 54 30 C74 32 84 46 80 64 C76 82 58 88 42 86 C28 84 23 72 22 58 Z" fill={k.p(c)} />
        {[[34, 46], [68, 52], [60, 78], [32, 74]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={1.4} fill={D(c, 0.35)} />)}
        {k.spec(38, 40, 9, 5, -25)}
      </G>
    ),
    face: { x: 52, y: 60 },
  }),
  sweetpot: (k, c) => ({
    body: (
      <G>
        <Path d="M12 62 C16 44 40 34 60 36 C78 38 90 48 88 58 C86 70 66 80 44 78 C28 76 14 72 12 62 Z" fill={k.p(c)} />
        <Path d="M30 50 q4 2 8 0 M60 72 q4 2 8 0" stroke={D(c, 0.3)} strokeWidth={1.4} fill="none" />
        {k.spec(40, 44, 10, 4, -10)}
      </G>
    ),
    face: { x: 52, y: 58 },
  }),
  egg: (k) => ({
    body: (
      <G>
        <Path d="M50 14 C68 14 80 44 80 62 C80 80 66 90 50 90 C34 90 20 80 20 62 C20 44 32 14 50 14 Z" fill={k.p('#F7E7CF')} />
        {k.spec(38, 36, 9, 6, -30)}
      </G>
    ),
    face: { x: 50, y: 62 },
  }),
  banana: (k, c) => ({
    body: (
      <G>
        <Path d="M16 40 C20 70 46 86 74 80 C84 78 88 72 86 68 C66 74 40 64 28 40 C26 34 18 32 16 40 Z" fill={k.p(c)} />
        <Path d="M16 40 L14 33" stroke="#5B4A1E" strokeWidth={4} strokeLinecap="round" />
        <Path d="M86 68 L90 70" stroke="#3B2A10" strokeWidth={3} strokeLinecap="round" />
        <Path d="M24 48 C34 66 52 76 74 76" stroke={L(c, 0.45)} strokeWidth={2} fill="none" opacity={0.7} />
      </G>
    ),
    face: { x: 52, y: 68, s: 0.75 },
  }),
  carrot: (k, c) => ({
    body: (
      <G>
        {leaf(48, 26, -110, 1.1, '#4CAF50')}
        {leaf(52, 26, -70, 1.1, '#3E9A45')}
        <Path d="M30 30 C40 26 60 26 70 30 C68 52 58 80 50 94 C42 80 32 52 30 30 Z" fill={k.p(c)} />
        <Path d="M36 44 l8 0 M56 52 l7 0 M40 64 l7 0 M53 74 l5 0" stroke={D(c, 0.3)} strokeWidth={1.6} strokeLinecap="round" />
        {k.spec(40, 36, 6, 3, -10)}
      </G>
    ),
    face: { x: 50, y: 46, s: 0.8 },
  }),
  cucumber: (k, c) => ({
    body: (
      <G transform="rotate(-24 50 56)">
        <Rect x={12} y={38} width={76} height={34} rx={17} fill={k.p(c)} />
        {[[28, 46], [44, 64], [60, 46], [74, 62], [36, 58]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={1.3} fill={L(c, 0.5)} />)}
        <Rect x={22} y={42} width={40} height={6} rx={3} fill="#fff" opacity={0.25} />
      </G>
    ),
    face: { x: 52, y: 56, s: 0.85 },
  }),
  pepper: (k, c) => ({
    body: (
      <G>
        <Path d="M50 30 C58 24 74 26 78 40 C82 56 76 82 64 88 C58 91 54 86 50 88 C46 86 42 91 36 88 C24 82 18 56 22 40 C26 26 42 24 50 30 Z" fill={k.p(c)} />
        <Path d="M50 32 C48 48 48 70 50 86" stroke={D(c, 0.25)} strokeWidth={1.6} fill="none" />
        <Path d="M50 30 C50 24 52 20 58 18" stroke="#2F7A35" strokeWidth={4} strokeLinecap="round" fill="none" />
        <Path d="M40 28 Q50 34 60 28 Q50 24 40 28 Z" fill="#3E9A45" />
        {k.spec(34, 44, 7, 5, -30)}
      </G>
    ),
    face: { x: 50, y: 60 },
  }),
  broccoli: (k, c) => ({
    body: (
      <G>
        <Path d="M40 60 L36 90 Q50 94 64 90 L60 60 Z" fill={k.p('#9CCB6A')} />
        {[[50, 34, 15], [32, 44, 13], [68, 44, 13], [40, 56, 12], [60, 56, 12], [50, 50, 13]].map(([x, y, r], i) => (
          <G key={i}>
            <Circle cx={x} cy={y} r={r} fill={k.p(c)} />
            <Circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.25} fill={L(c, 0.35)} opacity={0.8} />
          </G>
        ))}
      </G>
    ),
    face: { x: 50, y: 74, s: 0.7 },
  }),
  spinach: (k, c) => ({
    body: (
      <G>
        <Path d="M50 92 L50 76" stroke="#6FAE4B" strokeWidth={4} strokeLinecap="round" />
        <Path d="M50 78 C24 72 16 42 30 26 C40 14 60 14 70 26 C84 42 76 72 50 78 Z" fill={k.p(c)} />
        <Path d="M50 76 L50 26 M50 60 L36 48 M50 60 L64 48 M50 44 L40 34 M50 44 L60 34" stroke={L(c, 0.35)} strokeWidth={1.4} fill="none" />
        {k.spec(36, 34, 7, 4, -40)}
      </G>
    ),
    face: { x: 50, y: 56, s: 0.85 },
  }),
  avocado: (k, c) => ({
    body: (
      <G>
        <Path d="M50 12 C64 12 70 32 76 48 C84 68 74 92 50 92 C26 92 16 68 24 48 C30 32 36 12 50 12 Z" fill={k.p('#2F5A1E')} />
        <Path d="M50 18 C61 18 66 34 71 49 C78 66 70 86 50 86 C30 86 22 66 29 49 C34 34 39 18 50 18 Z" fill={k.p('#D8E68A')} />
        <Circle cx={50} cy={64} r={13} fill={k.p('#9A5B2E')} />
        {k.spec(40, 30, 5, 3, -30)}
      </G>
    ),
    face: { x: 50, y: 40, s: 0.75 },
  }),
  strawberry: (k, c) => ({
    body: (
      <G>
        <Path d="M50 92 C34 84 18 64 20 44 C22 32 34 28 50 32 C66 28 78 32 80 44 C82 64 66 84 50 92 Z" fill={k.p(c)} />
        {[[34, 46], [50, 44], [66, 46], [30, 60], [42, 58], [58, 58], [70, 60], [38, 72], [50, 72], [62, 72], [50, 84]].map(([x, y], i) => (
          <Ellipse key={i} cx={x} cy={y} rx={1.1} ry={1.7} fill="#FFE27A" />
        ))}
        <Polygon points="50,26 56,34 66,30 60,38 50,36 40,38 34,30 44,34" fill="#3E9A45" />
        <Path d="M50 28 L50 18" stroke="#2F7A35" strokeWidth={3} strokeLinecap="round" />
        {k.spec(34, 44, 6, 4, -30)}
      </G>
    ),
    face: { x: 50, y: 58, s: 0.85 },
  }),
  drumstick: (k, c) => ({
    body: (
      <G>
        <Path d="M66 64 L80 82" stroke="#F4EAD8" strokeWidth={8} strokeLinecap="round" />
        <Circle cx={82} cy={80} r={5} fill="#F4EAD8" />
        <Circle cx={78} cy={86} r={5} fill="#F4EAD8" />
        <Path d="M20 48 C20 26 46 18 62 30 C76 42 74 62 64 68 C54 74 34 74 26 66 C22 62 20 56 20 48 Z" fill={k.p('#D9934A')} />
        <Path d="M30 40 l14 -6 M34 54 l18 -8" stroke="#B86E2E" strokeWidth={2} strokeLinecap="round" opacity={0.7} />
        {k.spec(34, 34, 9, 5, -25)}
      </G>
    ),
    face: { x: 46, y: 50, s: 0.85 },
  }),
  fillet: (k, c) => ({
    body: (
      <G>
        <Path d="M18 56 C16 38 36 28 56 30 C76 32 86 44 84 58 C82 74 64 84 44 82 C28 80 20 70 18 56 Z" fill={k.p(c)} />
        <Path d="M30 46 l40 -6 M28 58 l46 -6 M32 70 l38 -6" stroke={D(c, 0.3)} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
        {k.spec(36, 40, 9, 4, -15)}
      </G>
    ),
    face: { x: 52, y: 56, s: 0.85 },
  }),
  steak: (k, c) => ({
    body: (
      <G>
        <Path d="M16 54 C14 34 36 24 58 28 C78 32 88 46 84 62 C80 78 60 86 40 82 C24 78 17 68 16 54 Z" fill="#F4E2CF" />
        <Path d="M22 54 C21 38 38 31 57 34 C74 37 81 48 78 61 C75 74 59 79 42 76 C29 73 23 66 22 54 Z" fill={k.p(c)} />
        <Path d="M36 46 q6 4 12 0 M56 62 q6 3 10 -2 M40 66 q4 2 8 0" stroke="#F4E2CF" strokeWidth={1.6} fill="none" opacity={0.8} />
        {k.spec(38, 42, 8, 4, -15)}
      </G>
    ),
    face: { x: 52, y: 56, s: 0.8, ink: '#1A0B06' },
  }),
  salmon: (k, c) => ({
    body: (
      <G>
        <Path d="M18 44 C30 30 70 28 84 40 L80 74 C66 84 34 84 20 76 Z" fill={k.p(c)} />
        <Path d="M30 36 C36 50 36 66 30 80 M46 32 C52 48 52 68 46 84 M62 32 C68 48 68 68 62 84" stroke="#FFE3D2" strokeWidth={2.4} fill="none" opacity={0.8} />
        <Path d="M80 40 L84 40 L82 74 L80 74 Z" fill="#B0B8C0" />
        {k.spec(34, 42, 8, 3, -10)}
      </G>
    ),
    face: { x: 54, y: 58, s: 0.8, ink: '#3A140A' },
  }),
  can: (k, c) => ({
    body: (
      <G>
        <Rect x={22} y={36} width={56} height={46} rx={4} fill={k.p('#B8C0C8')} />
        <Rect x={22} y={46} width={56} height={26} fill={k.p('#2E6FB5')} />
        <Ellipse cx={50} cy={36} rx={28} ry={8} fill="#DDE3E8" />
        <Ellipse cx={50} cy={36} rx={22} ry={5.5} fill="#AEB6BE" />
        <Path d="M30 58 C40 50 60 50 70 58 C60 66 40 66 30 58 Z" fill="#FFB38A" opacity={0.9} />
      </G>
    ),
    face: { x: 50, y: 58, s: 0.75 },
  }),
  shrimp: (k, c) => ({
    body: (
      <G>
        <Path d="M70 30 C86 44 82 74 58 82 C42 88 26 80 22 66 L34 62 C38 70 48 72 56 68 C68 62 68 46 60 38 Z" fill={k.p(c)} />
        <Path d="M64 34 L54 42 M72 44 L60 48 M74 56 L62 56 M70 68 L58 64 M60 78 L52 70" stroke={L(c, 0.45)} strokeWidth={2} strokeLinecap="round" />
        <Path d="M22 66 L12 58 L14 72 Z" fill={D(c, 0.15)} />
        <Path d="M70 30 C76 22 84 18 90 18 M70 32 C78 28 86 28 92 30" stroke={D(c, 0.25)} strokeWidth={1.4} fill="none" />
      </G>
    ),
    face: { x: 66, y: 48, s: 0.6 },
  }),
  bowl: (k, c) => ({
    body: (
      <G>
        <Ellipse cx={50} cy={50} rx={36} ry={10} fill={D(c, 0.25)} />
        <Path d="M20 48 C24 36 38 30 50 30 C62 30 76 36 80 48 Z" fill={k.p(c)} />
        {GRAINS.map(([x, y], i) => <Ellipse key={i} cx={x} cy={y} rx={1.8} ry={1.2} fill={i % 2 ? L(c, 0.35) : D(c, 0.25)} />)}
        <Path d="M14 50 L86 50 C84 74 70 86 50 86 C30 86 16 74 14 50 Z" fill={k.p('#EDE4D6')} />
        <Path d="M14 50 L86 50" stroke="#fff" strokeWidth={2} opacity={0.7} />
        {k.spec(28, 58, 6, 4, -20)}
      </G>
    ),
    face: { x: 50, y: 66, s: 0.85 },
  }),
  tub: (k, c) => ({
    body: (
      <G>
        <Path d="M24 34 L76 34 L70 86 L30 86 Z" fill={k.p('#F2F2EE')} />
        <Rect x={20} y={28} width={60} height={9} rx={4} fill={k.p(c === '#eef0f2' ? '#7CC4FF' : '#7CC4FF')} />
        <Path d="M27 52 L73 52 L71 70 L29 70 Z" fill="#7CC4FF" opacity={0.35} />
        {k.spec(32, 44, 4, 8, 0)}
      </G>
    ),
    face: { x: 50, y: 60, s: 0.8 },
  }),
  glass: (k, c) => ({
    body: (
      <G>
        <Path d="M28 22 L72 22 L66 88 L34 88 Z" fill="#FFFFFF" opacity={0.16} />
        <Path d="M30.5 40 L69.5 40 L66 88 L34 88 Z" fill={k.p(c)} />
        {c === '#e1a73a' && <Path d="M29 30 C34 24 40 30 46 26 C52 22 58 30 64 26 C68 24 72 28 71 34 L30 36 Z" fill="#FFF8EA" />}
        {c === '#5a2a1a' && [[40, 60], [56, 72], [48, 50], [60, 56]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={1.6} fill="#fff" opacity={0.5} />)}
        <Path d="M28 22 L72 22" stroke="#fff" strokeWidth={2} opacity={0.5} />
        <Rect x={32} y={26} width={4} height={56} rx={2} fill="#fff" opacity={0.35} />
      </G>
    ),
    face: { x: 50, y: 64, s: 0.8, ink: '#1E1E1E' },
  }),
  mug: (k, c) => ({
    body: (
      <G>
        <Path d="M40 24 q-4 -6 0 -12 M52 24 q-4 -6 0 -12" stroke="#fff" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.5} />
        <Path d="M72 46 C86 46 86 70 70 70" stroke={k.p('#F2EFEA')} strokeWidth={7} fill="none" />
        <Path d="M20 34 L76 34 L72 82 C72 88 66 90 60 90 L36 90 C30 90 24 88 24 82 Z" fill={k.p('#F2EFEA')} />
        <Ellipse cx={48} cy={34} rx={28} ry={6} fill={k.p(c)} />
        {k.spec(32, 50, 4, 9, 0)}
      </G>
    ),
    face: { x: 48, y: 60, s: 0.85 },
  }),
  bottle: (k, c) => ({
    body: (
      <G>
        <Rect x={42} y={10} width={16} height={10} rx={3} fill="#3B2A10" />
        <Path d="M44 20 L56 20 L58 32 C70 38 72 46 72 56 L72 84 C72 89 68 92 62 92 L38 92 C32 92 28 89 28 84 L28 56 C28 46 30 38 42 32 Z" fill={k.p(c)} />
        <Rect x={32} y={56} width={36} height={24} rx={4} fill="#F7F0DC" />
        <Ellipse cx={46} cy={68} rx={5} ry={3.5} fill="#556B2F" />
        {leaf(50, 66, -30, 0.6, '#6B8E23')}
        {k.spec(36, 44, 3, 8, 0)}
      </G>
    ),
    face: { x: 50, y: 42, s: 0.6 },
  }),
  cheese: (k, c) => ({
    body: (
      <G>
        <Polygon points="14,72 86,72 86,48 14,62" fill={D(c, 0.12)} />
        <Polygon points="14,62 86,48 60,30" fill={L(c, 0.25)} />
        <Path d="M14 62 L86 48 L86 84 L14 84 Z" fill={k.p(c)} />
        {[[30, 74, 4], [58, 66, 5], [74, 78, 3], [44, 60, 3]].map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r} fill={D(c, 0.2)} />)}
      </G>
    ),
    face: { x: 52, y: 72, s: 0.75 },
  }),
  cube: (k, c) => ({
    body: (
      <G>
        <Polygon points="50,20 82,34 50,48 18,34" fill={L(c, 0.35)} />
        <Polygon points="18,34 50,48 50,88 18,74" fill={k.p(c)} />
        <Polygon points="82,34 50,48 50,88 82,74" fill={D(c, 0.15)} />
      </G>
    ),
    face: { x: 34, y: 60, s: 0.6 },
  }),
  bread: (k, c) => ({
    body: (
      <G>
        <Path d="M22 86 L22 46 C10 42 12 18 34 18 L66 18 C88 18 90 42 78 46 L78 86 Z" fill={k.p(D(c, 0.15))} />
        <Path d="M27 82 L27 48 C17 44 18 23 35 23 L65 23 C82 23 83 44 73 48 L73 82 Z" fill={k.p(L(c, 0.45))} />
        {c === '#9b6a3f' && [[40, 36], [58, 40], [46, 70], [62, 74], [36, 56]].map(([x, y], i) => <Ellipse key={i} cx={x} cy={y} rx={1.6} ry={1} fill="#6B4423" />)}
      </G>
    ),
    face: { x: 50, y: 54, s: 0.85 },
  }),
  almond: (k, c) => ({
    body: (
      <G>
        <Path d="M50 12 C66 22 80 46 76 68 C72 86 60 92 50 92 C40 92 28 86 24 68 C20 46 34 22 50 12 Z" fill={k.p(c)} />
        <Path d="M40 30 q-6 20 0 50 M60 30 q6 20 0 50 M50 20 L50 86" stroke={D(c, 0.2)} strokeWidth={1.2} fill="none" opacity={0.6} />
        {k.spec(40, 34, 5, 8, -15)}
      </G>
    ),
    face: { x: 50, y: 60, s: 0.85 },
  }),
  jar: (k, c) => ({
    body: (
      <G>
        <Rect x={26} y={22} width={48} height={12} rx={4} fill={k.p(c === '#4b4b52' ? '#B0B0B8' : '#C68A3A')} />
        <Path d="M24 36 L76 36 L76 82 C76 88 72 90 66 90 L34 90 C28 90 24 88 24 82 Z" fill="#FFFFFF" opacity={0.2} />
        <Path d="M26 44 L74 44 L74 82 C74 86 70 88 66 88 L34 88 C30 88 26 86 26 82 Z" fill={k.p(c)} />
        {c === '#4b4b52' && GRAINS.map(([x, y], i) => <Circle key={i} cx={x} cy={y + 30} r={1.1} fill="#D8D8E0" opacity={0.6} />)}
        <Rect x={30} y={40} width={4} height={44} rx={2} fill="#fff" opacity={0.35} />
      </G>
    ),
    face: { x: 50, y: 64, s: 0.85 },
  }),
  burger: (k) => ({
    body: (
      <G>
        <Path d="M18 72 L82 72 C82 82 74 86 50 86 C26 86 18 82 18 72 Z" fill={k.p('#D9963F')} />
        <Rect x={16} y={60} width={68} height={12} rx={6} fill={k.p('#6B3A1F')} />
        <Polygon points="18,60 82,60 76,68 64,62 50,70 38,62 26,68" fill="#FFC83D" />
        <Path d="M14 58 q6 -6 12 0 q6 -6 12 0 q6 -6 12 0 q6 -6 12 0 q6 -6 12 0 q6 -6 12 0 L86 62 L14 62 Z" fill="#6CC04A" />
        <Path d="M16 56 C16 28 84 28 84 56 Z" fill={k.p('#E8A24A')} />
        {[[34, 40], [48, 36], [62, 40], [42, 46], [56, 46]].map(([x, y], i) => <Ellipse key={i} cx={x} cy={y} rx={2} ry={1.2} fill="#FFF4D6" />)}
        {k.spec(34, 38, 8, 4, -15)}
      </G>
    ),
    face: { x: 50, y: 74, s: 0.55 },
  }),
  fries: (k) => ({
    body: (
      <G>
        {[[30, 20], [38, 14], [46, 18], [54, 12], [62, 16], [70, 22], [42, 24], [58, 24]].map(([x, y], i) => (
          <Rect key={i} x={x - 3.5} y={y} width={7} height={40} rx={2} fill={i % 2 ? '#FFD45A' : '#F7C23A'} transform={`rotate(${(i - 4) * 3} ${x} ${y + 20})`} />
        ))}
        <Path d="M22 44 L78 44 L70 90 L30 90 Z" fill={k.p('#E53935')} />
        <Path d="M22 44 Q50 56 78 44" stroke="#FFF" strokeWidth={2} fill="none" opacity={0.6} />
      </G>
    ),
    face: { x: 50, y: 68, s: 0.85, ink: '#FFFFFF' },
  }),
  pizza: (k) => ({
    body: (
      <G>
        <Path d="M50 92 L18 26 C38 16 62 16 82 26 Z" fill={k.p('#FFCE5C')} />
        <Path d="M16 26 C36 14 64 14 84 26 L82 32 C62 22 38 22 18 32 Z" fill={k.p('#D98A3A')} />
        {[[40, 40, 6], [60, 44, 5.5], [50, 62, 5], [36, 54, 3]].map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r} fill="#C0392B" />)}
      </G>
    ),
    face: { x: 52, y: 52, s: 0.6 },
  }),
  chips: (k, c) => ({
    body: (
      <G>
        <Path d="M22 18 L78 18 L74 30 C80 50 80 70 74 82 L78 92 L22 92 L26 82 C20 70 20 50 26 30 Z" fill={k.p(c)} />
        <Path d="M22 18 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4" stroke={D(c, 0.25)} strokeWidth={1.6} fill="none" />
        <Ellipse cx={50} cy={36} rx={14} ry={6} fill="#E53935" />
        {k.spec(32, 48, 4, 12, 0)}
      </G>
    ),
    face: { x: 50, y: 62, s: 0.85 },
  }),
  donut: (k, c) => ({
    body: (
      <G>
        <Ellipse cx={50} cy={58} rx={36} ry={30} fill={k.p('#D9A05B')} />
        <Path d="M16 54 C16 34 84 34 84 54 C84 66 76 62 70 68 C64 74 58 66 50 70 C42 74 36 66 30 70 C22 72 16 64 16 54 Z" fill={k.p(c)} />
        <Ellipse cx={50} cy={50} rx={10} ry={6} fill={D('#D9A05B', 0.35)} />
        {[[28, 46, 20], [40, 40, -30], [62, 40, 40], [72, 52, -10], [36, 58, 60], [64, 60, 15]].map(([x, y, r], i) => (
          <Rect key={i} x={x} y={y} width={5} height={1.8} rx={0.9} fill={['#7CC4FF', '#FFE27A', '#8FD9A8'][i % 3]} transform={`rotate(${r} ${x} ${y})`} />
        ))}
      </G>
    ),
    face: { x: 50, y: 76, s: 0.55 },
  }),
  icecream: (k, c) => ({
    body: (
      <G>
        <Path d="M30 50 L70 50 L50 94 Z" fill={k.p('#D99A4E')} />
        <Path d="M34 58 L62 58 M38 68 L58 68 M42 78 L54 78 M38 52 L56 84 M62 52 L44 84" stroke="#B57530" strokeWidth={1.2} />
        <Circle cx={50} cy={36} r={22} fill={k.p(c)} />
        <Path d="M28 44 q6 8 12 2 q6 8 12 2 q6 8 12 2 q4 4 8 -2" fill={k.p(c)} />
        {k.spec(42, 26, 7, 4, -25)}
      </G>
    ),
    face: { x: 50, y: 38, s: 0.75 },
  }),
  sausage: (k, c) => ({
    body: (
      <G>
        <Path d="M14 54 L8 50 M86 54 L92 50" stroke="#B57530" strokeWidth={2} strokeLinecap="round" />
        <Rect x={12} y={40} width={76} height={28} rx={14} fill={k.p(c)} />
        <Path d="M24 46 L70 46" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.3} />
      </G>
    ),
    face: { x: 50, y: 54, s: 0.8 },
  }),
  choc: (k, c) => ({
    body: (
      <G>
        <Rect x={22} y={18} width={56} height={74} rx={4} fill={k.p(c)} />
        {[0, 1].map((cx) => [0, 1, 2].map((cy) => (
          <Rect key={`${cx}${cy}`} x={26 + cx * 26} y={22 + cy * 16} width={22} height={13} rx={2} fill={L(c, 0.1)} stroke={D(c, 0.3)} strokeWidth={1} />
        )))}
        <Path d="M20 70 L80 62 L80 94 L20 94 Z" fill={k.p('#C9A227')} />
      </G>
    ),
    face: { x: 50, y: 80, s: 0.65 },
  }),
};

const GRAINS: [number, number][] = (() => {
  let s = 3;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 26 }, () => [26 + r() * 48, 36 + r() * 12] as [number, number]);
})();

const MAP: Record<string, string> = {
  broccoli: 'broccoli', avocado: 'avocado', banana: 'banana', apple: 'apple', orange: 'orange', kiwi: 'kiwi', blueberry: 'blueberry',
  strawberry: 'strawberry', spinach: 'spinach', tomato: 'tomato', cucumber: 'cucumber', carrot: 'carrot', pepper: 'pepper', beet: 'beet',
  cabbage: 'cabbage', onion: 'onion', garlic: 'garlic', potato: 'potato', sweetpot: 'sweetpot', chicken: 'drumstick', egg: 'egg',
  salmon: 'salmon', tuna: 'can', shrimp: 'shrimp', turkey: 'fillet', beef: 'steak', cottage: 'bowl', yogurt: 'tub', milk: 'glass',
  kefir: 'glass', cheese: 'cheese', tofu: 'cube', lentils: 'bowl', chickpeas: 'bowl', buckwheat: 'bowl', oats: 'bowl', rice: 'bowl',
  quinoa: 'bowl', pasta: 'bowl', wbread: 'bread', bread: 'bread', almond: 'almond', walnut: 'walnut', chia: 'jar', pb: 'jar',
  olive: 'bottle', butter: 'cube', choc: 'choc', honey: 'jar', sugar: 'cube', burger: 'burger', fries: 'fries', pizza: 'pizza',
  chips: 'chips', donut: 'donut', icecream: 'icecream', sausage: 'sausage', cola: 'glass', beer: 'glass', coffee: 'mug',
};

// colour overrides where the atlas swatch is not the best body colour for the drawing
const BODY: Record<string, string> = {
  cottage: '#FBF7EE', rice: '#FAF7F0', oats: '#D9BD8C', quinoa: '#E8D49E', pasta: '#F2CF6E', chickpeas: '#E3BC6E',
  lentils: '#C9663A', buckwheat: '#8E5B3B', milk: '#FBFAF5', kefir: '#F4F2EA', donut: '#FF8FB8', icecream: '#FFE4F0',
  sugar: '#FFFFFF', tofu: '#F4EDD8', butter: '#FFE07A', onion: '#C995C4', chips: '#FFC93C', coffee: '#4A2C1A', shrimp: '#FF9B78',
  turkey: '#E8B98C', egg: '#F7E7CF',
};

export const FoodAvatar = memo(function FoodAvatar({ id, color, size = 56 }: { id: string; color: string; size?: number }) {
  const shape = SHAPES[MAP[id] ?? 'apple'] ?? SHAPES.apple;
  const base = BODY[id] ?? color;
  const gid = `fa_${id}_${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const grads: Record<string, string> = {};
  const p = (c: string) => {
    const key = c.replace('#', '');
    grads[key] = c;
    return `url(#${gid}_${key})`;
  };
  const spec = (x: number, y: number, rx: number, ry: number, rot = 0) => (
    <Ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${gid}_spec)`} transform={`rotate(${rot} ${x} ${y})`} />
  );
  const { body, face } = shape({ p, spec }, base);
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        {Object.entries(grads).map(([k, c]) => (
          <RadialGradient key={k} id={`${gid}_${k}`} cx="34%" cy="28%" r="82%">
            <Stop offset="0" stopColor={L(c, 0.5)} />
            <Stop offset="0.45" stopColor={c} />
            <Stop offset="1" stopColor={D(c, 0.42)} />
          </RadialGradient>
        ))}
        <RadialGradient id={`${gid}_spec`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <Stop offset="1" stopColor="#fff" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Ellipse cx={50} cy={95} rx={26} ry={3.2} fill="#000" opacity={0.4} />
      {body}
      {face && <Face {...face} />}
    </Svg>
  );
});
