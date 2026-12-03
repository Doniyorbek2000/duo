import { memo, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, Extrapolation, interpolate, useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { seeded, type SceneProps } from './types';
import { useSceneClock, useSmoothProgress } from './useSceneClock';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedG = Animated.createAnimatedComponent(G);

type Point = readonly [number, number];
interface Pose {
  hip: Point;
  kneeL: Point;
  kneeR: Point;
  footL: Point;
  footR: Point;
  neck: Point;
  head: Point;
  elbowL: Point;
  elbowR: Point;
  handL: Point;
  handR: Point;
  tray: Point;
}

const CROUCH: Pose = {
  hip: [204, 632],
  kneeL: [158, 646],
  kneeR: [252, 648],
  footL: [168, 712],
  footR: [240, 712],
  neck: [200, 566],
  head: [190, 552],
  elbowL: [160, 548],
  elbowR: [242, 546],
  handL: [168, 502],
  handR: [234, 502],
  tray: [201, 490],
};

const STAND: Pose = {
  hip: [202, 606],
  kneeL: [186, 660],
  kneeR: [220, 660],
  footL: [176, 712],
  footR: [230, 712],
  neck: [202, 512],
  head: [202, 486],
  elbowL: [168, 480],
  elbowR: [236, 480],
  handL: [172, 440],
  handR: [232, 440],
  tray: [202, 428],
};

function mix(a: Point, b: Point, t: number): [number, number] {
  'worklet';
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function ease(progress: number): number {
  'worklet';
  // Body stays bowed until most of the load is gone, then straightens.
  return Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (progress - 0.15) / 0.8)));
}

function limb(a: [number, number], b: [number, number], c: [number, number]): string {
  'worklet';
  return `M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]}`;
}

interface Orb {
  key: number;
  dx: number;
  dy: number;
  r: number;
  threshold: number;
}

function buildOrbs(): Orb[] {
  const rows = [12, 11, 9, 8, 6, 4, 2];
  const orbs: Omit<Orb, 'threshold'>[] = [];
  rows.forEach((count, row) => {
    for (let index = 0; index < count; index += 1) {
      orbs.push({ key: orbs.length, dx: (index - (count - 1) / 2) * 10.5, dy: -6 - row * 8.6, r: 5.6 });
    }
  });
  const total = orbs.length;
  // Top of the pile leaves first.
  return orbs
    .sort((a, b) => a.dy - b.dy)
    .map((orb, order) => ({ ...orb, threshold: (order / total) * 0.94 }));
}

const SinOrb = memo(function SinOrb({ orb, progress }: { orb: Orb; progress: SharedValue<number> }) {
  const props = useAnimatedProps(() => {
    const pose = ease(progress.value);
    const tray = mix(CROUCH.tray, STAND.tray, pose);
    const leave = interpolate(progress.value, [orb.threshold, orb.threshold + 0.05], [0, 1], Extrapolation.CLAMP);
    return {
      cx: tray[0] + orb.dx + leave * orb.dx * 0.6,
      cy: tray[1] + orb.dy - leave * 90,
      r: orb.r * (1 - leave * 0.6),
      opacity: 1 - leave,
    };
  });
  return <AnimatedCircle animatedProps={props} fill="url(#sinOrb)" />;
});

