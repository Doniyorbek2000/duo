import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import { AppText, ArabicText } from '@/components/AppText';
import { duaArabic } from '@/components/DuaCard';
import { ProgressRing } from '@/components/ProgressRing';
import { Card, EmptyState, Header, IconButton, Screen } from '@/components/ui';
import { getCategory, getDuaById, getDuasByCategory } from '@/data/duas';
import { haptic } from '@/lib/haptics';
import { useAppStore } from '@/store/useAppStore';
import { FONTS, RADIUS, SPACE, usePalette } from '@/theme';

export default function DuaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dua = getDuaById(id ?? '');
  const palette = usePalette();
  const isFavorite = useAppStore((state) => state.favoriteDuas.includes(id ?? ''));
  const toggleFavorite = useAppStore((state) => state.toggleFavoriteDua);
  const recordDhikr = useAppStore((state) => state.recordDhikr);
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
  }, [id]);

  const siblings = useMemo(() => (dua ? getDuasByCategory(dua.category) : []), [dua]);
  const arabic = useMemo(() => (dua ? duaArabic(dua) : ''), [dua]);

  if (!dua) {
    return (
      <Screen>
        <Header title="Duo" />
        <EmptyState icon="alert-circle-outline" title="Duo topilmadi" message="Ro'yxatga qaytib, boshqasini tanlang." />
      </Screen>
    );
  }

  const target = dua.repeat ?? 1;
  const index = siblings.findIndex((item) => item.id === dua.id);
  const previous = index > 0 ? siblings[index - 1] : undefined;
  const next = index >= 0 && index < siblings.length - 1 ? siblings[index + 1] : undefined;
  const done = count >= target;
  const category = getCategory(dua.category);

  const onCount = () => {
    if (done) {
      setCount(0);
      haptic.selection();
      return;
    }
    const value = count + 1;
    setCount(value);
    recordDhikr(1);
    if (value >= target) haptic.success();
    else haptic.tap();
  };

  const onShare = () => {
    Share.share({
      message: `${dua.title}\n\n${arabic}\n\n${dua.transliteration}\n\n${dua.meaning}\n\nManba: ${dua.source}\n(Duo ilovasi)`,
    }).catch((error: unknown) => console.warn('[duo] share failed', error));
  };

  return (
    <Screen>
      <Header
        title={dua.title}
        subtitle={category?.title}
        right={
          <View style={styles.headerActions}>
            <IconButton icon="share-outline" accessibilityLabel="Ulashish" onPress={onShare} />
            <IconButton
              icon={isFavorite ? 'heart' : 'heart-outline'}
              tone={isFavorite ? palette.danger : undefined}
              accessibilityLabel="Sevimlilarga qo'shish"
              onPress={() => toggleFavorite(dua.id)}
            />
          </View>
        }
      />

      <Card raised style={styles.arabicCard}>
        <ArabicText size={28} quran={Boolean(dua.quran)}>
          {arabic}
        </ArabicText>
      </Card>

      <View style={styles.block}>
        <AppText variant="overline" tone="gold">
          O'qilishi
        </AppText>
        <AppText style={styles.translit}>{dua.transliteration}</AppText>
      </View>

      <View style={styles.block}>
        <AppText variant="overline" tone="gold">
          Ma'nosi
        </AppText>
        <AppText>{dua.meaning}</AppText>
      </View>

      {dua.note ? (
        <View style={[styles.note, { backgroundColor: palette.emeraldSoft, borderColor: palette.emerald }]}>
          <Ionicons name="sparkles" size={16} color={palette.emeraldBright} />
          <AppText variant="caption" style={styles.flex}>
            {dua.note}
          </AppText>
        </View>
      ) : null}

      <AppText variant="caption" tone="faint" style={styles.source}>
        Manba: {dua.source}
      </AppText>

      <View style={styles.counter}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Sanash, ${count} / ${target}`}
          onPress={onCount}
          style={({ pressed }) => [pressed && { transform: [{ scale: 0.97 }] }]}
        >
          <ProgressRing size={168} stroke={10} progress={count / target} color={done ? palette.gold : palette.emeraldBright}>
            {done ? (
              <>
                <Ionicons name="checkmark-circle" size={34} color={palette.gold} />
                <AppText variant="heading" tone="gold">
                  MashaAlloh!
                </AppText>
                <AppText variant="caption" tone="muted">
                  qayta boshlash
                </AppText>
              </>
            ) : (
              <>
                <AppText style={[styles.count, { color: palette.text }]}>{count}</AppText>
                <AppText variant="caption" tone="muted">
                  {target} dan · bosing
                </AppText>
              </>
            )}
          </ProgressRing>
        </Pressable>
      </View>

      <View style={styles.nav}>
        {previous ? (
          <Pressable
            style={[styles.navButton, { borderColor: palette.border }]}
            onPress={() => router.replace(`/dua/${previous.id}`)}
            accessibilityLabel="Oldingi duo"
          >
            <Ionicons name="arrow-back" size={16} color={palette.text} />
            <AppText variant="label" numberOfLines={1} style={styles.navLabel}>
              {previous.title}
            </AppText>
          </Pressable>
        ) : (
          <View style={styles.flex} />
        )}
        {next ? (
          <Pressable
            style={[styles.navButton, styles.navRight, { borderColor: palette.border }]}
            onPress={() => router.replace(`/dua/${next.id}`)}
            accessibilityLabel="Keyingi duo"
          >
            <AppText variant="label" numberOfLines={1} style={styles.navLabel}>
              {next.title}
            </AppText>
            <Ionicons name="arrow-forward" size={16} color={palette.text} />
          </Pressable>
        ) : (
          <View style={styles.flex} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerActions: { flexDirection: 'row', gap: SPACE.sm },
  arabicCard: { paddingVertical: SPACE.xl },
  block: { marginTop: SPACE.xl, gap: SPACE.sm },
  translit: { fontFamily: FONTS.uiMedium, fontStyle: 'italic' },
  note: { flexDirection: 'row', gap: SPACE.sm, padding: SPACE.md, borderRadius: RADIUS.md, borderWidth: 1, marginTop: SPACE.xl },
  source: { marginTop: SPACE.md },
  counter: { alignItems: 'center', marginTop: SPACE.xxl },
  count: { fontFamily: FONTS.display, fontSize: 52, lineHeight: 60 },
  nav: { flexDirection: 'row', gap: SPACE.sm, marginTop: SPACE.xxl },
  navButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  navRight: { justifyContent: 'flex-end' },
  navLabel: { flexShrink: 1 },
});
