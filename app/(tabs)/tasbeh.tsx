import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { AppText, ArabicText } from '@/components/AppText';
import { BEAD_COUNT, BeadRing } from '@/components/BeadRing';
import { BeadSkinPicker } from '@/components/BeadSkinPicker';
import { Chip, IconButton, Screen, SectionTitle } from '@/components/ui';
import { JourneyCard } from '@/components/JourneyCard';
import { JOURNEYS } from '@/data/journeys';
import { DHIKR_PRESETS, getPreset } from '@/data/dhikr';
import { formatDuration } from '@/lib/dates';
import { haptic } from '@/lib/haptics';
import { CONTENT_MAX_WIDTH } from '@/lib/useLayout';
import { useScreenAwake } from '@/lib/useScreenAwake';
import { useAppStore, useTodayCount } from '@/store/useAppStore';
import { FONTS, RADIUS, SPACE, usePalette } from '@/theme';

const FREE_TARGETS = [33, 99, 100, 1000, 0] as const;

function motivation(count: number, target: number): string {
  if (target === 0) return count === 0 ? 'Qalbingiz bilan zikr qiling' : 'Har bir zikr yozib boriladi';
  const remaining = target - count;
  const progress = count / target;
  if (count === 0) return `Men bilan ayting · ${target} marta`;
  if (remaining <= 3) return `Faqat ${remaining} ta qoldi…`;
  if (progress < 0.3) return 'Alloh sizni ko\'rib turibdi. Davom eting';
  if (progress < 0.5) return 'Har bir zikr yozib boriladi';
  if (progress < 0.75) return "Yarmidan o'tdingiz, to'xtamang";
  return 'Boshlagan ishingizni tugating';
}

function filledBeads(count: number, target: number): number {
  if (count <= 0) return 0;
  if (target === 0) return ((count - 1) % BEAD_COUNT) + 1;
  if (target === BEAD_COUNT) return Math.min(count, BEAD_COUNT);
  return Math.min(BEAD_COUNT, Math.floor((count / target) * BEAD_COUNT));
}

