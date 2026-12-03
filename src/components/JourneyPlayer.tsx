import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type GestureResponderEvent } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, ArabicText } from '@/components/AppText';
import { SCENES, sceneTextTone } from '@/components/scenes';
import { PrimaryButton } from '@/components/ui';
import { totalCount, type Journey, type JourneyPhase } from '@/data/journeys';
import { formatDuration } from '@/lib/dates';
import { haptic } from '@/lib/haptics';
import { useScreenAwake } from '@/lib/useScreenAwake';
import { useAppStore } from '@/store/useAppStore';
import { FONTS, RADIUS, SPACE, usePalette } from '@/theme';

type Stage = 'intro' | 'active' | 'done';

const SCENE_WIDTH = 400;
const SCENE_HEIGHT = 800;
const FINISH_DELAY_MS = 1400;
const BANNER_MS = 1900;

interface PhasePosition {
  index: number;
  phase: JourneyPhase;
  counted: number;
}

function locatePhase(phases: readonly JourneyPhase[], done: number): PhasePosition {
  let start = 0;
  for (let index = 0; index < phases.length; index += 1) {
    const phase = phases[index] as JourneyPhase;
    if (done < start + phase.count) return { index, phase, counted: done - start };
    start += phase.count;
  }
  const lastIndex = phases.length - 1;
  const last = phases[lastIndex] as JourneyPhase;
  return { index: lastIndex, phase: last, counted: last.count };
}

function phaseEnds(phases: readonly JourneyPhase[]): Set<number> {
  const ends = new Set<number>();
  let sum = 0;
  for (const phase of phases) {
    sum += phase.count;
    ends.add(sum);
  }
  return ends;
}

function arabicSizeFor(text: string): number {
  if (text.length > 220) return 19;
  if (text.length > 120) return 22;
  if (text.length > 60) return 27;
  return 34;
}

/** Converts a screen x coordinate into the 400-unit scene space (viewBox slice). */
function toSceneX(x: number, width: number, height: number): number {
  const scale = Math.max(width / SCENE_WIDTH, height / SCENE_HEIGHT);
  const offset = (width - SCENE_WIDTH * scale) / 2;
  return Math.max(40, Math.min(SCENE_WIDTH - 40, (x - offset) / scale));
}

