import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, ArabicText } from '@/components/AppText';
import { getCategory } from '@/data/duas';
import { arabicForRef } from '@/data/quran';
import type { Dua } from '@/data/types';
import { haptic } from '@/lib/haptics';
import { useAppStore } from '@/store/useAppStore';
import { RADIUS, SPACE, usePalette } from '@/theme';

export function duaArabic(dua: Dua): string {
  if (dua.arabic) return dua.arabic;
  if (dua.quran) return arabicForRef(dua.quran);
  return '';
}

export const DuaCard = memo(function DuaCard({ dua, showCategory = false }: { dua: Dua; showCategory?: boolean }) {
  const palette = usePalette();
  const isFavorite = useAppStore((state) => state.favoriteDuas.includes(dua.id));
  const toggleFavorite = useAppStore((state) => state.toggleFavoriteDua);
  const arabic = useMemo(() => duaArabic(dua), [dua]);
  const category = showCategory ? getCategory(dua.category) : undefined;
  const preview = arabic.length > 220 ? `${arabic.slice(0, 220)}…` : arabic;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dua.title}
      onPress={() => {
        haptic.selection();
        router.push(`/dua/${dua.id}`);
      }}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.header}>
        <View style={styles.flex}>
          {category ? (
            <AppText variant="overline" style={{ color: category.tint }}>
              {category.title}
            </AppText>
          ) : null}
          <AppText variant="heading">{dua.title}</AppText>
        </View>
        {dua.repeat && dua.repeat > 1 ? (
          <View style={[styles.repeat, { backgroundColor: palette.emeraldSoft }]}>
            <AppText variant="caption" tone="emerald">
              ×{dua.repeat}
            </AppText>
          </View>
        ) : null}
        <Pressable
          hitSlop={10}
          accessibilityLabel={isFavorite ? "Saqlanganlardan o'chirish" : 'Saqlash'}
          onPress={() => {
            haptic.tap();
            toggleFavorite(dua.id);
          }}
        >
          <Ionicons name={isFavorite ? 'heart' : 'heart-outline'} size={22} color={isFavorite ? palette.danger : palette.textFaint} />
        </Pressable>
      </View>
      <ArabicText size={22} quran={Boolean(dua.quran)} style={styles.arabic}>
        {preview}
      </ArabicText>
      <AppText variant="caption" tone="muted" numberOfLines={3}>
        {dua.meaning}
      </AppText>
      <AppText variant="caption" tone="gold" style={styles.source}>
        {dua.source}
      </AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { borderRadius: RADIUS.lg, borderWidth: 1, padding: SPACE.lg, marginBottom: SPACE.md },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  repeat: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: RADIUS.pill },
  arabic: { marginVertical: SPACE.md },
  source: { marginTop: SPACE.sm },
});
