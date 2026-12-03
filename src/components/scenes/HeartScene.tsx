import { memo, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { seeded, type SceneProps } from './types';
import { usePulse, useSceneClock, useSmoothProgress } from './useSceneClock';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedG = Animated.createAnimatedComponent(G);

const CX = 200;
const CY = 405;
const SCALE = 7.4;

/** Classic parametric heart, sampled into a polygon (so drawing and hit-testing agree). */
function heartPoints(steps = 72): [number, number][] {
  const points: [number, number][] = [];
  for (let index = 0; index < steps; index += 1) {
    const t = (index / steps) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    points.push([CX + x * SCALE, CY - y * SCALE]);
  }
  return points;
}

function insidePolygon(x: number, y: number, polygon: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const [xi, yi] = polygon[i]!;
    const [xj, yj] = polygon[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

interface Spot {
  key: number;
  x: number;
  y: number;
  r: number;
  threshold: number;
  tint: string;
}

function scatter(count: number, seed: number, polygon: [number, number][], from: number, to: number, rMin: number, rMax: number, tints: string[]): Spot[] {
  const random = seeded(seed);
  const spots: Spot[] = [];
  let guard = 0;
  while (spots.length < count && guard < count * 50) {
    guard += 1;
    const x = CX - 125 + random() * 250;
    const y = CY - 115 + random() * 250;
    if (!insidePolygon(x, y, polygon)) continue;
    spots.push({
      key: spots.length,
      x,
      y,
      r: rMin + random() * (rMax - rMin),
      threshold: from + random() * (to - from),
      tint: tints[Math.floor(random() * tints.length)] ?? tints[0]!,
    });
  }
  return spots;
}

function petalsPath(cx: number, cy: number, r: number): string {
  'worklet';
  if (r <= 0.05) return 'M0 0';
  let d = '';
  for (let index = 0; index < 5; index += 1) {
    const a = (index / 5) * Math.PI * 2;
    const px = cx + Math.cos(a) * r * 1.1;
    const py = cy + Math.sin(a) * r * 1.1;
    d += `M${px + r} ${py} a${r} ${r} 0 1 0 ${-2 * r} 0 a${r} ${r} 0 1 0 ${2 * r} 0 `;
  }
  return d;
}

const FadingSpot = memo(function FadingSpot({ spot, progress }: { spot: Spot; progress: SharedValue<number> }) {
  const props = useAnimatedProps(() => {
    const fade = interpolate(progress.value, [spot.threshold, spot.threshold + 0.08], [1, 0], Extrapolation.CLAMP);
    return { r: spot.r * (0.4 + 0.6 * fade), opacity: 0.92 * fade };
  });
  return <AnimatedCircle animatedProps={props} cx={spot.x} cy={spot.y} fill={spot.tint} />;
});

const GrowingSpot = memo(function GrowingSpot({ spot, progress }: { spot: Spot; progress: SharedValue<number> }) {
  const props = useAnimatedProps(() => ({
    r: spot.r * interpolate(progress.value, [spot.threshold, spot.threshold + 0.1], [0, 1], Extrapolation.CLAMP),
  }));
  return <AnimatedCircle animatedProps={props} cx={spot.x} cy={spot.y} fill={spot.tint} />;
});

const Rose = memo(function Rose({ spot, progress }: { spot: Spot; progress: SharedValue<number> }) {
  const outer = useAnimatedProps(() => ({
    r: spot.r * interpolate(progress.value, [spot.threshold, spot.threshold + 0.08], [0, 1], Extrapolation.CLAMP),
  }));
  const inner = useAnimatedProps(() => ({
    r: spot.r * 0.58 * interpolate(progress.value, [spot.threshold + 0.02, spot.threshold + 0.1], [0, 1], Extrapolation.CLAMP),
  }));
  const core = useAnimatedProps(() => ({
    r: spot.r * 0.24 * interpolate(progress.value, [spot.threshold + 0.04, spot.threshold + 0.12], [0, 1], Extrapolation.CLAMP),
  }));
  return (
    <G>
      <AnimatedCircle animatedProps={outer} cx={spot.x} cy={spot.y} fill="#F4A9BD" />
      <AnimatedCircle animatedProps={inner} cx={spot.x + 0.6} cy={spot.y - 0.6} fill="#E98AA5" />
      <AnimatedCircle animatedProps={core} cx={spot.x + 1} cy={spot.y - 1} fill="#D56C8B" />
    </G>
  );
});

const SmallFlower = memo(function SmallFlower({ spot, progress }: { spot: Spot; progress: SharedValue<number> }) {
  const petals = useAnimatedProps(() => ({
    d: petalsPath(spot.x, spot.y, spot.r * interpolate(progress.value, [spot.threshold, spot.threshold + 0.08], [0, 1], Extrapolation.CLAMP)),
  }));
  return <AnimatedPath animatedProps={petals} fill="#FFFFFF" />;
});

const VEINS =
  'M200 330 C190 360 214 380 202 420 C194 450 206 470 200 500 M160 330 C172 360 160 390 178 420 M240 330 C228 360 246 392 224 424 M150 380 C170 392 176 410 172 440 M252 384 C236 398 230 420 236 446';
const CRACKS =
  'M200 342 L190 372 L208 398 L194 430 L210 462 L198 500 M148 340 L168 368 L156 396 M252 340 L236 366 L250 392 L232 420 M140 400 L170 412 M262 408 L236 420 M176 470 L196 462';

/**
 * variant "polish": a blackened heart whose spots fade into a healthy glow (istig'for).
 * variant "bloom": a cracked stone heart overtaken by moss and roses (tasbeh).
 */
export function HeartScene({ progress, pulseKey, variant = 'polish' }: SceneProps) {
  const smooth = useSmoothProgress(progress);
  const pulse = usePulse(pulseKey, 700);
  const clock = useSceneClock();
  const polygon = useMemo(() => heartPoints(), []);
  const heartD = useMemo(() => `M${polygon.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} Z`, [polygon]);
  const bloom = variant === 'bloom';

  const blackSpots = useMemo(() => scatter(18, 3, polygon, 0.03, 0.9, 7, 17, ['#0A0808', '#140E0D', '#1C1210']), [polygon]);
  const moss = useMemo(() => scatter(34, 9, polygon, 0.03, 0.72, 10, 22, ['#4F7D2E', '#5E8F35', '#3F6B26', '#6FA040']), [polygon]);
  const roses = useMemo(() => scatter(15, 17, polygon, 0.42, 0.95, 7, 11, ['#F4A9BD']), [polygon]);
  const whites = useMemo(() => scatter(18, 29, polygon, 0.3, 0.98, 2.6, 3.6, ['#FFFFFF']), [polygon]);

  const living = useAnimatedProps(() => ({
    opacity: interpolate(smooth.value, [0.08, 0.95], [0, 1], Extrapolation.CLAMP),
  }));
  const halo = useAnimatedProps(() => {
    const base = interpolate(smooth.value, [0.5, 1], [0, 0.7], Extrapolation.CLAMP);
    const breathe = 1 + Math.sin(clock.value * 1.6) * 0.04;
    return { opacity: base, r: 190 * breathe };
  });
  const beat = useAnimatedProps(() => ({
    r: 150 + pulse.value * 70,
    opacity: pulse.value < 1 ? (1 - pulse.value) * (0.15 + smooth.value * 0.35) : 0,
  }));
  const veins = useAnimatedProps(() => ({
    opacity: interpolate(smooth.value, [0.3, 0.9], [0, 0.55], Extrapolation.CLAMP),
  }));
  const cracks = useAnimatedProps(() => ({
    opacity: interpolate(smooth.value, [0, 0.7], [0.9, 0], Extrapolation.CLAMP),
  }));
  const dust = useAnimatedProps(() => ({
    opacity: interpolate(smooth.value, [0, 0.5], [0.6, 0], Extrapolation.CLAMP),
  }));
  const vines = useAnimatedProps(() => ({
    opacity: interpolate(smooth.value, [0.25, 0.8], [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="heartBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={bloom ? '#151915' : '#1D1915'} />
          <Stop offset="0.65" stopColor={bloom ? '#252B25' : '#3A3029'} />
          <Stop offset="1" stopColor="#0E0C0A" />
        </LinearGradient>
        <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={bloom ? '#E8F6C8' : '#FFC9B0'} stopOpacity="0.55" />
          <Stop offset="1" stopColor={bloom ? '#E8F6C8' : '#FFC9B0'} stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="deadHeart" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={bloom ? '#8D8A86' : '#2B2524'} />
          <Stop offset="1" stopColor={bloom ? '#4F4C49' : '#0F0D0C'} />
        </LinearGradient>
        <LinearGradient id="liveHeart" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={bloom ? '#7DAA4A' : '#F07A63'} />
          <Stop offset="0.6" stopColor={bloom ? '#4E7F2D' : '#C9392C'} />
          <Stop offset="1" stopColor={bloom ? '#2F5A1E' : '#7E1C17'} />
        </LinearGradient>
        <LinearGradient id="brass" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#7A5A22" />
          <Stop offset="0.5" stopColor="#E3C57A" />
          <Stop offset="1" stopColor="#7A5A22" />
        </LinearGradient>
        <ClipPath id="heartClip">
          <Path d={heartD} />
        </ClipPath>
      </Defs>

      <Rect x={0} y={0} width={400} height={800} fill="url(#heartBg)" />
      <Rect x={0} y={640} width={400} height={160} fill={bloom ? '#1A1C1A' : '#2A1D14'} />
      <Rect x={0} y={640} width={400} height={2} fill={bloom ? '#3A3D3A' : '#5A3F2A'} />
      <AnimatedCircle animatedProps={halo} cx={CX} cy={CY} fill="url(#halo)" />
      <AnimatedCircle animatedProps={beat} cx={CX} cy={CY} fill="none" stroke={bloom ? '#CDEB9F' : '#FF9C86'} strokeWidth={3} />

      {bloom ? (
        <Path d="M60 600 L340 600 L370 640 L30 640 Z" fill="#3A3C3A" />
      ) : (
        <G>
          <Rect x={194} y={520} width={12} height={92} fill="url(#brass)" />
          <Ellipse cx={200} cy={520} rx={22} ry={6} fill="url(#brass)" />
          <Ellipse cx={200} cy={628} rx={56} ry={11} fill="url(#brass)" />
          <Ellipse cx={200} cy={622} rx={44} ry={7} fill="#C7A55B" opacity={0.6} />
          <AnimatedG animatedProps={dust}>
            <Ellipse cx={200} cy={634} rx={80} ry={9} fill="#9A948E" opacity={0.35} />
          </AnimatedG>
        </G>
      )}

      <Path d={heartD} fill="url(#deadHeart)" />
      <G clipPath="url(#heartClip)">
        <AnimatedPath animatedProps={living} d={heartD} fill="url(#liveHeart)" />
        {bloom ? (
          <>
            <AnimatedPath animatedProps={cracks} d={CRACKS} stroke="#2E2C2A" strokeWidth={2.2} fill="none" />
            {moss.map((spot) => (
              <GrowingSpot key={`m${spot.key}`} spot={spot} progress={smooth} />
            ))}
            {roses.map((spot) => (
              <Rose key={`r${spot.key}`} spot={spot} progress={smooth} />
            ))}
            {whites.map((spot) => (
              <SmallFlower key={`w${spot.key}`} spot={spot} progress={smooth} />
            ))}
          </>
        ) : (
          <>
            <AnimatedPath animatedProps={veins} d={VEINS} stroke="#7A1C16" strokeWidth={2.4} fill="none" strokeLinecap="round" />
            {blackSpots.map((spot) => (
              <FadingSpot key={`s${spot.key}`} spot={spot} progress={smooth} />
            ))}
            <Ellipse cx={160} cy={350} rx={26} ry={14} fill="#FFFFFF" opacity={0.12} />
          </>
        )}
      </G>
      {bloom ? (
        <AnimatedPath
          animatedProps={vines}
          d="M96 360 C80 330 90 310 104 300 M300 350 C320 320 312 300 296 292 M120 470 C96 486 88 500 92 520 M282 470 C306 488 312 504 306 522 M200 314 C196 296 204 282 214 276"
          stroke="#5E8F35"
          strokeWidth={2.4}
          fill="none"
          strokeLinecap="round"
        />
      ) : null}
    </Svg>
  );
}