/** Full-screen dhikr journey: every tap counts and transforms the scene. */
export function JourneyPlayer({ journey }: { journey: Journey }) {
  useScreenAwake(`journey-${journey.id}`);
  const { width, height } = useWindowDimensions();
  // Scenes are painted for a tall portrait stage; on tablets and landscape keep that shape centred.
  const stageWidth = Math.min(width, Math.round(height * 0.6));
  const stageLeft = (width - stageWidth) / 2;
  const insets = useSafeAreaInsets();
  const recordDhikr = useAppStore((state) => state.recordDhikr);
  const completeJourney = useAppStore((state) => state.completeJourney);
  const timesCompleted = useAppStore((state) => state.stats.journeyLog[journey.id] ?? 0);

  const total = useMemo(() => totalCount(journey), [journey]);
  const ends = useMemo(() => phaseEnds(journey.phases), [journey]);
  const [stage, setStage] = useState<Stage>('intro');
  const [infoOpen, setInfoOpen] = useState(false);
  const [done, setDone] = useState(0);
  const [pulseKey, setPulseKey] = useState(0);
  const [tapX, setTapX] = useState(SCENE_WIDTH / 2);
  const [banner, setBanner] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const bump = useSharedValue(1);
  const hint = useSharedValue(0.4);

  useEffect(() => {
    hint.value = withRepeat(withSequence(withTiming(1, { duration: 900 }), withTiming(0.4, { duration: 900 })), -1, false);
  }, [hint]);

  useEffect(
    () => () => {
      if (finishTimer.current) clearTimeout(finishTimer.current);
      if (bannerTimer.current) clearTimeout(bannerTimer.current);
    },
    [],
  );

  const position = locatePhase(journey.phases, done);
  const progress = total > 0 ? done / total : 0;
  const tone = sceneTextTone(journey.scene, progress);
  const ink = tone === 'dark' ? '#13241C' : '#FFFFFF';
  const inkMuted = tone === 'dark' ? 'rgba(19, 36, 28, 0.74)' : 'rgba(255, 255, 255, 0.8)';
  const track = tone === 'dark' ? 'rgba(19, 36, 28, 0.16)' : 'rgba(255, 255, 255, 0.2)';
  const scrim: readonly [string, string, string] =
    tone === 'dark'
      ? ['rgba(255, 252, 240, 0.78)', 'rgba(255, 252, 240, 0.35)', 'rgba(255, 252, 240, 0)']
      : ['rgba(0, 0, 0, 0.66)', 'rgba(0, 0, 0, 0.28)', 'rgba(0, 0, 0, 0)'];

  const Scene = SCENES[journey.scene];
  const counterStyle = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));
  const hintStyle = useAnimatedStyle(() => ({ opacity: hint.value }));

  const showBanner = useCallback((message: string) => {
    if (bannerTimer.current) clearTimeout(bannerTimer.current);
    setBanner(message);
    bannerTimer.current = setTimeout(() => setBanner(null), BANNER_MS);
  }, []);

  const onTap = (event: GestureResponderEvent) => {
    if (stage !== 'active' || done >= total) return;
    const next = done + 1;
    const now = Date.now();
    if (startedAt === null) setStartedAt(now);
    setDone(next);
    setPulseKey((key) => key + 1);
    setTapX(toSceneX((event.nativeEvent.locationX ?? width / 2) - stageLeft, stageWidth, height));
    recordDhikr(1);
    bump.value = withSequence(withTiming(1.16, { duration: 70 }), withTiming(1, { duration: 160 }));

    if (next >= total) {
      haptic.success();
      completeJourney(journey.id);
      setFinishedAt(now);
      finishTimer.current = setTimeout(() => setStage('done'), FINISH_DELAY_MS);
      return;
    }
    if (ends.has(next)) {
      haptic.medium();
      const upcoming = locatePhase(journey.phases, next).phase;
      showBanner(`${position.phase.label} ✓  ·  Endi: ${upcoming.transliteration}`);
      return;
    }
    haptic.tap();
  };

  const restart = () => {
    if (finishTimer.current) clearTimeout(finishTimer.current);
    setDone(0);
    setStartedAt(null);
    setFinishedAt(null);
    setBanner(null);
    setStage('active');
  };

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const phaseArabicSize = arabicSizeFor(position.phase.arabic);
  const multiPhase = journey.phases.length > 1;

  return (
    <View style={styles.root}>
      {stageWidth < width ? (
        <LinearGradient colors={[journey.gradient[0], '#040806', journey.gradient[0]]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      ) : null}
      <View style={[styles.stage, { left: stageLeft, width: stageWidth }]} pointerEvents="none">
        <Scene progress={progress} pulseKey={pulseKey} tapX={tapX} variant={journey.variant} />
        <LinearGradient colors={scrim} style={[styles.topScrim, { height: insets.top + 330 }]} />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Zikrni sanash. ${position.counted} / ${position.phase.count}`}
        style={StyleSheet.absoluteFill}
        onPress={onTap}
        disabled={stage !== 'active'}
      />

      <View style={[styles.top, { paddingTop: insets.top + SPACE.sm, left: stageLeft, width: stageWidth }]} pointerEvents="box-none">
        <View style={styles.bar} pointerEvents="box-none">
          <GlassButton icon="close" label="Yopish" onPress={close} tone={tone} />
          <View style={styles.barTitle} pointerEvents="none">
            <AppText variant="heading" numberOfLines={1} style={{ color: ink }}>
              {journey.title}
            </AppText>
            <AppText variant="caption" numberOfLines={1} style={{ color: inkMuted }}>
              {multiPhase ? `${position.index + 1}/${journey.phases.length} · ${position.phase.label}` : position.phase.label}
            </AppText>
          </View>
          <GlassButton icon="information-circle" label="Hadis" onPress={() => setInfoOpen(true)} tone={tone} />
          <GlassButton icon="refresh" label="Qaytadan" onPress={restart} tone={tone} />
        </View>

        <View style={styles.segments} pointerEvents="none">
          {journey.phases.map((phase, index) => {
            const fill = index < position.index ? 1 : index === position.index ? position.counted / phase.count : 0;
            return (
              <View key={`${phase.label}-${index}`} style={[styles.segment, { flex: Math.max(phase.count, total * 0.07), backgroundColor: track }]}>
                <View style={[styles.segmentFill, { width: `${Math.min(1, fill) * 100}%`, backgroundColor: tone === 'dark' ? '#1E6B50' : '#F3D27A' }]} />
              </View>
            );
          })}
        </View>

        <View style={styles.textBlock} pointerEvents="none">
          <ArabicText size={phaseArabicSize} style={[styles.arabic, { color: ink }]}>
            {position.phase.arabic}
          </ArabicText>
          <AppText variant="bodyStrong" center numberOfLines={3} style={{ color: ink }}>
            {position.phase.transliteration}
          </AppText>
          <AppText variant="caption" center numberOfLines={3} style={[styles.meaning, { color: inkMuted }]}>
            {position.phase.meaning}
          </AppText>
          <Animated.Text style={[styles.counter, { color: ink }, counterStyle]}>
            {position.counted}
            <Text style={[styles.counterOf, { color: inkMuted }]}> / {position.phase.count}</Text>
          </Animated.Text>
        </View>
      </View>

      {banner ? (
        <Animated.View entering={FadeInDown.duration(220)} exiting={FadeOut.duration(260)} style={styles.banner} pointerEvents="none">
          <Ionicons name="sparkles" size={15} color="#1C1608" />
          <AppText variant="label" tone="onGold" numberOfLines={1} style={styles.bannerText}>
            {banner}
          </AppText>
        </Animated.View>
      ) : null}

      {stage === 'active' ? (
        <View style={[styles.bottom, { paddingBottom: insets.bottom + SPACE.lg }]} pointerEvents="none">
          {done === 0 ? (
            <Animated.View style={[styles.hint, hintStyle]}>
              <Ionicons name="finger-print" size={18} color="#FFFFFF" />
              <AppText variant="label" style={styles.hintText}>
                Ekranning istalgan joyiga bosing
              </AppText>
            </Animated.View>
          ) : (
            <View style={styles.totalPill}>
              <AppText variant="label" style={styles.hintText}>
                {done} / {total} · {Math.round(progress * 100)}%
              </AppText>
            </View>
          )}
        </View>
      ) : null}

      {stage === 'intro' || infoOpen ? (
        <IntroOverlay
          journey={journey}
          total={total}
          timesCompleted={timesCompleted}
          resume={infoOpen && stage !== 'intro'}
          onStart={() => {
            setInfoOpen(false);
            if (stage === 'intro') setStage('active');
          }}
          onClose={stage === 'intro' ? close : () => setInfoOpen(false)}
          topInset={insets.top}
          bottomInset={insets.bottom}
        />
      ) : null}

      {stage === 'done' && !infoOpen ? (
        <DoneOverlay
          journey={journey}
          total={total}
          seconds={startedAt !== null && finishedAt !== null ? Math.max(1, Math.round((finishedAt - startedAt) / 1000)) : 0}
          timesCompleted={timesCompleted}
          onAgain={restart}
          onClose={close}
          bottomInset={insets.bottom}
        />
      ) : null}
    </View>
  );
}

function GlassButton({
  icon,
  label,
  onPress,
  tone,
}: {
  icon: 'close' | 'information-circle' | 'refresh';
  label: string;
  onPress: () => void;
  tone: 'light' | 'dark';
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={() => {
        haptic.selection();
        onPress();
      }}
      style={({ pressed }) => [
        styles.glass,
        {
          backgroundColor: tone === 'dark' ? 'rgba(19, 36, 28, 0.1)' : 'rgba(255, 255, 255, 0.14)',
          borderColor: tone === 'dark' ? 'rgba(19, 36, 28, 0.2)' : 'rgba(255, 255, 255, 0.26)',
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Ionicons name={icon} size={20} color={tone === 'dark' ? '#13241C' : '#FFFFFF'} />
    </Pressable>
  );
}

function IntroOverlay({
  journey,
  total,
  timesCompleted,
  resume,
  onStart,
  onClose,
  topInset,
  bottomInset,
}: {
  journey: Journey;
  total: number;
  timesCompleted: number;
  resume: boolean;
  onStart: () => void;
  onClose: () => void;
  topInset: number;
  bottomInset: number;
}) {
  const palette = usePalette();
  const sheet = { backgroundColor: palette.surface, borderColor: palette.borderStrong };
  return (
    <Animated.View entering={FadeIn.duration(240)} exiting={FadeOut.duration(200)} style={[StyleSheet.absoluteFill, styles.overlay]}>
      <ScrollView
        contentContainerStyle={[styles.overlayContent, { paddingTop: topInset + SPACE.xl, paddingBottom: bottomInset + SPACE.xl }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(380).delay(80)} style={[styles.sheet, sheet]}>
          <LinearGradient colors={journey.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.sheetBadge}>
            <Ionicons name={journey.icon} size={30} color="#FFFFFF" />
          </LinearGradient>
          <AppText variant="display" center>
            {journey.title}
          </AppText>
          <AppText tone="muted" center style={styles.sheetSubtitle}>
            {journey.subtitle}
          </AppText>

          <View style={[styles.quote, { borderLeftColor: palette.gold }]}>
            <AppText style={styles.quoteText}>{journey.intro.text}</AppText>
            <AppText variant="label" tone="gold" style={styles.quoteSource}>
              — {journey.intro.source}
            </AppText>
          </View>

          <View style={styles.phaseList}>
            {journey.phases.map((phase, index) => (
              <View key={`${phase.label}-${index}`} style={styles.phaseRow}>
                <View style={[styles.phaseCount, { backgroundColor: palette.gold }]}>
                  <AppText variant="label" tone="onGold">
                    {phase.count}×
                  </AppText>
                </View>
                <View style={styles.phaseText}>
                  <AppText variant="bodyStrong">{phase.transliteration}</AppText>
                  <AppText variant="caption" tone="muted">
                    {phase.meaning}
                  </AppText>
                </View>
              </View>
            ))}
          </View>

          <AppText variant="caption" tone="faint" center>
            Jami {total} zikr{timesCompleted > 0 ? ` · ${timesCompleted} marta yakunlagansiz` : ''}
          </AppText>

          <PrimaryButton label={resume ? 'Davom etish' : 'Boshlash'} icon={resume ? 'play' : 'sparkles'} onPress={onStart} style={styles.sheetButton} />
          <PrimaryButton label={resume ? 'Yopish' : 'Orqaga'} variant="ghost" onPress={onClose} />
        </Animated.View>
      </ScrollView>
    </Animated.View>
  );
}

function DoneOverlay({
  journey,
  total,
  seconds,
  timesCompleted,
  onAgain,
  onClose,
  bottomInset,
}: {
  journey: Journey;
  total: number;
  seconds: number;
  timesCompleted: number;
  onAgain: () => void;
  onClose: () => void;
  bottomInset: number;
}) {
  const palette = usePalette();
  return (
    <Animated.View
      entering={FadeIn.duration(420)}
      exiting={FadeOut.duration(200)}
      style={[StyleSheet.absoluteFill, styles.doneOverlay, { paddingBottom: bottomInset + SPACE.xl }]}
    >
      <Animated.View
        entering={FadeInDown.duration(480).delay(120)}
        style={[styles.sheet, { backgroundColor: palette.surface, borderColor: palette.borderStrong }]}
      >
        <View style={[styles.doneIcon, { backgroundColor: palette.gold }]}>
          <Ionicons name="checkmark" size={34} color={palette.onGold} />
        </View>
        <AppText variant="display" center>
          MashaAlloh!
        </AppText>
        <AppText tone="muted" center>
          {total} ta zikr{seconds > 0 ? ` · ${formatDuration(seconds)}` : ''} · {timesCompleted}-marta
        </AppText>
        <View style={[styles.quote, { borderLeftColor: palette.gold }]}>
          <AppText style={styles.quoteText}>{journey.outro.text}</AppText>
          <AppText variant="label" tone="gold" style={styles.quoteSource}>
            — {journey.outro.source}
          </AppText>
        </View>
        <View style={styles.doneButtons}>
          <PrimaryButton label="Yana bir bor" icon="refresh" variant="ghost" onPress={onAgain} style={styles.flex} />
          <PrimaryButton label="Tayyor" icon="checkmark" onPress={onClose} style={styles.flex} />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000000' },
  flex: { flex: 1 },
  stage: { position: 'absolute', top: 0, bottom: 0, overflow: 'hidden' },
  topScrim: { position: 'absolute', top: 0, left: 0, right: 0 },
  top: { position: 'absolute', top: 0, paddingHorizontal: SPACE.lg },
  bar: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  barTitle: { flex: 1, alignItems: 'center' },
  glass: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  segments: { flexDirection: 'row', gap: 5, marginTop: SPACE.md },
  segment: { height: 5, borderRadius: 3, overflow: 'hidden' },
  segmentFill: { height: 5, borderRadius: 3 },
  textBlock: { alignItems: 'center', marginTop: SPACE.lg, gap: 2 },
  arabic: { textShadowColor: 'rgba(0,0,0,0.25)', textShadowRadius: 6 },
  meaning: { marginTop: 2, maxWidth: 340 },
  counter: { fontFamily: FONTS.display, fontSize: 56, lineHeight: 66, marginTop: SPACE.sm, fontVariant: ['tabular-nums'] },
  counterOf: { fontFamily: FONTS.uiSemiBold, fontSize: 20 },
  banner: {
    position: 'absolute',
    alignSelf: 'center',
    top: '52%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: '#E9C46A',
    maxWidth: '90%',
  },
  bannerText: { flexShrink: 1 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
  },
  hintText: { color: '#FFFFFF' },
  totalPill: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: RADIUS.pill, backgroundColor: 'rgba(0, 0, 0, 0.36)' },
  overlay: { backgroundColor: 'rgba(4, 10, 8, 0.72)' },
  overlayContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: SPACE.lg },
  sheet: {
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: SPACE.xl,
    gap: SPACE.md,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  sheetBadge: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  sheetSubtitle: { marginTop: -SPACE.sm },
  quote: { borderLeftWidth: 2, paddingLeft: SPACE.md, gap: 6 },
  quoteText: { fontFamily: FONTS.displayItalic, fontSize: 16, lineHeight: 25 },
  quoteSource: { alignSelf: 'flex-end' },
  phaseList: { gap: SPACE.sm },
  phaseRow: { flexDirection: 'row', gap: SPACE.md, alignItems: 'center' },
  phaseCount: { minWidth: 44, paddingHorizontal: 8, paddingVertical: 4, borderRadius: RADIUS.pill, alignItems: 'center' },
  phaseText: { flex: 1 },
  sheetButton: { marginTop: SPACE.sm },
  doneOverlay: { justifyContent: 'flex-end', paddingHorizontal: SPACE.lg, backgroundColor: 'rgba(4, 10, 8, 0.38)' },
  doneIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  doneButtons: { flexDirection: 'row', gap: SPACE.md, marginTop: SPACE.sm },
});