/** A bowed figure carries a heavy tray of sins; every dhikr lifts one away. */
export function BurdenScene({ progress }: SceneProps) {
  const smooth = useSmoothProgress(progress);
  const clock = useSceneClock();
  const orbs = useMemo(() => buildOrbs(), []);
  const bokeh = useMemo(() => {
    const random = seeded(77);
    return Array.from({ length: 16 }, (_, key) => ({
      key,
      x: random() * 400,
      y: random() * 620,
      r: 20 + random() * 50,
      o: 0.05 + random() * 0.08,
    }));
  }, []);

  const legs = useAnimatedProps(() => {
    const t = ease(smooth.value);
    const hip = mix(CROUCH.hip, STAND.hip, t);
    return {
      d: `${limb(hip, mix(CROUCH.kneeL, STAND.kneeL, t), mix(CROUCH.footL, STAND.footL, t))} ${limb(hip, mix(CROUCH.kneeR, STAND.kneeR, t), mix(CROUCH.footR, STAND.footR, t))}`,
    };
  });
  const torso = useAnimatedProps(() => {
    const t = ease(smooth.value);
    const hip = mix(CROUCH.hip, STAND.hip, t);
    const neck = mix(CROUCH.neck, STAND.neck, t);
    return { d: `M${hip[0]} ${hip[1]} Q${(hip[0] + neck[0]) / 2 + 10 * (1 - t)} ${(hip[1] + neck[1]) / 2} ${neck[0]} ${neck[1]}` };
  });
  const arms = useAnimatedProps(() => {
    const t = ease(smooth.value);
    const neck = mix(CROUCH.neck, STAND.neck, t);
    return {
      d: `${limb(neck, mix(CROUCH.elbowL, STAND.elbowL, t), mix(CROUCH.handL, STAND.handL, t))} ${limb(neck, mix(CROUCH.elbowR, STAND.elbowR, t), mix(CROUCH.handR, STAND.handR, t))}`,
    };
  });
  const head = useAnimatedProps(() => {
    const t = ease(smooth.value);
    const point = mix(CROUCH.head, STAND.head, t);
    return { cx: point[0], cy: point[1] };
  });
  const trayProps = useAnimatedProps(() => {
    const t = ease(smooth.value);
    const tray = mix(CROUCH.tray, STAND.tray, t);
    const strain = (1 - smooth.value) * Math.sin(clock.value * 9) * 0.8;
    const x = tray[0];
    const y = tray[1] + strain;
    return { d: `M${x - 74} ${y - 2} L${x + 74} ${y - 2} Q${x + 60} ${y + 14} ${x} ${y + 14} Q${x - 60} ${y + 14} ${x - 74} ${y - 2} Z` };
  });
  const greenWash = useAnimatedProps(() => ({
    opacity: interpolate(smooth.value, [0.25, 0.55, 0.75], [0, 1, 0.4], Extrapolation.CLAMP),
  }));
  const blueWash = useAnimatedProps(() => ({
    opacity: interpolate(smooth.value, [0.55, 0.85], [0, 1], Extrapolation.CLAMP),
  }));
  const rays = useAnimatedProps(() => ({
    opacity: interpolate(smooth.value, [0.88, 1], [0, 1], Extrapolation.CLAMP),
  }));
  const raysLight = useAnimatedProps(() => ({
    opacity: interpolate(smooth.value, [0.88, 1], [0, 1], Extrapolation.CLAMP),
    r: 120 + Math.sin(clock.value * 2) * 8,
  }));

  const rayPath = useMemo(() => {
    let d = '';
    for (let index = 0; index < 18; index += 1) {
      const a = (index / 18) * Math.PI * 2;
      const b = a + 0.07;
      d += `M202 420 L${202 + Math.cos(a) * 520} ${420 + Math.sin(a) * 520} L${202 + Math.cos(b) * 520} ${420 + Math.sin(b) * 520} Z `;
    }
    return d;
  }, []);

  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="burdenBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#1C130B" />
          <Stop offset="0.6" stopColor="#3A2814" />
          <Stop offset="1" stopColor="#120C07" />
        </LinearGradient>
        <LinearGradient id="greenWash" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#08231A" />
          <Stop offset="0.6" stopColor="#165A40" />
          <Stop offset="1" stopColor="#06150F" />
        </LinearGradient>
        <LinearGradient id="blueWash" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#081426" />
          <Stop offset="0.6" stopColor="#1C3E66" />
          <Stop offset="1" stopColor="#060D18" />
        </LinearGradient>
        <RadialGradient id="sinOrb" cx="35%" cy="30%" r="70%">
          <Stop offset="0" stopColor="#5A5A5A" />
          <Stop offset="0.45" stopColor="#1A1A1A" />
          <Stop offset="1" stopColor="#000000" />
        </RadialGradient>
        <LinearGradient id="trayFill" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#E7C878" />
          <Stop offset="1" stopColor="#7A5A22" />
        </LinearGradient>
        <RadialGradient id="holyLight" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFFBEA" stopOpacity="1" />
          <Stop offset="1" stopColor="#FFE7A6" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="rayFill" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFE9B0" stopOpacity="0.5" />
          <Stop offset="1" stopColor="#FFE9B0" stopOpacity="0" />
        </LinearGradient>
      </Defs>

      <Rect x={0} y={0} width={400} height={800} fill="url(#burdenBg)" />
      <AnimatedRect animatedProps={greenWash} x={0} y={0} width={400} height={800} fill="url(#greenWash)" />
      <AnimatedRect animatedProps={blueWash} x={0} y={0} width={400} height={800} fill="url(#blueWash)" />
      {bokeh.map((dot) => (
        <Circle key={dot.key} cx={dot.x} cy={dot.y} r={dot.r} fill="#FFFFFF" opacity={dot.o} />
      ))}
      <AnimatedG animatedProps={rays}>
        <Path d={rayPath} fill="url(#rayFill)" />
      </AnimatedG>
      <AnimatedCircle animatedProps={raysLight} cx={202} cy={420} fill="url(#holyLight)" />
      <Rect x={0} y={712} width={400} height={2} fill="#FFFFFF" opacity={0.08} />

      <AnimatedPath animatedProps={legs} stroke="#ECE8DD" strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <AnimatedPath animatedProps={torso} stroke="#ECE8DD" strokeWidth={24} strokeLinecap="round" fill="none" />
      <AnimatedPath animatedProps={arms} stroke="#DCD7CA" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <AnimatedCircle animatedProps={head} r={17} fill="#F2EFE6" />

      {orbs.map((orb) => (
        <SinOrb key={orb.key} orb={orb} progress={smooth} />
      ))}
      <AnimatedPath animatedProps={trayProps} fill="url(#trayFill)" stroke="#F3DC9A" strokeWidth={1.2} />
    </Svg>
  );
}
