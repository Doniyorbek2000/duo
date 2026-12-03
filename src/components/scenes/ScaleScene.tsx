import { memo, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { SceneProps } from './types';
import { useSceneClock, useSmoothProgress } from './useSceneClock';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const PIVOT_X = 200;
const PIVOT_Y = 330;
const ARM = 140;
const HANG = 82;

interface Geometry {
  lx: number;
  ly: number;
  rx: number;
  ry: number;
}

/** Beam tilt: sins outweigh at first, dhikr wins in the end. */
function beam(progress: number, wobble: number): Geometry {
  'worklet';
  const angle = -0.27 + progress * 0.5 + wobble;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { lx: PIVOT_X - ARM * c, ly: PIVOT_Y - ARM * s, rx: PIVOT_X + ARM * c, ry: PIVOT_Y + ARM * s };
}

function panPath(x: number, y: number): string {
  'worklet';
  return `M${x - 62} ${y} Q${x} ${y + 40} ${x + 62} ${y} Z`;
}

function chainsPath(ex: number, ey: number, x: number, y: number): string {
  'worklet';
  return `M${ex} ${ey} L${x - 56} ${y} M${ex} ${ey} L${x + 56} ${y} M${ex} ${ey} L${x} ${y - 4}`;
}

interface Bead {
  key: number;
  dx: number;
  dy: number;
  threshold: number;
}

function buildBeads(): Bead[] {
  const rows = [11, 10, 8, 6, 4, 2];
  const beads: Bead[] = [];
  rows.forEach((count, row) => {
    for (let index = 0; index < count; index += 1) {
      beads.push({ key: beads.length, dx: (index - (count - 1) / 2) * 9.6, dy: 4 - row * 8, threshold: 0 });
    }
  });
  return beads.map((bead, index) => ({ ...bead, threshold: (index / beads.length) * 0.96 }));
}

const SCROLLS = [
  { dx: -34, dy: -6, w: 30, h: 12 },
  { dx: -2, dy: -8, w: 34, h: 13 },
  { dx: 30, dy: -6, w: 28, h: 12 },
  { dx: -20, dy: -20, w: 32, h: 12 },
  { dx: 14, dy: -21, w: 30, h: 12 },
  { dx: -4, dy: -33, w: 30, h: 12 },
];

const GoldBead = memo(function GoldBead({ bead, progress, clock }: { bead: Bead; progress: SharedValue<number>; clock: SharedValue<number> }) {
  const props = useAnimatedProps(() => {
    const wobble = Math.sin(clock.value * 1.2) * 0.008;
    const g = beam(progress.value, wobble);
    const fall = interpolate(progress.value, [bead.threshold, bead.threshold + 0.05], [0, 1], Extrapolation.CLAMP);
    const targetY = g.ry + HANG + bead.dy;
    return {
      cx: g.rx + bead.dx,
      cy: targetY - (1 - fall) * 160,
      opacity: fall > 0 ? 1 : 0,
    };
  });
  return <AnimatedCircle animatedProps={props} r={4.8} fill="url(#goldBead)" />;
});

const Scroll = memo(function Scroll({ item, progress, clock }: { item: (typeof SCROLLS)[number]; progress: SharedValue<number>; clock: SharedValue<number> }) {
  const props = useAnimatedProps(() => {
    const g = beam(progress.value, Math.sin(clock.value * 1.2) * 0.008);
    const x = g.lx + item.dx - item.w / 2;
    const y = g.ly + HANG + item.dy - item.h / 2;
    const r = item.h / 2;
    return {
      d: `M${x + r} ${y} L${x + item.w - r} ${y} A${r} ${r} 0 0 1 ${x + item.w - r} ${y + item.h} L${x + r} ${y + item.h} A${r} ${r} 0 0 1 ${x + r} ${y} Z`,
    };
  });
  return <AnimatedPath animatedProps={props} fill="#2B2420" stroke="#4A3D33" strokeWidth={1} />;
});

/** A brass balance (mizan): golden dhikr beads outweigh the dark scrolls of sins. */
export function ScaleScene({ progress }: SceneProps) {
  const smooth = useSmoothProgress(progress);
  const clock = useSceneClock();
  const beads = useMemo(() => buildBeads(), []);

  const beamProps = useAnimatedProps(() => {
    const g = beam(smooth.value, Math.sin(clock.value * 1.2) * 0.008);
    return { d: `M${g.lx} ${g.ly} L${g.rx} ${g.ry}` };
  });
  const leftPan = useAnimatedProps(() => {
    const g = beam(smooth.value, Math.sin(clock.value * 1.2) * 0.008);
    return { d: panPath(g.lx, g.ly + HANG) };
  });
  const rightPan = useAnimatedProps(() => {
    const g = beam(smooth.value, Math.sin(clock.value * 1.2) * 0.008);
    return { d: panPath(g.rx, g.ry + HANG) };
  });
  const chains = useAnimatedProps(() => {
    const g = beam(smooth.value, Math.sin(clock.value * 1.2) * 0.008);
    return { d: `${chainsPath(g.lx, g.ly, g.lx, g.ly + HANG)} ${chainsPath(g.rx, g.ry, g.rx, g.ry + HANG)}` };
  });
  const glow = useAnimatedProps(() => {
    const g = beam(smooth.value, 0);
    return {
      cx: g.rx,
      cy: g.ry + HANG,
      opacity: interpolate(smooth.value, [0.7, 1], [0, 0.9], Extrapolation.CLAMP),
    };
  });
  const roomLight = useAnimatedProps(() => ({
    opacity: interpolate(smooth.value, [0, 1], [0.25, 0.75], Extrapolation.CLAMP),
  }));

  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="scaleBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#120C08" />
          <Stop offset="0.55" stopColor="#3A2618" />
          <Stop offset="1" stopColor="#140D08" />
        </LinearGradient>
        <RadialGradient id="roomLight" cx="50%" cy="45%" r="55%">
          <Stop offset="0" stopColor="#E7B66A" stopOpacity="0.4" />
          <Stop offset="1" stopColor="#E7B66A" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="brassV" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#8A6526" />
          <Stop offset="0.5" stopColor="#F1D58E" />
          <Stop offset="1" stopColor="#8A6526" />
        </LinearGradient>
        <LinearGradient id="panFill" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#E9C978" />
          <Stop offset="1" stopColor="#8E6A2A" />
        </LinearGradient>
        <RadialGradient id="goldBead" cx="35%" cy="30%" r="70%">
          <Stop offset="0" stopColor="#FFF2C4" />
          <Stop offset="0.5" stopColor="#E2B24C" />
          <Stop offset="1" stopColor="#8E6420" />
        </RadialGradient>
        <RadialGradient id="panGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFE6A0" stopOpacity="0.8" />
          <Stop offset="1" stopColor="#FFE6A0" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="cabinet" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#4A2F1C" />
          <Stop offset="1" stopColor="#1E130B" />
        </LinearGradient>
      </Defs>

      <Rect x={0} y={0} width={400} height={800} fill="url(#scaleBg)" />
      <AnimatedCircle animatedProps={roomLight} cx={200} cy={400} r={300} fill="url(#roomLight)" />
      <Rect x={0} y={660} width={400} height={140} fill="url(#cabinet)" />
      <Rect x={0} y={660} width={400} height={3} fill="#6E4A2E" />
      <Rect x={30} y={690} width={340} height={70} rx={4} fill="none" stroke="#5A3A24" strokeWidth={2} />
      <Circle cx={200} cy={726} r={6} fill="url(#brassV)" />

      <Ellipse cx={200} cy={652} rx={70} ry={14} fill="url(#brassV)" />
      <Ellipse cx={200} cy={645} rx={52} ry={9} fill="#C9A659" />
      <Path d="M192 640 L194 360 L206 360 L208 640 Z" fill="url(#brassV)" />
      <Path d="M200 300 L194 328 L206 328 Z" fill="url(#brassV)" />
      <Circle cx={PIVOT_X} cy={PIVOT_Y} r={7} fill="url(#brassV)" />

      <AnimatedCircle animatedProps={glow} r={95} fill="url(#panGlow)" />
      <AnimatedPath animatedProps={chains} stroke="#C9A659" strokeWidth={1.2} fill="none" />
      <AnimatedPath animatedProps={beamProps} stroke="url(#brassV)" strokeWidth={7} strokeLinecap="round" />

      {SCROLLS.map((item) => (
        <Scroll key={`${item.dx}:${item.dy}`} item={item} progress={smooth} clock={clock} />
      ))}
      {beads.map((bead) => (
        <GoldBead key={bead.key} bead={bead} progress={smooth} clock={clock} />
      ))}
      <AnimatedPath animatedProps={leftPan} fill="url(#panFill)" stroke="#F1D58E" strokeWidth={1.4} />
      <AnimatedPath animatedProps={rightPan} fill="url(#panFill)" stroke="#F1D58E" strokeWidth={1.4} />
    </Svg>
  );
}
