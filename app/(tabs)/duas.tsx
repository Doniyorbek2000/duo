import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { DuaCard } from '@/components/DuaCard';
import { Screen, SectionTitle, type IconName } from '@/components/ui';
import { DUAS, DUA_CATEGORIES } from '@/data/duas';
import { ISTIGHFAR } from '@/data/istighfar';
import { normalizeQuery } from '@/data/quran';
import { haptic } from '@/lib/haptics';
import { useLayout } from '@/lib/useLayout';
import { useAppStore } from '@/store/useAppStore';
import { FONTS, RADIUS, SPACE, usePalette } from '@/theme';

export default function DuasScreen() {
  const palette = usePalette();
  const { isTablet } = useLayout();
  const [query, setQuery] = useState('');
  const favoriteIds = useAppStore((state) => state.favoriteDuas);

  const results = useMemo(() => {
    const needle = normalizeQuery(query.trim());
    if (!needle) return [];
    return DUAS.filter((dua) =>
      [dua.title, dua.meaning, dua.transliteration, dua.source].some((field) => normalizeQuery(field).includes(needle)),
    );
  }, [query]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const dua of DUAS) map.set(dua.category, (map.get(dua.category) ?? 0) + 1);
    return map;
  }, []);

  const favorites = useMemo(() => DUAS.filter((dua) => favoriteIds.includes(dua.id)), [favoriteIds]);

  return (
    <Screen>
      <AppText variant="overline" tone="gold">
        Hisnul muslim
      </AppText>
      <AppText variant="display" style={styles.title}>
        Duolar
      </AppText>
      <AppText variant="caption" tone="muted">
        {DUAS.length} ta sahih duo va zikr · {ISTIGHFAR.length} ta istig'for · manbalari bilan
      </AppText>

      <View style={[styles.search, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Ionicons name="search" size={18} color={palette.textFaint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Duo qidirish: safar, uyqu, shifo…"
          placeholderTextColor={palette.textFaint}
          style={[styles.input, { color: palette.text }]}
          autoCorrect={false}
          autoCapitalize="none"
          accessibilityLabel="Duo qidirish"
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Tozalash">
            <Ionicons name="close-circle" size={18} color={palette.textFaint} />
          </Pressable>
        ) : null}
      </View>

      {query.trim() ? (
        <>
          <SectionTitle title={`Natijalar · ${results.length}`} />
          {results.length === 0 ? (
            <AppText tone="muted" center style={styles.empty}>
              Hech narsa topilmadi. Boshqa so'z bilan urinib ko'ring.
            </AppText>
          ) : (
            results.map((dua) => <DuaCard key={dua.id} dua={dua} showCategory />)
          )}
        </>
      ) : (
        <>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              haptic.selection();
              router.push('/istighfar');
            }}
            style={[styles.istighfar, { backgroundColor: '#3A1A10', borderColor: '#8A3A1A' }]}
          >
            <View style={styles.istighfarIcon}>
              <Ionicons name="flame" size={24} color="#FFB36B" />
            </View>
            <View style={styles.flex}>
              <AppText variant="heading" style={styles.light}>
                Istig'for va tavba
              </AppText>
              <AppText variant="caption" style={styles.lightMuted}>
                Sayyidul istig'for, payg'ambarlar tavbasi — interaktiv sayohat
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#FFB36B" />
          </Pressable>

          <SectionTitle title="Bo'limlar" />
          <View style={styles.grid}>
            {DUA_CATEGORIES.map((category) => (
              <Pressable
                key={category.id}
                accessibilityRole="button"
                accessibilityLabel={category.title}
                onPress={() => {
                  haptic.selection();
                  router.push(`/duas/${category.id}`);
                }}
                style={({ pressed }) => [
                  styles.tile,
                  isTablet && styles.tileTablet,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                  pressed && { opacity: 0.85 },
                ]}
              >
                <View style={[styles.tileIcon, { backgroundColor: `${category.tint}1F` }]}>
                  <Ionicons name={category.icon as IconName} size={20} color={category.tint} />
                </View>
                <AppText variant="bodyStrong" numberOfLines={1}>
                  {category.title}
                </AppText>
                <AppText variant="caption" tone="muted" numberOfLines={1}>
                  {category.subtitle}
                </AppText>
                <AppText variant="caption" tone="faint" style={styles.count}>
                  {counts.get(category.id) ?? 0} ta
                </AppText>
              </Pressable>
            ))}
          </View>

          {favorites.length > 0 ? (
            <>
              <SectionTitle title="Sevimlilar" />
              {favorites.map((dua) => (
                <DuaCard key={dua.id} dua={dua} showCategory />
              ))}
            </>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  title: { marginTop: 2, marginBottom: 4 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACE.lg,
    marginTop: SPACE.lg,
    height: 48,
  },
  input: { flex: 1, fontFamily: FONTS.uiMedium, fontSize: 15, height: 48 },
  istighfar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    padding: SPACE.lg,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    marginTop: SPACE.lg,
  },
  istighfarIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255, 140, 60, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  light: { color: '#FFF3E6' },
  lightMuted: { color: 'rgba(255, 230, 205, 0.75)' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: SPACE.md },
  tileTablet: { width: '32.3%' },
  tile: { width: '48.5%', borderRadius: RADIUS.lg, borderWidth: 1, padding: SPACE.md, gap: 2 },
  tileIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: SPACE.sm },
  count: { marginTop: 4 },
  empty: { marginTop: 24 },
});
