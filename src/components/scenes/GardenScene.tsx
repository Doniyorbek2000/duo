import { memo, useEffect, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import type { SceneProps } from './types';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedG = Animated.createAnimatedComponent(G);

const HORIZON = 470;
const TWO_PI = Math.PI * 2;

function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

interface Flame {
  key: number;
  x: number;
  y: number;
  w: number;
  h: number;
  threshold: number;
  speed: number;
  phase: number;
}

interface Ember {
  key: number;
  x: number;
  speed: number;
  offset: number;
  r: number;
}

interface Flower {
  key: number;
  x: number;
  y: number;
  r: number;
  color: string;
}

function buildFlames(count: number): Flame[] {
  const random = seeded(42);
  const flames: Flame[] = [];
  for (let index = 0; index < count; index += 1) {
    const y = HORIZON + 25 + random() * 300;
    const depth = (y - HORIZON) / 330;
    const scale = 0.45 + depth * 1.05;
    flames.push({
      key: index,
      x: 8 + random() * 384,
      y,
      w: 26 * scale,
      h: 54 * scale * (0.8 + random() * 0.45),
      // Far flames die first, near ones linger — feels like the fire retreats toward you.
      threshold: 0.05 + depth * 0.4 + random() * 0.18,
      speed: 0.7 + random() * 0.9,
      phase: random() * TWO_PI,
    });
  }
  return flames.sort((a, b) => a.y - b.y);
}

function buildEmbers(count: number): Ember[] {
  const random = seeded(7);
  return Array.from({ length: count }, (_, key) => ({
    key,
    x: random() * 400,
    speed: 18 + random() * 30,
    offset: random() * 320,
    r: 1 + random() * 1.8,
  }));
}

const FLOWER_COLORS = ['#FFFFFF', '#FFD6E7', '#FFE58A', '#C8B6FF', '#FFB4A2', '#FDF2B3'];

function buildFlowers(count: number): Flower[] {
  const random = seeded(99);
  return Array.from({ length: count }, (_, key) => {
    const y = HORIZON + 40 + random() * 290;
    const depth = (y - HORIZON) / 330;
    return {
      key,
      x: random() * 400,
      y,
      r: 1.2 + depth * 2.6,
      color: FLOWER_COLORS[Math.floor(random() * FLOWER_COLORS.length)] ?? '#FFFFFF',
    };
  });
}

function flamePath(x: number, base: number, w: number, h: number): string {
  'worklet';
  const half = w / 2;
  return `M${x - half} ${base} C${x - half} ${base - h * 0.45} ${x - w * 0.18} ${base - h * 0.62} ${x} ${base - h} C${x + w * 0.18} ${base - h * 0.62} ${x + half} ${base - h * 0.45} ${x + half} ${base} Z`;
}

const FlameShape = memo(function FlameShape({
  flame,
  progress,
  clock,
}: {
  flame: Flame;
  progress: SharedValue<number>;
  clock: SharedValue<number>;
}) {
  const outer = useAnimatedProps(() => {
    const life = 1 - interpolate(progress.value, [flame.threshold, flame.threshold + 0.08], [0, 1], Extrapolation.CLAMP);
    const flicker = 1 + 0.11 * Math.sin(clock.value * TWO_PI * flame.speed + flame.phase);
    return {
      d: flamePath(flame.x, flame.y, flame.w * (0.55 + 0.45 * life), flame.h * life * flicker),
      opacity: life > 0.02 ? 1 : 0,
    };
  });
  const inner = useAnimatedProps(() => {
    const life = 1 - interpolate(progress.value, [flame.threshold, flame.threshold + 0.08], [0, 1], Extrapolation.CLAMP);
    const flicker = 1 + 0.16 * Math.sin(clock.value * TWO_PI * flame.speed * 1.3 + flame.phase + 1);
    return {
      d: flamePath(flame.x, flame.y, flame.w * 0.5 * life, flame.h * 0.58 * life * flicker),
      opacity: life > 0.02 ? 1 : 0,
    };
  });
  return (
    <G>
      <Ellipse cx={flame.x} cy={flame.y} rx={flame.w * 0.7} ry={flame.w * 0.16} fill="#FF7A1A" opacity={0.25} />
      <AnimatedPath animatedProps={outer} fill="url(#flameOuter)" />
      <AnimatedPath animatedProps={inner} fill="url(#flameInner)" />
    </G>
  );
});

const EmberDot = memo(function EmberDot({ ember, progress, clock }: { ember: Ember; progress: SharedValue<number>; clock: SharedValue<number> }) {
  const props = useAnimatedProps(() => {
    const travel = (clock.value * ember.speed + ember.offset) % 320;
    const fade = interpolate(progress.value, [0, 0.45], [1, 0], Extrapolation.CLAMP);
    return {
      cy: 760 - travel,
      cx: ember.x + Math.sin(clock.value + ember.offset) * 8,
      opacity: fade * (1 - travel / 320),
    };
  });
  return <AnimatedCircle animatedProps={props} r={ember.r} fill="#FFB347" />;
});

function useRangeOpacity(progress: SharedValue<number>, input: number[], output: number[]) {
  return useAnimatedProps(() => ({
    opacity: interpolate(progress.value, input, output, Extrapolation.CLAMP),
  }));
}

function Tree({
  progress,
  x,
  base,
  start,
  canopy,
  trunk,
  accents,
  accentColor,
}: {
  progress: SharedValue<number>;
  x: number;
  base: number;
  start: number;
  canopy: { dx: number; dy: number; r: number; color: string }[];
  trunk: number;
  accents: { dx: number; dy: number }[];
  accentColor: string;
}) {
  const trunkProps = useAnimatedProps(() => {
    const grow = interpolate(progress.value, [start, start + 0.14], [0, 1], Extrapolation.CLAMP);
    return { height: trunk * grow, y: base - trunk * grow };
  });
  const accentProps = useAnimatedProps(() => ({
    opacity: interpolate(progress.value, [start + 0.12, start + 0.2], [0, 1], Extrapolation.CLAMP),
  }));
  return (
    <G>
      <Ellipse cx={x} cy={base + 2} rx={36} ry={7} fill="#2E6B2A" opacity={0.35} />
      <AnimatedRect animatedProps={trunkProps} x={x - 6} width={12} rx={4} fill="#7A5232" />
      {canopy.map((blob, index) => (
        <CanopyBlob key={index} progress={progress} start={start} cx={x + blob.dx} cy={base - trunk + blob.dy} r={blob.r} color={blob.color} />
      ))}
      <AnimatedG animatedProps={accentProps}>
        {accents.map((accent, index) => (
          <Circle key={index} cx={x + accent.dx} cy={base - trunk + accent.dy} r={3.6} fill={accentColor} />
        ))}
      </AnimatedG>
    </G>
  );
}

function CanopyBlob({ progress, start, cx, cy, r, color }: { progress: SharedValue<number>; start: number; cx: number; cy: number; r: number; color: string }) {
  const props = useAnimatedProps(() => ({
    r: r * interpolate(progress.value, [start + 0.05, start + 0.17], [0, 1], Extrapolation.CLAMP),
  }));
  return <AnimatedCircle animatedProps={props} cx={cx} cy={cy} fill={color} />;
}

const CRACKS =
  'M0 520 L60 540 L110 515 L170 545 L240 522 L300 548 L360 526 L400 540 M40 600 L95 585 L150 615 L215 590 L280 620 L340 595 L400 612 M0 690 L70 670 L140 705 L205 680 L265 712 L330 684 L400 702 M60 540 L50 600 M170 545 L150 615 M300 548 L280 620 M95 585 L70 670 M215 590 L205 680 M340 595 L330 684 M140 705 L120 800 M265 712 L280 800 M20 760 L120 745 L210 770 L300 748 L400 772';

const HILLS_BACK = 'M0 470 C60 430 120 440 170 458 C220 476 260 420 320 430 C360 437 385 452 400 462 L400 480 L0 480 Z';

/** Fire → paradise garden. Every tap drops water that extinguishes the flames. */
export function GardenScene({ progress, pulseKey: dropKey, tapX: dropX }: SceneProps) {
  const animatedProgress = useSharedValue(progress);
  const clock = useSharedValue(0);
  const drop = useSharedValue(1);

  const flames = useMemo(() => buildFlames(26), []);
  const embers = useMemo(() => buildEmbers(10), []);
  const flowers = useMemo(() => buildFlowers(70), []);

  useEffect(() => {
    clock.value = withRepeat(withTiming(600, { duration: 600_000, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(clock);
  }, [clock]);

  useEffect(() => {
    animatedProgress.value = withTiming(progress, { duration: 900, easing: Easing.out(Easing.cubic) });
  }, [animatedProgress, progress]);

  useEffect(() => {
    if (dropKey === 0) return;
    drop.value = 0;
    drop.value = withTiming(1, { duration: 720, easing: Easing.in(Easing.quad) });
  }, [drop, dropKey]);

  const ashSky = useRangeOpacity(animatedProgress, [0.08, 0.3, 0.5, 0.72], [0, 1, 1, 0]);
  const paradiseSky = useRangeOpacity(animatedProgress, [0.42, 0.78], [0, 1]);
  const sun = useRangeOpacity(animatedProgress, [0.68, 1], [0, 1]);
  const clouds = useRangeOpacity(animatedProgress, [0.5, 0.8], [0, 0.95]);
  const ashClouds = useRangeOpacity(animatedProgress, [0.15, 0.35, 0.55, 0.7], [0, 0.8, 0.8, 0]);
  const greenHills = useRangeOpacity(animatedProgress, [0.5, 0.8], [0, 1]);
  const cracks = useRangeOpacity(animatedProgress, [0, 0.45], [0.95, 0.15]);
  const flowersProps = useRangeOpacity(animatedProgress, [0.62, 0.86], [0, 1]);
  const distantTrees = useRangeOpacity(animatedProgress, [0.85, 1], [0, 1]);
  const steam = useRangeOpacity(animatedProgress, [0.2, 0.4, 0.6], [0, 0.5, 0]);

  const grassProps = useAnimatedProps(() => {
    const grow = interpolate(animatedProgress.value, [0.34, 0.8], [0, 1], Extrapolation.CLAMP);
    return { rx: 560 * grow, ry: 330 * grow };
  });
  const pondProps = useAnimatedProps(() => {
    const grow = interpolate(animatedProgress.value, [0.55, 0.72], [0, 1], Extrapolation.CLAMP);
    return { rx: 64 * grow, ry: 16 * grow };
  });
  const pondShine = useAnimatedProps(() => {
    const grow = interpolate(animatedProgress.value, [0.6, 0.75], [0, 1], Extrapolation.CLAMP);
    const ripple = 0.5 + 0.5 * Math.sin(clock.value * 2);
    return { rx: 40 * grow * (0.8 + ripple * 0.2), ry: 8 * grow * (0.8 + ripple * 0.2), opacity: 0.55 * grow };
  });

  const dropProps = useAnimatedProps(() => {
    const t = drop.value;
    const y = 230 + t * t * 370;
    const size = 9;
    return {
      d: `M${dropX} ${y - size * 1.9} C${dropX + size * 0.2} ${y - size} ${dropX + size} ${y - size * 0.2} ${dropX + size} ${y + size * 0.35} A${size} ${size} 0 1 1 ${dropX - size} ${y + size * 0.35} C${dropX - size} ${y - size * 0.2} ${dropX - size * 0.2} ${y - size} ${dropX} ${y - size * 1.9} Z`,
      opacity: t < 0.92 ? 1 : 0,
    };
  });
  const rippleProps = useAnimatedProps(() => {
    const t = interpolate(drop.value, [0.88, 1], [0, 1], Extrapolation.CLAMP);
    return { rx: 6 + t * 46, ry: 2 + t * 12, opacity: t > 0 && t < 1 ? 0.9 * (1 - t) : 0 };
  });

  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="fireSky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#1E0804" />
          <Stop offset="0.35" stopColor="#5E1A0B" />
          <Stop offset="0.6" stopColor="#C2501B" />
          <Stop offset="1" stopColor="#3A140A" />
        </LinearGradient>
        <LinearGradient id="ashSky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#2C2B2B" />
          <Stop offset="0.6" stopColor="#6F6A65" />
          <Stop offset="1" stopColor="#2A2624" />
        </LinearGradient>
        <LinearGradient id="paradiseSky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#6FB7EC" />
          <Stop offset="0.45" stopColor="#BFE2F6" />
          <Stop offset="0.6" stopColor="#FCEBC8" />
          <Stop offset="1" stopColor="#FCEBC8" />
        </LinearGradient>
        <RadialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFF6D6" stopOpacity="1" />
          <Stop offset="1" stopColor="#FFE6A8" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#2A1510" />
          <Stop offset="1" stopColor="#120A08" />
        </LinearGradient>
        <LinearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#8BC86A" />
          <Stop offset="0.5" stopColor="#5DAA48" />
          <Stop offset="1" stopColor="#3F8B35" />
        </LinearGradient>
        <LinearGradient id="flameOuter" x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor="#E2410F" />
          <Stop offset="0.6" stopColor="#FF7B1C" />
          <Stop offset="1" stopColor="#FFB341" />
        </LinearGradient>
        <LinearGradient id="flameInner" x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor="#FFC93C" />
          <Stop offset="1" stopColor="#FFF4C2" />
        </LinearGradient>
        <LinearGradient id="pond" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#7CC6EE" />
          <Stop offset="1" stopColor="#3A8FC4" />
        </LinearGradient>
        <LinearGradient id="drop" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#D8F1FF" />
          <Stop offset="1" stopColor="#4BA6E0" />
        </LinearGradient>
      </Defs>

      {/* Skies */}
      <Rect x={0} y={0} width={400} height={800} fill="url(#fireSky)" />
      <AnimatedRect animatedProps={ashSky} x={0} y={0} width={400} height={800} fill="url(#ashSky)" />
      <AnimatedRect animatedProps={paradiseSky} x={0} y={0} width={400} height={800} fill="url(#paradiseSky)" />
      <AnimatedCircle animatedProps={sun} cx={300} cy={390} r={150} fill="url(#sunGlow)" />

      <AnimatedG animatedProps={ashClouds}>
        <Ellipse cx={90} cy={330} rx={70} ry={20} fill="#8E8984" />
        <Ellipse cx={300} cy={300} rx={80} ry={22} fill="#8E8984" />
      </AnimatedG>
      <AnimatedG animatedProps={clouds}>
        <Ellipse cx={80} cy={370} rx={52} ry={18} fill="#FFFFFF" />
        <Ellipse cx={110} cy={360} rx={34} ry={18} fill="#FFFFFF" />
        <Ellipse cx={300} cy={340} rx={60} ry={20} fill="#FFFFFF" />
        <Ellipse cx={330} cy={328} rx={36} ry={18} fill="#FFFFFF" />
      </AnimatedG>

      {/* Hills */}
      <Path d={HILLS_BACK} fill="#3A160C" />
      <AnimatedPath animatedProps={greenHills} d={HILLS_BACK} fill="#7DB36A" />
      <AnimatedG animatedProps={distantTrees}>
        {[250, 268, 286, 304, 330, 352].map((x, index) => (
          <G key={x}>
            <Rect x={x - 1.2} y={458 - (index % 2) * 2} width={2.4} height={10} fill="#5C4630" />
            <Circle cx={x} cy={454 - (index % 2) * 2} r={7} fill={index % 3 === 0 ? '#4E9A47' : '#5FAE50'} />
          </G>
        ))}
      </AnimatedG>

      {/* Ground */}
      <Rect x={0} y={HORIZON} width={400} height={800 - HORIZON} fill="url(#ground)" />
      <AnimatedPath animatedProps={cracks} d={CRACKS} stroke="#FF5A1F" strokeWidth={1.6} fill="none" />
      <AnimatedEllipse animatedProps={grassProps} cx={200} cy={650} fill="url(#grass)" />
      <AnimatedG animatedProps={flowersProps}>
        {flowers.map((flower) => (
          <Circle key={flower.key} cx={flower.x} cy={flower.y} r={flower.r} fill={flower.color} />
        ))}
      </AnimatedG>

      {/* Pond */}
      <AnimatedEllipse animatedProps={pondProps} cx={200} cy={668} fill="url(#pond)" stroke="#BFE6F7" strokeWidth={3} />
      <AnimatedEllipse animatedProps={pondShine} cx={196} cy={666} fill="none" stroke="#FFFFFF" strokeWidth={1.4} />

      {/* Trees */}
      <Tree
        progress={animatedProgress}
        x={88}
        base={655}
        start={0.74}
        trunk={78}
        canopy={[
          { dx: 0, dy: -24, r: 42, color: '#3F9A45' },
          { dx: -28, dy: -6, r: 28, color: '#4FAE50' },
          { dx: 28, dy: -8, r: 30, color: '#46A24A' },
          { dx: 0, dy: -50, r: 26, color: '#5FBE5A' },
        ]}
        accents={[
          { dx: -18, dy: -20 },
          { dx: 14, dy: -34 },
          { dx: 22, dy: -6 },
          { dx: -6, dy: -48 },
          { dx: -30, dy: 2 },
        ]}
        accentColor="#E5382F"
      />
      <Tree
        progress={animatedProgress}
        x={318}
        base={640}
        start={0.8}
        trunk={70}
        canopy={[
          { dx: 0, dy: -22, r: 40, color: '#F4A6C6' },
          { dx: -26, dy: -4, r: 26, color: '#F7B8D2' },
          { dx: 26, dy: -6, r: 28, color: '#F29BBF' },
          { dx: 0, dy: -48, r: 24, color: '#FAC8DC' },
        ]}
        accents={[
          { dx: -14, dy: -26 },
          { dx: 16, dy: -36 },
          { dx: 20, dy: -2 },
          { dx: -24, dy: -2 },
        ]}
        accentColor="#FFFFFF"
      />

      {/* Fire */}
      <AnimatedG animatedProps={steam}>
        <Ellipse cx={140} cy={560} rx={60} ry={30} fill="#E8E4E0" opacity={0.35} />
        <Ellipse cx={270} cy={610} rx={70} ry={34} fill="#E8E4E0" opacity={0.3} />
      </AnimatedG>
      {flames.map((flame) => (
        <FlameShape key={flame.key} flame={flame} progress={animatedProgress} clock={clock} />
      ))}
      {embers.map((ember) => (
        <EmberDot key={ember.key} ember={ember} progress={animatedProgress} clock={clock} />
      ))}

      {/* Water drop */}
      <AnimatedPath animatedProps={dropProps} fill="url(#drop)" stroke="#FFFFFF" strokeWidth={1} />
      <AnimatedEllipse animatedProps={rippleProps} cx={dropX} cy={604} fill="none" stroke="#CDEBFF" strokeWidth={2} />
    </Svg>
  );
}
