import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, ArabicText } from '@/components/AppText';
import { OrnamentBadge, StarField } from '@/components/Decor';
import { Header, IconButton } from '@/components/ui';
import { DIVINE_NAMES } from '@/data/names';
import type { DivineName } from '@/data/types';
import { haptic } from '@/lib/haptics';
import { CONTENT_MAX_WIDTH } from '@/lib/useLayout';
import { useScreenAwake } from '@/lib/useScreenAwake';
import { useAppStore } from '@/store/useAppStore';
import { FONTS, ForcePalette, RADIUS, SPACE, usePalette } from '@/theme';

const TOTAL = DIVINE_NAMES.length;
const STEP = 360 / TOTAL;
const AUTO_INTERVAL_MS = 6000;
const CALM_PACE_MS = 3500;
const RUSHED_PACE_MS = 1200;

type Mode = 'wheel' | 'list';

function calmLabel(calm: number): { title: string; hint: string } {
  if (calm < 0.25) return { title: 'Shoshilmang', hint: "Har bir ismda bir lahza to'xtab, ma'nosini o'ylang" };
  if (calm < 0.5) return { title: 'Tinchlanmoqda', hint: 'Nafasingizni rostlang, ismni qalbingizdan o\'tkazing' };
  if (calm < 0.8) return { title: 'Xotirjam', hint: 'Mana shunday — sekin va tafakkur bilan' };
  return { title: 'Sokin qalb', hint: '«Ogoh bo\'linglar, qalblar Allohning zikri bilan orom oladi» (Ra\'d, 28)' };
}

function nextCalm(calm: number, elapsedMs: number): number {
  let delta: number;
  if (elapsedMs >= CALM_PACE_MS) delta = 0.09;
  else if (elapsedMs <= RUSHED_PACE_MS) delta = -0.14;
  else delta = 0.09 * ((elapsedMs - RUSHED_PACE_MS) / (CALM_PACE_MS - RUSHED_PACE_MS)) - 0.02;
  return Math.max(0, Math.min(1, calm + delta));
}

const Dial = memo(function Dial({ size, visited, current }: { size: number; visited: ReadonlySet<number>; current: number }) {
  const center = size / 2;
  const radius = size * 0.44;
  const beads = useMemo(
    () =>
      Array.from({ length: TOTAL }, (_, index) => {
        const angle = ((index * STEP - 90) * Math.PI) / 180;
        return { index, x: center + radius * Math.cos(angle), y: center + radius * Math.sin(angle) };
      }),
    [center, radius],
  );
  const star = useMemo(() => {
    const outer = size * 0.36;
    const inner = size * 0.3;
    let d = '';
    for (let point = 0; point < 16; point += 1) {
      const r = point % 2 === 0 ? outer : inner;
      const angle = (point / 16) * Math.PI * 2 - Math.PI / 2;
      d += `${point === 0 ? 'M' : 'L'}${center + r * Math.cos(angle)} ${center + r * Math.sin(angle)} `;
    }
    return `${d}Z`;
  }, [center, size]);

  return (
    <Svg width={size} height={size}>
      <Defs>
        <RadialGradient id="dialFace" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#173A2E" />
          <Stop offset="0.75" stopColor="#0E241C" />
          <Stop offset="1" stopColor="#081812" />
        </RadialGradient>
        <RadialGradient id="dialGold" cx="35%" cy="30%" r="70%">
          <Stop offset="0" stopColor="#FFF2C4" />
          <Stop offset="0.55" stopColor="#E2B24C" />
          <Stop offset="1" stopColor="#8E6420" />
        </RadialGradient>
      </Defs>
      <Circle cx={center} cy={center} r={size * 0.49} fill="url(#dialFace)" stroke="#D9B45A" strokeOpacity={0.35} strokeWidth={1.5} />
      <Circle cx={center} cy={center} r={radius} fill="none" stroke="#D9B45A" strokeOpacity={0.18} strokeWidth={1} />
      <Path d={star} fill="none" stroke="#D9B45A" strokeOpacity={0.28} strokeWidth={1.2} />
      <Rect
        x={center - size * 0.21}
        y={center - size * 0.21}
        width={size * 0.42}
        height={size * 0.42}
        fill="none"
        stroke="#D9B45A"
        strokeOpacity={0.12}
        transform={`rotate(45 ${center} ${center})`}
      />
      {beads.map((bead) => {
        const isCurrent = bead.index === current;
        const seen = visited.has(bead.index);
        return (
          <G key={bead.index}>
            <Circle
              cx={bead.x}
              cy={bead.y}
              r={isCurrent ? size * 0.019 : size * 0.0105}
              fill={seen || isCurrent ? 'url(#dialGold)' : '#2C4A3E'}
              opacity={isCurrent ? 1 : seen ? 0.9 : 0.75}
            />
          </G>
        );
      })}
    </Svg>
  );
});

