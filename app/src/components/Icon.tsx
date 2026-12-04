import Svg, { Circle, Path } from 'react-native-svg';

export type IconName = 'today' | 'atlas' | 'agent' | 'progress' | 'send' | 'close' | 'plus' | 'minus' | 'back';

/** Small line-icon set drawn for the brand (24px grid). */
export function Icon({ name, color, size = 24 }: { name: IconName; color: string; size?: number }) {
  const p = { stroke: color, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'today' && (
        <>
          <Circle cx={12} cy={12} r={8} {...p} />
          <Path d="M12 4a8 8 0 0 1 8 8h-8z" fill={color} stroke="none" />
        </>
      )}
      {name === 'atlas' && (
        <>
          <Circle cx={12} cy={12} r={8.5} {...p} />
          <Path d="M3.5 12h17M12 3.5c3 2.4 3 14.6 0 17M12 3.5c-3 2.4-3 14.6 0 17" {...p} />
        </>
      )}
      {name === 'agent' && <Path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" {...p} />}
      {name === 'progress' && <Path d="M4 19h16M6 15l4-4 3 3 5-6M15 8h3v3" {...p} />}
      {name === 'send' && <Path d="M5 12h13M13 6l6 6-6 6" {...p} />}
      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...p} />}
      {name === 'plus' && <Path d="M12 5v14M5 12h14" {...p} />}
      {name === 'minus' && <Path d="M5 12h14" {...p} />}
      {name === 'back' && <Path d="M15 5l-7 7 7 7" {...p} />}
    </Svg>
  );
}
