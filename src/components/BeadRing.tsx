import { memo, useMemo } from 'react';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

const BEADS = 33;
const GAP_DEGREES = 26;
const GAP_CENTER = 128; // screen coords: 0° = right, 90° = down → bottom-left

interface BeadRingProps {
  size: number;
  /** Number of filled beads (0..33). */
  filled: number;
  /** Highlight the most recently counted bead. */
  pulse: boolean;
  dark: boolean;
}

function polar(cx: number, cy: number, radius: number, degrees: number) {
  const radians = (degrees * Math.PI) / 180;
  return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) };
}

/** A 33-bead misbaha drawn in SVG with a tassel at the bottom-left. */
export const BeadRing = memo(function BeadRing({ size, filled, pulse, dark }: BeadRingProps) {
  const geometry = useMemo(() => {
    const center = size / 2;
    const ringRadius = size * 0.38;
    const span = 360 - GAP_DEGREES;
    const step = span / (BEADS - 1);
    const beadRadius = Math.min(((2 * Math.PI * ringRadius) / BEADS) * 0.43, size * 0.034);
    const beads = Array.from({ length: BEADS }, (_, index) => {
      const angle = GAP_CENTER + GAP_DEGREES / 2 + index * step;
      return { index, ...polar(center, center, ringRadius, angle) };
    });
    const anchor = polar(center, center, ringRadius, GAP_CENTER);
    return { center, ringRadius, beadRadius, beads, anchor };
  }, [size]);

  const { center, ringRadius, beadRadius, beads, anchor } = geometry;
  const tasselAngle = GAP_CENTER - 90; // rotate so the tassel hangs outward
  const s = size / 340;

  return (
    <Svg width={size} height={size}>
      <Defs>
        <RadialGradient id="wood" cx="35%" cy="30%" r="75%">
          <Stop offset="0" stopColor={dark ? '#F4E2C2' : '#FBEBD0'} />
          <Stop offset="0.55" stopColor={dark ? '#D9BF95' : '#E6CDA2'} />
          <Stop offset="1" stopColor={dark ? '#A88B60' : '#BE9F72'} />
        </RadialGradient>
        <RadialGradient id="jade" cx="35%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#4FAE84" />
          <Stop offset="0.5" stopColor="#1F6B4D" />
          <Stop offset="1" stopColor="#0C3524" />
        </RadialGradient>
        <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#F3D27A" stopOpacity="0.55" />
          <Stop offset="1" stopColor="#F3D27A" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="face" cx="50%" cy="45%" r="55%">
          <Stop offset="0" stopColor={dark ? '#173329' : '#F2F7F2'} />
          <Stop offset="1" stopColor={dark ? '#0E1F19' : '#E3EEE6'} />
        </RadialGradient>
        <LinearGradient id="tassel" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#1F6B4D" />
          <Stop offset="1" stopColor="#0B2E20" />
        </LinearGradient>
      </Defs>

      <Circle cx={center} cy={center} r={ringRadius - beadRadius * 1.6} fill="url(#face)" />
      <Circle cx={center} cy={center} r={ringRadius} stroke={dark ? '#5C4E35' : '#CDB990'} strokeWidth={1} fill="none" opacity={0.6} />

      {/* Tassel */}
      <G transform={`translate(${anchor.x} ${anchor.y}) rotate(${tasselAngle}) scale(${s})`}>
        <Rect x={-7} y={6} width={14} height={22} rx={7} fill="url(#jade)" />
        <Circle cx={0} cy={36} r={5} fill="#C9A24C" />
        <Path d="M-5 40 L5 40 L16 104 L-16 104 Z" fill="url(#tassel)" />
        {[-12, -8, -4, 0, 4, 8, 12].map((x) => (
          <Line key={x} x1={x * 0.35} y1={44} x2={x} y2={104} stroke="#2F8A63" strokeWidth={1} opacity={0.7} />
        ))}
      </G>
      <Circle cx={anchor.x} cy={anchor.y} r={beadRadius * 1.15} fill="url(#jade)" />

      {beads.map((bead) => {
        const isFilled = bead.index < filled;
        const isLatest = pulse && bead.index === filled - 1;
        return (
          <G key={bead.index}>
            {isLatest ? <Circle cx={bead.x} cy={bead.y} r={beadRadius * 2.2} fill="url(#glow)" /> : null}
            <Circle
              cx={bead.x}
              cy={bead.y + beadRadius * 0.18}
              r={beadRadius}
              fill="#000000"
              opacity={0.18}
            />
            <Circle cx={bead.x} cy={bead.y} r={isLatest ? beadRadius * 1.12 : beadRadius} fill={isFilled ? 'url(#jade)' : 'url(#wood)'} />
          </G>
        );
      })}
    </Svg>
  );
});

export const BEAD_COUNT = BEADS;
