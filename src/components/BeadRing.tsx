import { memo, useMemo } from 'react';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { BeadSkin } from '@/store/useAppStore';

const BEADS = 33;
const GAP_DEGREES = 26;
const GAP_CENTER = 128; // screen coords: 0° = right, 90° = down → bottom-left

export interface BeadSkinStyle {
  id: BeadSkin;
  name: string;
  /** Highlight, body and shadow colors of a counted bead. */
  stops: readonly [string, string, string];
  tassel: readonly [string, string];
  thread: string;
  /** Specular highlight strength; glassy stones shine more. */
  shine: number;
}

export const BEAD_SKINS: readonly BeadSkinStyle[] = [
  { id: 'jade', name: 'Nefrit', stops: ['#5BC394', '#1F6B4D', '#0A2E1F'], tassel: ['#1F6B4D', '#0B2E20'], thread: '#2F8A63', shine: 0.55 },
  { id: 'wood', name: "Yog'och", stops: ['#E9BC82', '#9C5E2A', '#4E2B10'], tassel: ['#7A4520', '#3A1F0B'], thread: '#B0773F', shine: 0.25 },
  { id: 'lapis', name: 'Lojuvard', stops: ['#7D9DF0', '#24449A', '#0C1A48'], tassel: ['#24449A', '#0C1A48'], thread: '#D9B45A', shine: 0.5 },
  { id: 'pearl', name: 'Marvarid', stops: ['#FFFFFF', '#E6E0D4', '#A99E8A'], tassel: ['#E6E0D4', '#8F8473'], thread: '#C9BFAE', shine: 0.85 },
  { id: 'gold', name: 'Oltin', stops: ['#FFF3C8', '#E2B24C', '#7E561A'], tassel: ['#C99632', '#6B4812'], thread: '#F1D58E', shine: 0.75 },
  { id: 'crystal', name: 'Billur', stops: ['#FFFFFF', '#AEDCF5', '#4F86AE'], tassel: ['#8CC4E6', '#3E6E92'], thread: '#DDEFFA', shine: 0.95 },
  { id: 'oltu', name: 'Qora tosh', stops: ['#8A8A8A', '#262626', '#030303'], tassel: ['#2A2A2A', '#050505'], thread: '#B9B9B9', shine: 0.7 },
];

export function getBeadSkin(id: BeadSkin): BeadSkinStyle {
  return BEAD_SKINS.find((skin) => skin.id === id) ?? (BEAD_SKINS[0] as BeadSkinStyle);
}

interface BeadRingProps {
  size: number;
  /** Number of filled beads (0..33). */
  filled: number;
  /** Highlight the most recently counted bead. */
  pulse: boolean;
  dark: boolean;
  skin?: BeadSkin;
}

function polar(cx: number, cy: number, radius: number, degrees: number) {
  const radians = (degrees * Math.PI) / 180;
  return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) };
}

/** A 33-bead misbaha drawn in SVG with a tassel at the bottom-left. */
export const BeadRing = memo(function BeadRing({ size, filled, pulse, dark, skin = 'jade' }: BeadRingProps) {
  const style = getBeadSkin(skin);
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
  const gem = `gem-${style.id}`;

  return (
    <Svg width={size} height={size}>
      <Defs>
        <RadialGradient id={gem} cx="35%" cy="30%" r="75%">
          <Stop offset="0" stopColor={style.stops[0]} />
          <Stop offset="0.5" stopColor={style.stops[1]} />
          <Stop offset="1" stopColor={style.stops[2]} />
        </RadialGradient>
        <RadialGradient id="beadShine" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="beadGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#F3D27A" stopOpacity="0.6" />
          <Stop offset="1" stopColor="#F3D27A" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="beadFace" cx="50%" cy="45%" r="55%">
          <Stop offset="0" stopColor={dark ? '#173329' : '#F2F7F2'} />
          <Stop offset="1" stopColor={dark ? '#0E1F19' : '#E3EEE6'} />
        </RadialGradient>
        <LinearGradient id={`tassel-${style.id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={style.tassel[0]} />
          <Stop offset="1" stopColor={style.tassel[1]} />
        </LinearGradient>
      </Defs>

      <Circle cx={center} cy={center} r={ringRadius - beadRadius * 1.6} fill="url(#beadFace)" />
      <Circle cx={center} cy={center} r={ringRadius} stroke={style.thread} strokeWidth={1.2} fill="none" opacity={0.55} />

      <G transform={`translate(${anchor.x} ${anchor.y}) rotate(${tasselAngle}) scale(${s})`}>
        <Rect x={-7} y={6} width={14} height={22} rx={7} fill={`url(#${gem})`} />
        <Circle cx={0} cy={36} r={5} fill="#C9A24C" />
        <Path d="M-5 40 L5 40 L16 104 L-16 104 Z" fill={`url(#tassel-${style.id})`} />
        {[-12, -8, -4, 0, 4, 8, 12].map((x) => (
          <Line key={x} x1={x * 0.35} y1={44} x2={x} y2={104} stroke={style.thread} strokeWidth={1} opacity={0.7} />
        ))}
      </G>
      <Circle cx={anchor.x} cy={anchor.y} r={beadRadius * 1.15} fill={`url(#${gem})`} />

      {beads.map((bead) => {
        const isFilled = bead.index < filled;
        const isLatest = pulse && bead.index === filled - 1;
        const radius = isLatest ? beadRadius * 1.14 : beadRadius;
        return (
          <G key={bead.index}>
            {isLatest ? <Circle cx={bead.x} cy={bead.y} r={beadRadius * 2.3} fill="url(#beadGlow)" /> : null}
            <Circle cx={bead.x} cy={bead.y + beadRadius * 0.2} r={beadRadius} fill="#000000" opacity={isFilled ? 0.22 : 0.08} />
            <Circle
              cx={bead.x}
              cy={bead.y}
              r={radius}
              fill={`url(#${gem})`}
              opacity={isFilled ? 1 : 0.26}
              stroke={isFilled ? 'none' : style.stops[1]}
              strokeWidth={isFilled ? 0 : 1}
              strokeOpacity={0.7}
            />
            {isFilled ? (
              <Circle
                cx={bead.x - radius * 0.32}
                cy={bead.y - radius * 0.36}
                r={radius * 0.38}
                fill="url(#beadShine)"
                opacity={style.shine}
              />
            ) : null}
          </G>
        );
      })}
    </Svg>
  );
});

export const BEAD_COUNT = BEADS;