export default function NamesScreen() {
  return (
    <ForcePalette mode="dark">
      <NamesWheel />
    </ForcePalette>
  );
}

function NamesWheel() {
  useScreenAwake('names');
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const completeNamesCycle = useAppStore((state) => state.completeNamesCycle);
  const cycles = useAppStore((state) => state.stats.namesCycles);

  const [mode, setMode] = useState<Mode>('wheel');
  const [index, setIndex] = useState(0);
  const [visited, setVisited] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [calm, setCalm] = useState(0.15);
  const [auto, setAuto] = useState(false);
  const [completed, setCompleted] = useState(false);
  const lastAdvance = useRef(Date.now());
  const indexRef = useRef(0);
  const visitedRef = useRef<Set<number>>(new Set([0]));

  const size = Math.min(Math.min(width, CONTENT_MAX_WIDTH) - SPACE.lg * 2, height * 0.46, Math.min(width, height) >= 600 ? 520 : 380);
  const rotation = useSharedValue(0);
  const shimmer = useSharedValue(0);
  const calmWidth = useSharedValue(calm);

  useEffect(() => {
    shimmer.value = withRepeat(withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [shimmer]);

  useEffect(() => {
    calmWidth.value = withTiming(calm, { duration: 600 });
  }, [calm, calmWidth]);

  const goTo = useCallback(
    (target: number, source: 'user' | 'auto' | 'jump') => {
      const wrapped = ((target % TOTAL) + TOTAL) % TOTAL;
      const previous = indexRef.current;
      indexRef.current = wrapped;
      setIndex(wrapped);
      // Rotate along the shortest path so the current bead sits under the pointer.
      let delta = wrapped - previous;
      if (delta > TOTAL / 2) delta -= TOTAL;
      if (delta < -TOTAL / 2) delta += TOTAL;
      rotation.value = withSpring(rotation.value - delta * STEP, { damping: 18, stiffness: 90 });

      const now = Date.now();
      if (source !== 'jump') setCalm((value) => nextCalm(value, source === 'auto' ? CALM_PACE_MS : now - lastAdvance.current));
      lastAdvance.current = now;

      if (!visitedRef.current.has(wrapped)) {
        const next = new Set(visitedRef.current);
        next.add(wrapped);
        visitedRef.current = next;
        setVisited(next);
        if (next.size === TOTAL) {
          completeNamesCycle();
          setCompleted(true);
          setAuto(false);
          haptic.success();
          return;
        }
      }
      if (source !== 'auto') haptic.selection();
    },
    [completeNamesCycle, rotation],
  );

  useEffect(() => {
    if (!auto || mode !== 'wheel') return;
    const id = setInterval(() => goTo(indexRef.current + 1, 'auto'), AUTO_INTERVAL_MS);
    return () => clearInterval(id);
  }, [auto, goTo, mode]);

  const dialStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }));
  const haloStyle = useAnimatedStyle(() => ({ opacity: 0.25 + shimmer.value * 0.35, transform: [{ scale: 0.96 + shimmer.value * 0.06 }] }));
  const calmStyle = useAnimatedStyle(() => ({ width: `${Math.max(4, calmWidth.value * 100)}%` }));

  const name = DIVINE_NAMES[index] as DivineName;
  const calmText = calmLabel(calm);

  const restart = () => {
    const fresh = new Set([indexRef.current]);
    visitedRef.current = fresh;
    setVisited(fresh);
    setCompleted(false);
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + SPACE.sm }]}>
      <LinearGradient colors={['#06140F', '#0B2219', '#06140F']} style={StyleSheet.absoluteFill} />
      <StarField count={70} seed={99} opacity={0.6} />

      <View style={styles.padded}>
        <Header
          title="Allohning 99 ismi"
          subtitle={`Al-Asmaul Husna · ${visited.size}/${TOTAL}${cycles > 0 ? ` · ${cycles} davra` : ''}`}
          right={
            <IconButton
              icon={mode === 'wheel' ? 'list' : 'aperture'}
              accessibilityLabel={mode === 'wheel' ? "Ro'yxat" : "G'ildirak"}
              onPress={() => {
                setAuto(false);
                setMode(mode === 'wheel' ? 'list' : 'wheel');
              }}
            />
          }
        />
      </View>

      {mode === 'list' ? (
        <FlatList
          data={DIVINE_NAMES}
          keyExtractor={(item) => String(item.number)}
          numColumns={3}
          contentContainerStyle={[styles.grid, { paddingBottom: insets.bottom + SPACE.xxl }]}
          columnWrapperStyle={styles.gridRow}
          initialNumToRender={24}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.number}. ${item.transliteration}`}
              onPress={() => {
                goTo(item.number - 1, 'jump');
                setMode('wheel');
              }}
              style={({ pressed }) => [
                styles.cell,
                {
                  borderColor: visited.has(item.number - 1) ? 'rgba(217,180,90,0.45)' : 'rgba(217,180,90,0.14)',
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <AppText variant="caption" style={styles.cellNumber}>
                {item.number}
              </AppText>
              <ArabicText size={22} style={styles.cellArabic} numberOfLines={1}>
                {item.arabic}
              </ArabicText>
              <AppText variant="caption" style={styles.cellName} numberOfLines={1}>
                {item.transliteration}
              </AppText>
            </Pressable>
          )}
        />
      ) : (
        <View style={[styles.padded, styles.flex]}>
          <View style={styles.calmCard}>
            <View style={styles.calmTop}>
              <Ionicons name="leaf" size={16} color="#7FD6A8" />
              <AppText variant="label" style={styles.calmTitle}>
                Sukunat · {calmText.title}
              </AppText>
              <AppText variant="caption" style={styles.calmValue}>
                {Math.round(calm * 100)}%
              </AppText>
            </View>
            <View style={styles.calmTrack}>
              <Animated.View style={[styles.calmFillWrap, calmStyle]}>
                <LinearGradient colors={['#2E8A63', '#7FD6A8', '#F3D27A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
              </Animated.View>
            </View>
            <AppText variant="caption" style={styles.calmHint} numberOfLines={2}>
              {calmText.hint}
            </AppText>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Keyingi ism"
            onPress={() => goTo(index + 1, 'user')}
            style={[styles.wheel, { width: size, height: size }]}
          >
            <Animated.View style={[styles.halo, { width: size * 0.7, height: size * 0.7, borderRadius: size * 0.35 }, haloStyle]} />
            <Animated.View style={[StyleSheet.absoluteFill, dialStyle]}>
              <Dial size={size} visited={visited} current={index} />
            </Animated.View>
            <View style={styles.pointer} pointerEvents="none">
              <Svg width={22} height={16} viewBox="0 0 22 16">
                <Path d="M0 0 L22 0 L11 16 Z" fill="#F3D27A" />
              </Svg>
            </View>
            <Animated.View key={index} entering={FadeIn.duration(450)} style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
              <OrnamentBadge size={34} color="#D9B45A">
                <AppText variant="caption" style={styles.badgeText}>
                  {name.number}
                </AppText>
              </OrnamentBadge>
              <ArabicText size={size > 320 ? 44 : 38} style={styles.nameArabic}>
                {name.arabic}
              </ArabicText>
              <AppText variant="heading" style={styles.nameLatin}>
                {name.transliteration}
              </AppText>
              <AppText variant="caption" style={styles.nameMeaning} center>
                {name.meaning}
              </AppText>
            </Animated.View>
          </Pressable>

          <Animated.View key={`r-${index}`} entering={FadeInDown.duration(380)} style={styles.reflection}>
            <AppText style={styles.reflectionText} center>
              {name.reflection}
            </AppText>
          </Animated.View>

          <View style={[styles.controls, { paddingBottom: insets.bottom + SPACE.md }]}>
            <IconButton icon="chevron-back" accessibilityLabel="Oldingi ism" onPress={() => goTo(index - 1, 'user')} size={48} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={auto ? "To'xtatish" : 'Avtomatik'}
              onPress={() => {
                haptic.tap();
                lastAdvance.current = Date.now();
                setAuto((value) => !value);
              }}
              style={({ pressed }) => [styles.play, { backgroundColor: palette.gold, opacity: pressed ? 0.85 : 1 }]}
            >
              <Ionicons name={auto ? 'pause' : 'play'} size={22} color={palette.onGold} />
              <AppText variant="bodyStrong" tone="onGold">
                {auto ? "To'xtatish" : 'Avtomatik'}
              </AppText>
            </Pressable>
            <IconButton icon="chevron-forward" accessibilityLabel="Keyingi ism" onPress={() => goTo(index + 1, 'user')} size={48} />
          </View>
        </View>
      )}

      {completed ? (
        <Animated.View entering={FadeIn.duration(300)} exiting={FadeOut.duration(200)} style={[StyleSheet.absoluteFill, styles.doneOverlay]}>
          <Animated.View entering={FadeInDown.duration(420).delay(100)} style={[styles.doneSheet, { backgroundColor: palette.surface, borderColor: palette.borderStrong }]}>
            <Ionicons name="sparkles" size={36} color={palette.gold} style={styles.doneIcon} />
            <AppText variant="display" center>
              99 ism yodlandi
            </AppText>
            <AppText tone="muted" center>
              «Allohning to'qson to'qqizta ismi bor. Kim ularni yod olib, ma'nosiga amal qilsa, jannatga kiradi».
            </AppText>
            <AppText variant="label" tone="gold" center>
              Buxoriy, 2736; Muslim, 2677
            </AppText>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                haptic.tap();
                restart();
              }}
              style={({ pressed }) => [styles.play, styles.doneButton, { backgroundColor: palette.gold, opacity: pressed ? 0.85 : 1 }]}
            >
              <Ionicons name="refresh" size={20} color={palette.onGold} />
              <AppText variant="bodyStrong" tone="onGold">
                Yangi davra
              </AppText>
            </Pressable>
          </Animated.View>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#06140F' },
  flex: { flex: 1 },
  padded: { paddingHorizontal: SPACE.lg, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  calmCard: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: 'rgba(127,214,168,0.22)',
    backgroundColor: 'rgba(16, 44, 33, 0.7)',
    padding: SPACE.md,
    gap: 8,
  },
  calmTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  calmTitle: { color: '#DFF5E8', flex: 1 },
  calmValue: { color: '#7FD6A8', fontVariant: ['tabular-nums'] },
  calmTrack: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  calmFillWrap: { height: 8, borderRadius: 4, overflow: 'hidden' },
  calmHint: { color: 'rgba(223,245,232,0.75)' },
  wheel: { alignSelf: 'center', marginTop: SPACE.lg, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', backgroundColor: 'rgba(217,180,90,0.16)' },
  pointer: { position: 'absolute', top: -6, alignSelf: 'center' },
  center: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: '16%', gap: 2 },
  badgeText: { color: '#F3D27A', fontFamily: FONTS.uiBold },
  nameArabic: { color: '#FFF6DA', textShadowColor: 'rgba(243,210,122,0.45)', textShadowRadius: 14 },
  nameLatin: { color: '#F3D27A', textAlign: 'center' },
  nameMeaning: { color: 'rgba(244,239,225,0.85)' },
  reflection: { marginTop: SPACE.lg, paddingHorizontal: SPACE.md, minHeight: 64 },
  reflectionText: { color: 'rgba(244,239,225,0.9)', fontFamily: FONTS.displayItalic, fontSize: 16, lineHeight: 24 },
  controls: { marginTop: 'auto', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACE.lg },
  play: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 24, height: 52, borderRadius: RADIUS.pill },
  grid: { paddingHorizontal: SPACE.lg, gap: SPACE.sm, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  gridRow: { gap: SPACE.sm },
  cell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACE.md,
    paddingHorizontal: 4,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    backgroundColor: 'rgba(16, 44, 33, 0.6)',
  },
  cellNumber: { color: '#D9B45A' },
  cellArabic: { color: '#FFF6DA' },
  cellName: { color: 'rgba(244,239,225,0.85)' },
  doneOverlay: { backgroundColor: 'rgba(3, 8, 6, 0.72)', justifyContent: 'center', padding: SPACE.lg },
  doneSheet: { borderRadius: RADIUS.xl, borderWidth: 1, padding: SPACE.xl, gap: SPACE.md, maxWidth: 480, width: '100%', alignSelf: 'center' },
  doneIcon: { alignSelf: 'center' },
  doneButton: { alignSelf: 'center', marginTop: SPACE.sm },
});
