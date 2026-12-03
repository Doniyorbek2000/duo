import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText, ArabicText } from '@/components/AppText';
import { MosqueSilhouette, StarField } from '@/components/Decor';
import { JourneyCard } from '@/components/JourneyCard';
import { Card, Screen, SectionTitle, type IconName } from '@/components/ui';
import { DUAS } from '@/data/duas';
import { JOURNEYS } from '@/data/journeys';
import { DAILY_AYAHS, getAyahRange, getSurah } from '@/data/quran';
import { computeStreak, dayOfYearIndex } from '@/lib/dates';
import { haptic } from '@/lib/haptics';
import { formatGregorian, formatHijri, toHijri, weekdayName } from '@/lib/hijri';
import {
  computeToday,
  findNextPrayer,
  formatCityTime,
  formatCountdown,
  PRAYER_LABELS,
  PRAYER_ORDER,
} from '@/lib/prayer';
import { toScript } from '@/lib/translit';
import { useActiveCity } from '@/lib/location';
import { useNow } from '@/lib/useNow';
import { useAppStore, useTodayCount } from '@/store/useAppStore';
import { RADIUS, SPACE, usePalette } from '@/theme';

const QUICK_ACTIONS: { label: string; icon: IconName; href: Href; tint: string }[] = [
  { label: "Qur'on", icon: 'book', href: '/quran', tint: '#D9B45A' },
  { label: 'Duolar', icon: 'hand-left', href: '/duas', tint: '#35B387' },
  { label: "Istig'for", icon: 'flame', href: '/istighfar', tint: '#E8774A' },
  { label: 'Tasbeh', icon: 'radio-button-on', href: '/tasbeh', tint: '#5FB4E5' },
  { label: '99 ism', icon: 'sparkles', href: '/names', tint: '#E8CD8A' },
  { label: 'Viktorina', icon: 'trophy', href: '/quiz', tint: '#B98AE8' },
  { label: 'Namoz', icon: 'time', href: '/prayer', tint: '#4FC1C9' },
  { label: 'Saqlangan', icon: 'bookmark', href: '/saved', tint: '#E07A8B' },
];

function greeting(hour: number): string {
  if (hour < 5) return 'Xayrli tun';
  if (hour < 11) return 'Xayrli tong';
  if (hour < 17) return 'Xayrli kun';
  return 'Xayrli kech';
}

