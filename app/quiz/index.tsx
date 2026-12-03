import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Lanterns, MosqueSilhouette, StarField } from '@/components/Decor';
import { Header, Screen, SectionTitle, type IconName } from '@/components/ui';
import { QUIZ_QUESTIONS, QUIZ_TOPICS, countByTopic, type QuizTopic } from '@/data/quiz';
import { haptic } from '@/lib/haptics';
import { useAppStore } from '@/store/useAppStore';
import { RADIUS, SPACE, usePalette } from '@/theme';

const TOPIC_ICONS: Record<QuizTopic, { icon: IconName; tint: string }> = {
  quran: { icon: 'book', tint: '#D9B45A' },
  anbiyo: { icon: 'people', tint: '#35B387' },
  sira: { icon: 'moon', tint: '#8FB5F0' },
  ibodat: { icon: 'hand-left', tint: '#E8774A' },
  aqida: { icon: 'shield-checkmark', tint: '#B98AE8' },
  tarix: { icon: 'library', tint: '#4FC1C9' },
};

export default function QuizHomeScreen() {
  const palette = usePalette();
  const played = useAppStore((state) => state.stats.quizPlayed);
  const best = useAppStore((state) => state.stats.quizBest);

  const start = (params: { style: 'lantern' | 'mosque'; topic?: QuizTopic }) => {
    haptic.tap();
    router.push({ pathname: '/quiz/play', params });
  };

  return (
    <Screen>
      <Header title="Islomiy viktorina" subtitle={`${QUIZ_QUESTIONS.length} ta savol · 6 mavzu`} />

      <Pressable accessibilityRole="button" onPress={() => start({ style: 'lantern' })} style={({ pressed }) => [styles.heroWrap, pressed && styles.pressed]}>
        <LinearGradient colors={['#0F4A35', '#0A3326', '#06211A']} style={styles.hero}>
          <StarField count={26} seed={5} opacity={0.7} />
          <View style={styles.lanterns}>
            <Lanterns height={96} />
          </View>
          <View style={styles.heroBody}>
            <AppText variant="overline" style={styles.heroOverline}>
              Tezkor o'yin
            </AppText>
            <AppText variant="display" style={styles.white}>
              Bilimingizni sinang
            </AppText>
            <AppText style={styles.heroText}>10 ta aralash savol · har biriga 20 soniya</AppText>
            <View style={styles.heroCta}>
              <Ionicons name="play" size={16} color="#1C1608" />
              <AppText variant="bodyStrong" style={styles.dark}>
                Boshlash
              </AppText>
            </View>
          </View>
        </LinearGradient>
      </Pressable>

      <View style={styles.stats}>
        <View style={[styles.stat, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Ionicons name="game-controller" size={18} color={palette.emeraldBright} />
          <AppText variant="title">{played}</AppText>
          <AppText variant="caption" tone="muted">
            o'yin o'ynalgan
          </AppText>
        </View>
        <View style={[styles.stat, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Ionicons name="trophy" size={18} color={palette.gold} />
          <AppText variant="title">{best}/10</AppText>
          <AppText variant="caption" tone="muted">
            eng yaxshi natija
          </AppText>
        </View>
      </View>

      <SectionTitle title="Mavzular bo'yicha" />
      <View style={styles.grid}>
        {QUIZ_TOPICS.map((topic) => {
          const meta = TOPIC_ICONS[topic.id];
          return (
            <Pressable
              key={topic.id}
              accessibilityRole="button"
              accessibilityLabel={topic.title}
              onPress={() => start({ style: 'mosque', topic: topic.id })}
              style={({ pressed }) => [styles.topic, { backgroundColor: palette.surface, borderColor: palette.border }, pressed && styles.pressed]}
            >
              <View style={[styles.topicIcon, { backgroundColor: `${meta.tint}22` }]}>
                <Ionicons name={meta.icon} size={20} color={meta.tint} />
              </View>
              <AppText variant="bodyStrong">{topic.title}</AppText>
              <AppText variant="caption" tone="muted" numberOfLines={1}>
                {topic.subtitle}
              </AppText>
              <AppText variant="caption" tone="faint">
                {countByTopic(topic.id)} savol
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footer}>
        <MosqueSilhouette height={70} opacity={0.6} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.9, transform: [{ scale: 0.985 }] },
  heroWrap: { borderRadius: RADIUS.xl, overflow: 'hidden' },
  hero: { minHeight: 250, justifyContent: 'flex-end' },
  lanterns: { position: 'absolute', top: 0, left: 0, right: 0 },
  heroBody: { padding: SPACE.xl, gap: 6 },
  heroOverline: { color: '#F3D27A' },
  white: { color: '#FFFFFF' },
  dark: { color: '#1C1608' },
  heroText: { color: 'rgba(255,255,255,0.82)' },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginTop: SPACE.sm,
    backgroundColor: '#F3D27A',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  stats: { flexDirection: 'row', gap: SPACE.md, marginTop: SPACE.lg },
  stat: { flex: 1, borderRadius: RADIUS.lg, borderWidth: 1, padding: SPACE.lg, gap: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.md },
  topic: { width: '47.5%', flexGrow: 1, borderRadius: RADIUS.lg, borderWidth: 1, padding: SPACE.lg, gap: 4 },
  topicIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  footer: { marginTop: SPACE.xl, marginHorizontal: -SPACE.lg },
});
