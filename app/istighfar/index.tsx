import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, ArabicText } from '@/components/AppText';
import { Header, Screen, SectionTitle } from '@/components/ui';
import { ISTIGHFAR } from '@/data/istighfar';
import { getJourney } from '@/data/journeys';
import { JourneyCard } from '@/components/JourneyCard';
import { haptic } from '@/lib/haptics';
import { useAppStore } from '@/store/useAppStore';
import { RADIUS, SPACE, usePalette } from '@/theme';

export default function IstighfarListScreen() {
  const palette = usePalette();
  const journeyLog = useAppStore((state) => state.stats.journeyLog);
  const heartJourney = getJourney('qalb-sayqali');

  return (
    <Screen>
      <Header title="Istig'for va tavba" subtitle={`${ISTIGHFAR.length} ta duo · interaktiv sayohat`} />

      <LinearGradient colors={['#4A1608', '#8A3A1A', '#1E6B50']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <ArabicText size={24} quran style={styles.heroArabic}>
          فَقُلْتُ اسْتَغْفِرُوا رَبَّكُمْ إِنَّهُ كَانَ غَفَّارًا
        </ArabicText>
        <AppText style={styles.heroText}>«Robbingizdan mag'firat so'rang, albatta U o'ta mag'firatli Zotdir»</AppText>
        <AppText variant="caption" style={styles.heroSource}>
          Nuh surasi, 10-oyat
        </AppText>
      </LinearGradient>

      {heartJourney ? (
        <>
          <SectionTitle title="Qalbni poklash" />
          <JourneyCard journey={heartJourney} />
        </>
      ) : null}

      <SectionTitle title="Istig'for duolari" />
      <View style={styles.list}>
        {ISTIGHFAR.map((formula) => {
          const done = journeyLog[`istighfar-${formula.id}`] ?? 0;
          return (
            <Pressable
              key={formula.id}
              accessibilityRole="button"
              accessibilityLabel={`${formula.title}, ${formula.target} marta`}
              onPress={() => {
                haptic.selection();
                router.push(`/istighfar/${formula.id}`);
              }}
              style={({ pressed }) => [
                styles.card,
                { backgroundColor: palette.surface, borderColor: palette.border },
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.cardTop}>
                <View style={[styles.target, { backgroundColor: palette.emeraldSoft, borderColor: palette.emerald }]}>
                  <AppText variant="label" tone="emerald">
                    {formula.target}×
                  </AppText>
                </View>
                <AppText variant="heading" style={styles.flex} numberOfLines={1}>
                  {formula.title}
                </AppText>
                {done > 0 ? (
                  <View style={styles.done}>
                    <Ionicons name="checkmark-circle" size={16} color={palette.success} />
                    <AppText variant="caption" tone="muted">
                      {done}
                    </AppText>
                  </View>
                ) : null}
              </View>
              <ArabicText size={formula.arabic.length > 140 ? 19 : 23} numberOfLines={formula.arabic.length > 140 ? 3 : undefined}>
                {formula.arabic}
              </ArabicText>
              <AppText variant="bodyStrong" numberOfLines={2}>
                {formula.transliteration}
              </AppText>
              <AppText variant="caption" tone="muted" numberOfLines={2}>
                {formula.meaning}
              </AppText>
              <View style={styles.cardBottom}>
                <AppText variant="caption" tone="gold" style={styles.flex} numberOfLines={1}>
                  {formula.source}
                </AppText>
                <View style={[styles.start, { backgroundColor: palette.gold }]}>
                  <Ionicons name="water" size={14} color={palette.onGold} />
                  <AppText variant="label" tone="onGold">
                    Boshlash
                  </AppText>
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { borderRadius: RADIUS.xl, padding: SPACE.xl, gap: SPACE.sm },
  heroArabic: { color: '#FFFFFF' },
  heroText: { color: '#FFFFFF', textAlign: 'center' },
  heroSource: { color: '#FFE3B0', textAlign: 'center' },
  list: { gap: SPACE.md },
  card: { borderRadius: RADIUS.lg, borderWidth: 1, padding: SPACE.lg, gap: SPACE.sm },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  target: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: RADIUS.pill, borderWidth: 1 },
  done: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  cardBottom: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, marginTop: SPACE.xs },
  start: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 7, borderRadius: RADIUS.pill },
});
