import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Lanterns } from '@/components/Decor';
import { Card, Screen, SectionTitle, type IconName } from '@/components/ui';
import { DIVINE_NAMES } from '@/data/names';
import { computeStreak } from '@/lib/dates';
import { haptic } from '@/lib/haptics';
import { useAppStore, useTodayCount } from '@/store/useAppStore';
import { RADIUS, SPACE, usePalette } from '@/theme';

interface Entry {
  label: string;
  hint: string;
  icon: IconName;
  tint: string;
  href: Href;
}

const SECTIONS: { title: string; entries: Entry[] }[] = [
  {
    title: 'Zikr va tafakkur',
    entries: [
      { label: 'Zikr sayohatlari', hint: "Har bir zikr manzarani o'zgartiradi", icon: 'sparkles', tint: '#F3D27A', href: '/journey' },
      { label: "Istig'for va tavba", hint: "12 ta istig'for duosi", icon: 'flame', tint: '#E8774A', href: '/istighfar' },
      { label: 'Allohning 99 ismi', hint: "G'ildirak va sukunat o'lchagichi", icon: 'aperture', tint: '#E8CD8A', href: '/names' },
    ],
  },
  {
    title: "Bilim va ibodat",
    entries: [
      { label: 'Islomiy viktorina', hint: 'Bilimingizni sinang', icon: 'trophy', tint: '#B98AE8', href: '/quiz' },
      { label: 'Namoz vaqtlari', hint: "Shahar, usul, qibla yo'nalishi", icon: 'time', tint: '#4FC1C9', href: '/prayer' },
      { label: 'Saqlanganlar', hint: 'Oyatlar va sevimli duolar', icon: 'bookmark', tint: '#E07A8B', href: '/saved' },
    ],
  },
  {
    title: 'Ilova',
    entries: [{ label: 'Sozlamalar', hint: "Mavzu, yozuv, qori, tasbeh toshi", icon: 'settings', tint: '#AEBBB3', href: '/settings' }],
  },
];

export default function MoreScreen() {
  const palette = usePalette();
  const stats = useAppStore((state) => state.stats);
  const todayCount = useTodayCount();
  const streak = computeStreak(stats.daily);
  const nameOfDay = DIVINE_NAMES[new Date().getDate() % DIVINE_NAMES.length];

  return (
    <Screen>
      <LinearGradient colors={['#0F4A35', '#0A3326', '#06211A']} style={styles.hero}>
        <View style={styles.lanterns}>
          <Lanterns height={80} />
        </View>
        <AppText variant="overline" style={styles.heroOverline}>
          Sizning yo'lingiz
        </AppText>
        <View style={styles.heroStats}>
          <HeroStat value={streak} label="kun ketma-ket" />
          <HeroStat value={todayCount} label="bugun" />
          <HeroStat value={stats.journeysCompleted} label="sayohat" />
        </View>
        {nameOfDay ? (
          <Pressable accessibilityRole="button" onPress={() => router.push('/names')} style={styles.nameOfDay}>
            <Ionicons name="sparkles" size={14} color="#F3D27A" />
            <AppText variant="caption" style={styles.nameText} numberOfLines={1}>
              Kun ismi: {nameOfDay.transliteration} — {nameOfDay.meaning}
            </AppText>
          </Pressable>
        ) : null}
      </LinearGradient>

      {SECTIONS.map((section) => (
        <View key={section.title}>
          <SectionTitle title={section.title} />
          <Card style={styles.group}>
            {section.entries.map((entry, index) => (
              <Pressable
                key={entry.label}
                accessibilityRole="button"
                accessibilityLabel={entry.label}
                onPress={() => {
                  haptic.selection();
                  router.push(entry.href);
                }}
                style={({ pressed }) => [
                  styles.row,
                  index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <View style={[styles.icon, { backgroundColor: `${entry.tint}22` }]}>
                  <Ionicons name={entry.icon} size={20} color={entry.tint} />
                </View>
                <View style={styles.flex}>
                  <AppText variant="bodyStrong">{entry.label}</AppText>
                  <AppText variant="caption" tone="muted">
                    {entry.hint}
                  </AppText>
                </View>
                <Ionicons name="chevron-forward" size={18} color={palette.textFaint} />
              </Pressable>
            ))}
          </Card>
        </View>
      ))}
    </Screen>
  );
}

function HeroStat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.heroStat}>
      <AppText variant="title" style={styles.white}>
        {value.toLocaleString('ru-RU')}
      </AppText>
      <AppText variant="caption" style={styles.heroMuted}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  white: { color: '#FFFFFF' },
  hero: { borderRadius: RADIUS.xl, padding: SPACE.xl, paddingTop: 70, gap: SPACE.md, overflow: 'hidden' },
  lanterns: { position: 'absolute', top: 0, left: 0, right: 0 },
  heroOverline: { color: '#F3D27A' },
  heroStats: { flexDirection: 'row' },
  heroStat: { flex: 1, gap: 2 },
  heroMuted: { color: 'rgba(255,255,255,0.75)' },
  nameOfDay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  nameText: { color: '#FFFFFF', flex: 1 },
  group: { paddingVertical: SPACE.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, paddingVertical: SPACE.md },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
