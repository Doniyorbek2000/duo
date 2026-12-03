import type { ReactNode } from 'react';
import { memo, useMemo } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Pattern, Rect, Stop } from 'react-native-svg';
import { usePalette } from '@/theme';

function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** Sparse twinkling-looking stars (static, cheap). */
export const StarField = memo(function StarField({ count = 60, seed = 7, opacity = 0.7 }: { count?: number; seed?: number; opacity?: number }) {
  const stars = useMemo(() => {
    const random = seeded(seed);
    return Array.from({ length: count }, (_, index) => ({
      key: index,
      x: random() * 400,
      y: random() * 800,
      r: random() * 1.3 + 0.3,
      o: random() * 0.6 + 0.25,
    }));
  }, [count, seed]);
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" pointerEvents="none">
      {stars.map((star) => (
        <Circle key={star.key} cx={star.x} cy={star.y} r={star.r} fill="#F6E7B8" opacity={star.o * opacity} />
      ))}
    </Svg>
  );
});

/** Eight-point star lattice (girih-inspired) used as a faint background texture. */
export const GeometricPattern = memo(function GeometricPattern({ color, opacity = 0.06, style }: { color?: string; opacity?: number; style?: ViewStyle }) {
  const palette = usePalette();
  const stroke = color ?? palette.gold;
  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id="girih" width={56} height={56} patternUnits="userSpaceOnUse">
            <G stroke={stroke} strokeWidth={0.8} fill="none" opacity={opacity * 10}>
              <Rect x={14} y={14} width={28} height={28} />
              <Rect x={14} y={14} width={28} height={28} transform="rotate(45 28 28)" />
              <Circle cx={28} cy={28} r={6} />
              <Line x1={0} y1={0} x2={14} y2={14} />
              <Line x1={56} y1={0} x2={42} y2={14} />
              <Line x1={0} y1={56} x2={14} y2={42} />
              <Line x1={56} y1={56} x2={42} y2={42} />
            </G>
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#girih)" opacity={opacity} />
      </Svg>
    </View>
  );
});

const MOSQUE_PATH =
  'M0 160 L0 120 L18 120 L18 60 Q22 40 26 60 L26 120 L40 120 L40 110 Q70 70 100 110 L100 120 L118 120 L118 98 Q160 30 202 98 L202 120 L216 120 L216 30 Q221 4 226 30 L226 120 L240 120 Q270 76 300 120 L314 120 L314 50 Q319 26 324 50 L324 120 L340 120 Q370 88 400 120 L400 160 Z';

/** Mosque skyline silhouette for footers. */
export const MosqueSilhouette = memo(function MosqueSilhouette({ height = 120, color, opacity = 1 }: { height?: number; color?: string; opacity?: number }) {
  const palette = usePalette();
  const fill = color ?? (palette.mode === 'dark' ? '#050B09' : '#E6DCC6');
  return (
    <Svg width="100%" height={height} viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice" pointerEvents="none">
      <Path d={MOSQUE_PATH} fill={fill} opacity={opacity} />
    </Svg>
  );
});

/** Hanging lanterns with crescent, like a Ramadan night. */
export const Lanterns = memo(function Lanterns({ height = 110 }: { height?: number }) {
  return (
    <Svg width="100%" height={height} viewBox="0 0 400 110" preserveAspectRatio="xMidYMin meet" pointerEvents="none">
      <Defs>
        <LinearGradient id="lanternGlow" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFE7A3" />
          <Stop offset="1" stopColor="#E0A63A" />
        </LinearGradient>
      </Defs>
      {[
        { x: 26, len: 28, s: 1 },
        { x: 58, len: 52, s: 0.8 },
        { x: 342, len: 46, s: 0.85 },
        { x: 374, len: 22, s: 1 },
      ].map((lamp) => (
        <G key={lamp.x}>
          <Line x1={lamp.x} y1={0} x2={lamp.x} y2={lamp.len} stroke="#C8A65A" strokeWidth={1} opacity={0.6} />
          <G transform={`translate(${lamp.x} ${lamp.len}) scale(${lamp.s})`}>
            <Circle cx={0} cy={18} r={22} fill="#F2C86A" opacity={0.12} />
            <Path d="M-6 0 L6 0 L9 6 L-9 6 Z" fill="#B88A2E" />
            <Path d="M-9 6 L9 6 L11 28 L-11 28 Z" fill="url(#lanternGlow)" />
            <Path d="M-11 28 L11 28 L6 34 L-6 34 Z" fill="#B88A2E" />
            <Line x1={-3} y1={8} x2={-3} y2={26} stroke="#B88A2E" strokeWidth={0.8} opacity={0.5} />
            <Line x1={3} y1={8} x2={3} y2={26} stroke="#B88A2E" strokeWidth={0.8} opacity={0.5} />
          </G>
        </G>
      ))}
      <G transform="translate(96 34)">
        <Path d="M14 0 A16 16 0 1 0 30 22 A13 13 0 1 1 14 0 Z" fill="#F3D27A" />
        <Path d="M33 2 l1.6 3.4 3.7 .5 -2.7 2.6 .7 3.7 -3.3 -1.8 -3.3 1.8 .7 -3.7 -2.7 -2.6 3.7 -.5 Z" fill="#F3D27A" />
      </G>
    </Svg>
  );
});

/** Small 8-pointed star ornament (rub el hizb shape) used as a list number badge. */
export function OrnamentBadge({ size = 40, color, children }: { size?: number; color?: string; children?: ReactNode }) {
  const palette = usePalette();
  const stroke = color ?? palette.gold;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 40 40" style={StyleSheet.absoluteFill}>
        <Rect x={8} y={8} width={24} height={24} rx={2} stroke={stroke} strokeWidth={1.2} fill="none" />
        <Rect x={8} y={8} width={24} height={24} rx={2} stroke={stroke} strokeWidth={1.2} fill="none" transform="rotate(45 20 20)" />
      </Svg>
      {children}
    </View>
  );
}