export default function TasbehScreen() {
  useScreenAwake('tasbeh');
  const palette = usePalette();
  const { width, height } = useWindowDimensions();
  const tasbih = useAppStore((state) => state.tasbih);
  const setTasbih = useAppStore((state) => state.setTasbih);
  const recordDhikr = useAppStore((state) => state.recordDhikr);
  const totalDhikr = useAppStore((state) => state.stats.totalDhikr);
  const beadSkin = useAppStore((state) => state.settings.beadSkin);
  const [skinsOpen, setSkinsOpen] = useState(false);
  const todayCount = useTodayCount();
  const preset = getPreset(tasbih.presetId);
  const target = preset.id === 'erkin' ? tasbih.customTarget : preset.target;
  const ringSize = Math.min(Math.min(width, CONTENT_MAX_WIDTH) - SPACE.lg * 2, Math.min(width, height) >= 600 ? 460 : 340);

  const [sessionStart, setSessionStart] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [celebration, setCelebration] = useState<string | null>(null);
  const celebrationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bump = useSharedValue(1);

  useEffect(() => {
    if (sessionStart === null) return;
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - sessionStart) / 1000)), 1000);
    return () => clearInterval(id);
  }, [sessionStart]);

  useEffect(
    () => () => {
      if (celebrationTimer.current) clearTimeout(celebrationTimer.current);
    },
    [],
  );

  const numberStyle = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));

  const showCelebration = (message: string) => {
    if (celebrationTimer.current) clearTimeout(celebrationTimer.current);
    setCelebration(message);
    celebrationTimer.current = setTimeout(() => setCelebration(null), 1800);
  };

  const onCount = () => {
    if (sessionStart === null) setSessionStart(Date.now());
    const nextCount = tasbih.count + 1;
    recordDhikr(1);
    bump.value = withSequence(withTiming(1.12, { duration: 70 }), withTiming(1, { duration: 140 }));

    if (target > 0 && nextCount >= target) {
      haptic.success();
      const nextPreset = preset.next ? getPreset(preset.next) : undefined;
      setTasbih({
        count: 0,
        rounds: tasbih.rounds + 1,
        presetId: nextPreset ? nextPreset.id : preset.id,
      });
      showCelebration(nextPreset ? `MashaAlloh! Endi: ${nextPreset.transliteration}` : `MashaAlloh! ${target} × ${preset.transliteration} ✓`);
      return;
    }
    if (nextCount % 33 === 0) haptic.medium();
    else haptic.tap();
    setTasbih({ count: nextCount });
  };

  const selectPreset = (id: string) => {
    setTasbih({ presetId: id, count: 0 });
    setSessionStart(null);
    setElapsed(0);
  };

  const reset = () => {
    setTasbih({ count: 0, rounds: 0 });
    setSessionStart(null);
    setElapsed(0);
  };

  const filled = useMemo(() => filledBeads(tasbih.count, target), [tasbih.count, target]);

  return (
    <Screen>
      <View style={styles.topRow}>
        <View style={[styles.pill, { backgroundColor: palette.emeraldSoft, borderColor: palette.emerald }]}>
          <AppText variant="label" tone="emerald">
            {motivation(tasbih.count, target)}
          </AppText>
        </View>
        <View style={styles.topActions}>
          <IconButton icon="color-palette" accessibilityLabel="Tasbeh toshini tanlash" active={skinsOpen} onPress={() => setSkinsOpen((value) => !value)} />
          <IconButton icon="refresh" accessibilityLabel="Qaytadan boshlash" onPress={reset} />
        </View>
      </View>

      {skinsOpen ? (
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(160)} style={styles.skins}>
          <BeadSkinPicker />
        </Animated.View>
      ) : null}

      <ArabicText size={34} style={styles.dhikrArabic}>
        {preset.arabic}
      </ArabicText>
      <AppText variant="bodyStrong" center>
        {preset.transliteration}
      </AppText>
      <AppText variant="caption" tone="muted" center>
        {preset.meaning}
      </AppText>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presets} style={styles.presetScroll}>
        {DHIKR_PRESETS.map((item) => (
          <Chip key={item.id} label={item.transliteration} selected={item.id === preset.id} onPress={() => selectPreset(item.id)} />
        ))}
      </ScrollView>

      {preset.id === 'erkin' ? (
        <View style={styles.targets}>
          {FREE_TARGETS.map((value) => (
            <Chip
              key={value}
              label={value === 0 ? '∞' : String(value)}
              selected={tasbih.customTarget === value}
              onPress={() => setTasbih({ customTarget: value, count: 0 })}
            />
          ))}
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Zikrni sanash. ${tasbih.count}`}
        onPress={onCount}
        style={[styles.ringWrap, { width: ringSize, height: ringSize }]}
      >
        <BeadRing size={ringSize} filled={filled} pulse={tasbih.count > 0} dark={palette.mode === 'dark'} skin={beadSkin} />
        <View style={[StyleSheet.absoluteFill, styles.ringCenter]} pointerEvents="none">
          <Animated.Text style={[styles.count, { color: palette.text }, numberStyle]}>{tasbih.count}</Animated.Text>
          <AppText variant="caption" tone="muted">
            {target > 0 ? `${target} dan` : 'cheksiz'} · {tasbih.rounds + 1}-davra
          </AppText>
          <ArabicText size={18} tone="gold" style={styles.centerArabic}>
            {preset.arabic}
          </ArabicText>
        </View>
        {celebration ? (
          <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(260)} style={[styles.celebration, { backgroundColor: palette.gold }]}>
            <Ionicons name="sparkles" size={16} color={palette.onGold} />
            <AppText variant="label" tone="onGold" numberOfLines={1}>
              {celebration}
            </AppText>
          </Animated.View>
        ) : null}
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={onCount}
        style={({ pressed }) => [styles.tapButton, { backgroundColor: palette.emerald }, pressed && { transform: [{ scale: 0.97 }] }]}
      >
        <View style={styles.tapDot}>
          <Ionicons name="finger-print" size={16} color="#FFFFFF" />
        </View>
        <AppText variant="bodyStrong" style={styles.tapLabel}>
          Sanash uchun bosing
        </AppText>
      </Pressable>

      <View style={[styles.stats, { borderColor: palette.border }]}>
        <Stat label="Bugun" value={todayCount.toLocaleString('ru-RU')} accent />
        <Stat label="Davra" value={String(tasbih.rounds)} />
        <Stat label="Jami" value={totalDhikr.toLocaleString('ru-RU')} />
        <Stat label="Vaqt" value={formatDuration(elapsed)} />
      </View>

      <SectionTitle title="Zikr sayohatlari" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.journeys} contentContainerStyle={styles.journeyRow}>
        {JOURNEYS.map((journey) => (
          <JourneyCard key={journey.id} journey={journey} compact />
        ))}
      </ScrollView>
    </Screen>
  );
}

function Stat({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={styles.stat}>
      <AppText variant="overline" tone="faint">
        {label}
      </AppText>
      <AppText variant="heading" tone={accent ? 'emerald' : 'default'} style={styles.statValue}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACE.md },
  topActions: { flexDirection: 'row', gap: SPACE.sm },
  skins: { marginTop: SPACE.md },
  journeys: { marginHorizontal: -SPACE.lg },
  journeyRow: { gap: SPACE.md, paddingHorizontal: SPACE.lg },
  pill: { flexShrink: 1, paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.pill, borderWidth: 1 },
  dhikrArabic: { marginTop: SPACE.lg },
  presetScroll: { marginHorizontal: -SPACE.lg, marginTop: SPACE.lg },
  presets: { gap: SPACE.sm, paddingHorizontal: SPACE.lg },
  targets: { flexDirection: 'row', gap: SPACE.sm, justifyContent: 'center', marginTop: SPACE.md },
  ringWrap: { alignSelf: 'center', marginTop: SPACE.lg },
  ringCenter: { alignItems: 'center', justifyContent: 'center' },
  count: { fontFamily: FONTS.display, fontSize: 72, lineHeight: 84, fontVariant: ['tabular-nums'] },
  centerArabic: { marginTop: 2 },
  celebration: {
    position: 'absolute',
    top: 8,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    maxWidth: '92%',
  },
  tapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: SPACE.sm,
    paddingLeft: 8,
    paddingRight: 22,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    marginTop: SPACE.md,
  },
  tapDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  tapLabel: { color: '#FFFFFF' },
  stats: { flexDirection: 'row', marginTop: SPACE.xl, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: SPACE.lg },
  stat: { flex: 1, alignItems: 'center', gap: 4 },
  statValue: { fontVariant: ['tabular-nums'] },
});
