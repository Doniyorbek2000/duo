import { memo, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { seeded, type SceneProps } from './types';
import { useSceneClock, useSmoothProgress } from './useSceneClock';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

const TABLE_Y = 655;
const CLUSTERS = [
  { x: 122, y: 330, rx: 66, ry: 40 },
  { x: 205, y: 270, rx: 84, ry: 50 },
  { x: 292, y: 392, rx: 60, ry: 36 },
  { x: 262, y: 300, rx: 52, ry: 34 },
  { x: 160, y: 300, rx: 50, ry: 30 },
];
const DEAD_COLORS = ['#8B4A22', '#A4572A', '#6E3B1D', '#B86B35', '#7A4320'];
const GREEN_COLORS = ['#4E8B3A', '#5FA044', '#6DB34F', '#3F7A30', '#7CC25A'];

interface Leaf {
  key: number;
  x: number;
  y: number;
  len: number;
  angle: number;
  color: string;
  threshold: number;
  phase: number;
}

function sampleInClusters(random: () => number): { x: number; y: number } {
  const cluster = CLUSTERS[Math.floor(random() * CLUSTERS.length)] ?? CLUSTERS[0]!;
  const theta = random() * Math.PI * 2;
  const radius = Math.sqrt(random());
  return { x: cluster.x + Math.cos(theta) * cluster.rx * radius, y: cluster.y + Math.sin(theta) * cluster.ry * radius };
}

function buildLeaves(count: number, seed: number, colors: string[], from: number, to: number): Leaf[] {
  const random = seeded(seed);
  return Array.from({ length: count }, (_, key) => {
    const point = sampleInClusters(random);
    return {
      key,
      ...point,
      len: 11 + random() * 8,
      angle: random() * Math.PI * 2,
      color: colors[Math.floor(random() * colors.length)] ?? colors[0]!,
      threshold: from + random() * (to - from),
      phase: random() * Math.PI * 2,
    };
  });
}

function leafPath(x: number, y: number, len: number, angle: number): string {
  'worklet';
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const tipX = x + dx * len;
  const tipY = y + dy * len;
  const midX = x + dx * len * 0.5;
  const midY = y + dy * len * 0.5;
  const w = len * 0.38;
  return `M${x} ${y} Q${midX - dy * w} ${midY + dx * w} ${tipX} ${tipY} Q${midX + dy * w} ${midY - dx * w} ${x} ${y} Z`;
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

const DeadLeaf = memo(function DeadLeaf({ leaf, progress, clock }: { leaf: Leaf; progress: SharedValue<number>; clock: SharedValue<number> }) {
  const props = useAnimatedProps(() => {
    const t = interpolate(progress.value, [leaf.threshold, leaf.threshold + 0.12], [0, 1], Extrapolation.CLAMP);
    const sway = t === 0 ? Math.sin(clock.value * 1.4 + leaf.phase) * 0.12 : 0;
    const x = leaf.x + Math.sin(t * 5 + leaf.phase) * 22 * t;
    const y = leaf.y + t * t * (TABLE_Y - 6 - leaf.y);
    return {
      d: leafPath(x, y, leaf.len, leaf.angle + sway + t * 3),
      opacity: t >= 1 ? 0 : 1,
    };
  });
  return <AnimatedPath animatedProps={props} fill={leaf.color} />;
});

const GreenLeaf = memo(function GreenLeaf({ leaf, progress, clock }: { leaf: Leaf; progress: SharedValue<number>; clock: SharedValue<number> }) {
  const props = useAnimatedProps(() => {
    const grow = interpolate(progress.value, [leaf.threshold, leaf.threshold + 0.09], [0, 1], Extrapolation.CLAMP);
    const sway = Math.sin(clock.value * 1.1 + leaf.phase) * 0.08;
    return { d: grow <= 0.01 ? 'M0 0' : leafPath(leaf.x, leaf.y, leaf.len * grow, leaf.angle + sway) };
  });
  return <AnimatedPath animatedProps={props} fill={leaf.color} />;
});

const Blossom = memo(function Blossom({ leaf, progress }: { leaf: Leaf; progress: SharedValue<number> }) {
  const petals = useAnimatedProps(() => {
    const grow = interpolate(progress.value, [leaf.threshold, leaf.threshold + 0.07], [0, 1], Extrapolation.CLAMP);
    return { d: petalsPath(leaf.x, leaf.y, 3.4 * grow) };
  });
  const center = useAnimatedProps(() => ({
    r: 2.2 * interpolate(progress.value, [leaf.threshold, leaf.threshold + 0.07], [0, 1], Extrapolation.CLAMP),
  }));
  return (
    <G>
      <AnimatedPath animatedProps={petals} fill={leaf.phase > Math.PI ? '#FFFFFF' : '#FBD3E3'} />
      <AnimatedCircle animatedProps={center} cx={leaf.x} cy={leaf.y} fill="#F5C542" />
    </G>
  );
});

const TRUNK = 'M200 572 C188 524 230 496 214 456 C202 422 170 410 184 372 C194 344 216 336 206 300';
const BRANCHES = [
  { d: 'M184 372 C160 356 140 346 118 332', w: 8 },
  { d: 'M214 456 C240 440 262 420 292 396', w: 9 },
  { d: 'M206 300 C222 286 240 278 262 296', w: 6 },
  { d: 'M206 300 C196 284 176 280 158 296', w: 6 },
  { d: 'M206 300 C210 282 206 266 204 250', w: 5 },
  { d: 'M118 332 C104 322 96 318 86 320', w: 4 },
  { d: 'M292 396 C306 388 318 386 330 392', w: 4 },
];

/** A potted tree: dead leaves fall, new leaves sprout, then it blossoms. */
export function TreeScene({ progress }: SceneProps) {
  const smooth = useSmoothProgress(progress);
  const clock = useSceneClock();
  const dead = useMemo(() => buildLeaves(34, 11, DEAD_COLORS, 0.02, 0.55), []);
  const green = useMemo(() => buildLeaves(62, 23, GREEN_COLORS, 0.22, 0.82), []);
  const blossoms = useMemo(() => buildLeaves(22, 37, ['#FFFFFF'], 0.72, 0.97), []);
  const pile = useMemo(() => {
    const random = seeded(5);
    return Array.from({ length: 26 }, (_, key) => ({
      key,
      x: 60 + random() * 280,
      y: TABLE_Y + 4 + random() * 14,
      len: 9 + random() * 6,
      angle: random() * Math.PI * 2,
      color: DEAD_COLORS[key % DEAD_COLORS.length] ?? '#8B4A22',
      threshold: random() * 0.6,
    }));
  }, []);

  const glow = useAnimatedProps(() => ({
    opacity: interpolate(smooth.value, [0.6, 1], [0, 0.85], Extrapolation.CLAMP),
  }));
  const groundGlow = useAnimatedProps(() => ({
    opacity: interpolate(smooth.value, [0.4, 1], [0, 0.5], Extrapolation.CLAMP),
  }));

  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="treeBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#24201B" />
          <Stop offset="0.6" stopColor="#3A322A" />
          <Stop offset="1" stopColor="#14110E" />
        </LinearGradient>
        <RadialGradient id="treeGlow" cx="50%" cy="40%" r="55%">
          <Stop offset="0" stopColor="#FFF1C9" stopOpacity="0.45" />
          <Stop offset="1" stopColor="#FFF1C9" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="table" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#4A3423" />
          <Stop offset="1" stopColor="#1C130D" />
        </LinearGradient>
        <LinearGradient id="pot" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#2A2522" />
          <Stop offset="0.45" stopColor="#4D4540" />
          <Stop offset="1" stopColor="#221E1B" />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={400} height={800} fill="url(#treeBg)" />
      <AnimatedCircle animatedProps={glow} cx={200} cy={330} r={230} fill="url(#treeGlow)" />
      <Rect x={0} y={TABLE_Y} width={400} height={800 - TABLE_Y} fill="url(#table)" />
      <Rect x={0} y={TABLE_Y} width={400} height={3} fill="#6B4C33" opacity={0.7} />
      <AnimatedEllipse animatedProps={groundGlow} cx={200} cy={TABLE_Y + 6} rx={170} ry={16} fill="#FFE7B0" />

      <Ellipse cx={200} cy={TABLE_Y - 2} rx={98} ry={10} fill="#000000" opacity={0.35} />
      <Path d="M112 572 L288 572 L272 646 Q200 660 128 646 Z" fill="url(#pot)" />
      <Rect x={106} y={562} width={188} height={14} rx={6} fill="#3B3430" />
      <Ellipse cx={200} cy={566} rx={88} ry={6} fill="#2A1C14" />

      <Path d={TRUNK} stroke="#2F2119" strokeWidth={22} strokeLinecap="round" fill="none" />
      <Path d={TRUNK} stroke="#4A3426" strokeWidth={12} strokeLinecap="round" fill="none" opacity={0.7} />
      {BRANCHES.map((branch) => (
        <Path key={branch.d} d={branch.d} stroke="#33241B" strokeWidth={branch.w} strokeLinecap="round" fill="none" />
      ))}

      <LeafPile pile={pile} progress={smooth} />

      {green.map((leaf) => (
        <GreenLeaf key={`g${leaf.key}`} leaf={leaf} progress={smooth} clock={clock} />
      ))}
      {dead.map((leaf) => (
        <DeadLeaf key={`d${leaf.key}`} leaf={leaf} progress={smooth} clock={clock} />
      ))}
      {blossoms.map((leaf) => (
        <Blossom key={`b${leaf.key}`} leaf={leaf} progress={smooth} />
      ))}
    </Svg>
  );
}

const AnimatedG = Animated.createAnimatedComponent(G);

interface PileLeaf {
  key: number;
  x: number;
  y: number;
  len: number;
  angle: number;
  color: string;
}

/** Fallen leaves collecting on the table as sins "fall away". */
const LeafPile = memo(function LeafPile({ pile, progress }: { pile: PileLeaf[]; progress: SharedValue<number> }) {
  const props = useAnimatedProps(() => ({
    opacity: interpolate(progress.value, [0.05, 0.6], [0.15, 1], Extrapolation.CLAMP),
  }));
  return (
    <AnimatedG animatedProps={props}>
      {pile.map((leaf) => (
        <Path key={leaf.key} d={leafPath(leaf.x, leaf.y, leaf.len, leaf.angle)} fill={leaf.color} />
      ))}
    </AnimatedG>
  );
});