export default function HomeScreen() {
  const palette = usePalette();
  const now = useNow(1000);
  const settings = useAppStore((state) => state.settings);
  const lastRead = useAppStore((state) => state.lastRead);
  const stats = useAppStore((state) => state.stats);
  const todayCount = useTodayCount();
  const city = useActiveCity();
  const next = findNextPrayer(city, settings.prayerMethod, now);
  const today = computeToday(city, settings.prayerMethod, now);
  const hijri = toHijri(now, settings.hijriOffset);
  const streak = computeStreak(stats.daily, now);
  const dayIndexKey = now.toDateString();

  const dailyAyah = useMemo(() => {
    const ref = DAILY_AYAHS[dayOfYearIndex(new Date(dayIndexKey), DAILY_AYAHS.length)] ?? DAILY_AYAHS[0]!;
    const ayahs = getAyahRange(ref);
    return {
      ref,
      arabic: ayahs.map((a) => a.arabic).join(' ۝ '),
      translation: ayahs.map((a) => a.translationCyrillic).join(' '),
      surah: getSurah(ref.surah),
    };
  }, [dayIndexKey]);

  const dailyDua = useMemo(() => {
    const pool = DUAS.filter((dua) => dua.arabic && dua.arabic.length < 160);
    return pool[dayOfYearIndex(new Date(dayIndexKey), pool.length)] ?? pool[0];
  }, [dayIndexKey]);

  const lastReadSurah = lastRead ? getSurah(lastRead.surah) : undefined;
  const go = (href: Href) => () => router.push(href);

  return (
    <Screen>
      <View style={styles.topRow}>
        <View style={styles.flex}>
          <AppText variant="overline" tone="gold">
            Assalomu alaykum
          </AppText>
          <AppText variant="display" style={styles.greeting}>
            {greeting(now.getHours())}
          </AppText>
          <AppText tone="muted" variant="caption">
            {weekdayName(now)}, {formatGregorian(now)} · {formatHijri(hijri)}
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sozlamalar"
          onPress={go('/settings')}
          style={[styles.avatar, { borderColor: palette.borderStrong, backgroundColor: palette.surface }]}
        >
          <Ionicons name="settings-outline" size={20} color={palette.gold} />
        </Pressable>
      </View>

      <Pressable accessibilityRole="button" onPress={go('/prayer')} style={styles.heroWrap}>
        <LinearGradient
          colors={palette.mode === 'dark' ? ['#174A3A', '#0E2A21', '#0A1712'] : ['#1E6B50', '#155540', '#0F3D2E']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <StarField count={36} seed={11} opacity={0.6} />
          <View style={styles.heroHeader}>
            <View style={styles.cityPill}>
              <Ionicons name="location" size={12} color="#EED9A0" />
              <AppText variant="caption" style={styles.heroCaption}>
                {city.name}
              </AppText>
            </View>
            <AppText variant="caption" style={styles.heroCaption}>
              Keyingi namoz
            </AppText>
          </View>
          <AppText variant="display" style={styles.heroTitle}>
            {PRAYER_LABELS[next.key]} · {formatCityTime(next.at, city)}
          </AppText>
          <AppText style={styles.heroCountdown}>{formatCountdown(next.at.getTime() - now.getTime())}</AppText>
          <View style={styles.prayerRow}>
            {PRAYER_ORDER.map((key) => {
              const active = key === next.current;
              return (
                <View key={key} style={[styles.prayerCell, active && styles.prayerCellActive]}>
                  <AppText variant="caption" style={[styles.prayerLabel, active && styles.prayerLabelActive]}>
                    {PRAYER_LABELS[key]}
                  </AppText>
                  <AppText variant="label" style={[styles.prayerTime, active && styles.prayerLabelActive]}>
                    {formatCityTime(today.times[key], city)}
                  </AppText>
                </View>
              );
            })}
          </View>
          <View style={styles.heroMosque}>
            <MosqueSilhouette height={54} color="#06130E" opacity={0.85} />
          </View>
        </LinearGradient>
      </Pressable>

      <View style={styles.grid}>
        {QUICK_ACTIONS.map((action) => (
          <Pressable
            key={action.label}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            onPress={() => {
              haptic.selection();
              router.push(action.href);
            }}
            style={({ pressed }) => [styles.gridItem, pressed && { opacity: 0.7 }]}
          >
            <View style={[styles.gridIcon, { backgroundColor: `${action.tint}22`, borderColor: `${action.tint}44` }]}>
              <Ionicons name={action.icon} size={22} color={action.tint} />
            </View>
            <AppText variant="caption" center numberOfLines={1}>
              {action.label}
            </AppText>
          </Pressable>
        ))}
      </View>

      <Pressable accessibilityRole="button" onPress={go('/journey/olovdan-bogga')} style={styles.featureWrap}>
        <LinearGradient
          colors={['#6B1E0E', '#A8461C', '#3C6B3A', '#1E6B50']}
          locations={[0, 0.35, 0.7, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.feature}
        >
          <View style={styles.flex}>
            <AppText variant="overline" style={styles.featureOverline}>
              Istig'for sayohati
            </AppText>
            <AppText variant="title" style={styles.featureTitle}>
              Olovdan bog'ga
            </AppText>
            <AppText variant="caption" style={styles.featureText}>
              Har bir istig'for — bir tomchi suv. Olovni o'chirib, jannat bog'ini o'stiring.
            </AppText>
          </View>
          <View style={styles.featureCta}>
            <Ionicons name="water" size={26} color="#FFFFFF" />
          </View>
        </LinearGradient>
      </Pressable>

      <SectionTitle title="Zikr sayohatlari" action="Barchasi" onAction={go('/journey')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.carousel} contentContainerStyle={styles.carouselContent}>
        {JOURNEYS.filter((journey) => journey.id !== 'olovdan-bogga').map((journey) => (
          <JourneyCard key={journey.id} journey={journey} compact />
        ))}
      </ScrollView>

      {lastRead && lastReadSurah ? (
        <>
          <SectionTitle title="Davom ettirish" />
          <Card onPress={go(`/surah/${lastRead.surah}?ayah=${lastRead.ayah}`)} style={styles.rowCard}>
            <View style={[styles.rowIcon, { backgroundColor: palette.emeraldSoft }]}>
              <Ionicons name="book" size={20} color={palette.emeraldBright} />
            </View>
            <View style={styles.flex}>
              <AppText variant="heading">{lastReadSurah.nameUz} surasi</AppText>
              <AppText variant="caption" tone="muted">
                {lastRead.ayah}-oyatdan davom eting · {lastReadSurah.ayahCount} oyat
              </AppText>
            </View>
            <ArabicText size={20} quran tone="gold" center={false}>
              {lastReadSurah.nameAr}
            </ArabicText>
          </Card>
        </>
      ) : null}

      <SectionTitle title="Kun oyati" action="O'qish" onAction={go(`/surah/${dailyAyah.ref.surah}?ayah=${dailyAyah.ref.from}`)} />
      <Card raised>
        <ArabicText quran size={24}>
          {dailyAyah.arabic}
        </ArabicText>
        <AppText tone="muted" style={styles.ayahTranslation}>
          {toScript(dailyAyah.translation, settings.script)}
        </AppText>
        <AppText variant="caption" tone="gold" style={styles.ref}>
          {dailyAyah.surah?.nameUz} surasi, {dailyAyah.ref.from}
          {dailyAyah.ref.to ? `–${dailyAyah.ref.to}` : ''}-oyat
        </AppText>
      </Card>

      {dailyDua ? (
        <>
          <SectionTitle title="Kun duosi" action="Barchasi" onAction={go('/duas')} />
          <Card onPress={go(`/dua/${dailyDua.id}`)}>
            <AppText variant="label" tone="gold" style={styles.duaTitle}>
              {dailyDua.title}
            </AppText>
            <ArabicText size={22}>{dailyDua.arabic}</ArabicText>
            <AppText tone="muted" variant="caption" style={styles.ayahTranslation}>
              {dailyDua.meaning}
            </AppText>
          </Card>
        </>
      ) : null}

      <SectionTitle title="Sizning natijangiz" />
      <View style={styles.statsRow}>
        <StatTile icon="flame" value={streak} label="kun ketma-ket" tint="#E8774A" />
        <StatTile icon="today" value={todayCount} label="bugungi zikr" tint={palette.emeraldBright} />
        <StatTile icon="infinite" value={stats.totalDhikr} label="jami zikr" tint={palette.gold} />
      </View>
    </Screen>
  );
}

function StatTile({ icon, value, label, tint }: { icon: IconName; value: number; label: string; tint: string }) {
  const palette = usePalette();
  return (
    <View style={[styles.stat, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <Ionicons name={icon} size={18} color={tint} />
      <AppText variant="title" style={styles.statValue}>
        {value.toLocaleString('ru-RU')}
      </AppText>
      <AppText variant="caption" tone="muted" center>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.md, marginBottom: SPACE.lg },
  greeting: { marginTop: 2, marginBottom: 2 },
  avatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  heroWrap: { borderRadius: RADIUS.xl, overflow: 'hidden' },
  hero: { padding: SPACE.xl, paddingBottom: 64, borderRadius: RADIUS.xl, overflow: 'hidden' },
  heroHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  heroCaption: { color: '#EED9A0' },
  heroTitle: { color: '#FFFFFF', marginTop: SPACE.md },
  heroCountdown: { color: 'rgba(255,255,255,0.75)', fontVariant: ['tabular-nums'], fontSize: 15, marginTop: 2 },
  prayerRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACE.lg, gap: 4 },
  prayerCell: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: RADIUS.sm },
  prayerCellActive: { backgroundColor: 'rgba(238, 217, 160, 0.18)' },
  prayerLabel: { color: 'rgba(255,255,255,0.65)', fontSize: 11 },
  prayerLabelActive: { color: '#EED9A0' },
  prayerTime: { color: '#FFFFFF', fontVariant: ['tabular-nums'] },
  heroMosque: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: SPACE.xl, rowGap: SPACE.lg },
  gridItem: { width: '25%', alignItems: 'center', gap: 6 },
  gridIcon: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  featureWrap: { marginTop: SPACE.xl, borderRadius: RADIUS.xl, overflow: 'hidden' },
  carousel: { marginHorizontal: -SPACE.lg },
  carouselContent: { gap: SPACE.md, paddingHorizontal: SPACE.lg },
  feature: { flexDirection: 'row', alignItems: 'center', padding: SPACE.xl, gap: SPACE.lg },
  featureOverline: { color: '#FFE3B0' },
  featureTitle: { color: '#FFFFFF', marginTop: 4 },
  featureText: { color: 'rgba(255,255,255,0.85)', marginTop: 4 },
  featureCta: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  rowIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  ayahTranslation: { marginTop: SPACE.md },
  ref: { marginTop: SPACE.sm },
  duaTitle: { marginBottom: SPACE.sm },
  statsRow: { flexDirection: 'row', gap: SPACE.sm },
  stat: { flex: 1, alignItems: 'center', borderWidth: 1, borderRadius: RADIUS.lg, paddingVertical: SPACE.lg, gap: 2 },
  statValue: { fontVariant: ['tabular-nums'] },
});
