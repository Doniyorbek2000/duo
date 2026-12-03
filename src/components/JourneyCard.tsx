import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { AppText } from '@/components/AppText';
import { totalCount, type Journey } from '@/data/journeys';
import { haptic } from '@/lib/haptics';
import { useAppStore } from '@/store/useAppStore';
import { RADIUS, SPACE } from '@/theme';

export function JourneyCard({ journey, compact = false, style }: { journey: Journey; compact?: boolean; style?: StyleProp<ViewStyle> }) {
  const completed = useAppStore((state) => state.stats.journeyLog[journey.id] ?? 0);
  const recipe = journey.phases.map((phase) => phase.count).join(' · ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${journey.title}. ${journey.subtitle}`}
      onPress={() => {
        haptic.selection();
        router.push(`/journey/${journey.id}`);
      }}
      style={({ pressed }) => [styles.wrap, compact && styles.compactWrap, style, pressed && styles.pressed]}
    >
      <LinearGradient colors={journey.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.card, compact && styles.compactCard]}>
        <View style={styles.topRow}>
          <View style={styles.icon}>
            <Ionicons name={journey.icon} size={compact ? 20 : 24} color="#FFFFFF" />
          </View>
          {completed > 0 ? (
            <View style={styles.badge}>
              <Ionicons name="checkmark-circle" size={13} color="#FFFFFF" />
              <AppText variant="caption" style={styles.white}>
                {completed}
              </AppText>
            </View>
          ) : null}
        </View>
        <View style={styles.body}>
          <AppText variant={compact ? 'heading' : 'title'} style={styles.white} numberOfLines={1}>
            {journey.title}
          </AppText>
          <AppText variant="caption" style={styles.soft} numberOfLines={compact ? 2 : 3}>
            {journey.subtitle}
          </AppText>
        </View>
        <View style={styles.footer}>
          <AppText variant="label" style={styles.white}>
            {totalCount(journey)} zikr
          </AppText>
          {!compact ? (
            <AppText variant="caption" style={styles.soft}>
              {recipe}
            </AppText>
          ) : null}
          <View style={styles.play}>
            <Ionicons name="play" size={14} color="#1C1608" />
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: RADIUS.xl, overflow: 'hidden' },
  compactWrap: { width: 210 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.985 }] },
  card: { padding: SPACE.xl, gap: SPACE.md, minHeight: 190 },
  compactCard: { padding: SPACE.lg, minHeight: 200 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  body: { flex: 1, gap: 4 },
  white: { color: '#FFFFFF' },
  soft: { color: 'rgba(255,255,255,0.82)' },
  footer: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  play: {
    marginLeft: 'auto',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F3D27A',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
