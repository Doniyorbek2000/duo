import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, ArabicText } from '@/components/AppText';
import { GeometricPattern, OrnamentBadge } from '@/components/Decor';
import { Chip } from '@/components/ui';
import { getSurah, JUZ_STARTS, searchSurahs } from '@/data/quran';
import type { SurahMeta } from '@/data/types';
import { haptic } from '@/lib/haptics';
import { CONTENT_MAX_WIDTH } from '@/lib/useLayout';
import { useAppStore } from '@/store/useAppStore';
import { FONTS, RADIUS, SPACE, usePalette } from '@/theme';

type Filter = 'all' | 'makka' | 'madina' | 'juz';
type JuzItem = (typeof JUZ_STARTS)[number];
type Row = { kind: 'surah'; surah: SurahMeta } | { kind: 'juz'; juz: JuzItem };

export default function QuranScreen() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const lastRead = useAppStore((state) => state.lastRead);

  const data = useMemo<Row[]>(() => {
    if (filter === 'juz') {
      const needle = query.trim();
      return JUZ_STARTS.filter((item) => !needle || String(item.juz) === needle || getSurah(item.surah)?.nameUz.toLowerCase().includes(needle.toLowerCase())).map(
        (juz) => ({ kind: 'juz', juz }),
      );
    }
    const found = searchSurahs(query);
    return (filter === 'all' ? found : found.filter((surah) => surah.revelation === filter)).map((surah) => ({ kind: 'surah', surah }));
  }, [query, filter]);

  const renderJuz = (item: JuzItem) => {
    const surah = getSurah(item.surah);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.juz}-pora`}
        onPress={() => {
          haptic.selection();
          router.push(`/surah/${item.surah}?ayah=${item.ayah}`);
        }}
        style={({ pressed }) => [styles.row, { borderBottomColor: palette.border }, pressed && { backgroundColor: palette.surface }]}
      >
        <OrnamentBadge size={42}>
          <AppText variant="label" tone="gold">
            {item.juz}
          </AppText>
        </OrnamentBadge>
        <View style={styles.rowText}>
          <AppText variant="heading">{item.juz}-pora</AppText>
          <AppText variant="caption" tone="muted">
            {surah?.nameUz ?? ''} surasi, {item.ayah}-oyatdan
          </AppText>
        </View>
        <ArabicText quran size={18} tone="gold" center={false} style={styles.arabicName}>
          {`الجزء ${item.juz.toLocaleString('ar-EG')}`}
        </ArabicText>
      </Pressable>
    );
  };

  const renderItem = ({ item: row }: { item: Row }) => {
    if (row.kind === 'juz') return renderJuz(row.juz);
    const item = row.surah;
    const isLast = lastRead?.surah === item.number;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.nameUz} surasi`}
        onPress={() => {
          haptic.selection();
          router.push(`/surah/${item.number}`);
        }}
        style={({ pressed }) => [
          styles.row,
          { borderBottomColor: palette.border },
          pressed && { backgroundColor: palette.surface },
        ]}
      >
        <OrnamentBadge size={42}>
          <AppText variant="label" tone="gold">
            {item.number}
          </AppText>
        </OrnamentBadge>
        <View style={styles.rowText}>
          <View style={styles.titleLine}>
            <AppText variant="heading">{item.nameUz}</AppText>
            {isLast ? <Ionicons name="bookmark" size={14} color={palette.emeraldBright} /> : null}
          </View>
          <AppText variant="caption" tone="muted">
            {item.meaningUz} · {item.ayahCount} oyat · {item.revelation === 'makka' ? 'Makkiy' : 'Madaniy'}
          </AppText>
        </View>
        <ArabicText quran size={20} tone="gold" center={false} style={styles.arabicName}>
          {item.nameAr}
        </ArabicText>
      </Pressable>
    );
  };

  return (
    <View style={[styles.flex, { backgroundColor: palette.background }]}>
      <GeometricPattern opacity={palette.mode === 'dark' ? 0.035 : 0.05} />
      <FlatList
        data={data}
        keyExtractor={(row) => (row.kind === 'surah' ? `s${row.surah.number}` : `j${row.juz.juz}`)}
        renderItem={renderItem}
        initialNumToRender={16}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + SPACE.sm }]}
        ListHeaderComponent={
          <View>
            <AppText variant="overline" tone="gold">
              Qur'oni Karim
            </AppText>
            <AppText variant="display" style={styles.title}>
              {filter === 'juz' ? '30 pora' : '114 sura'}
            </AppText>
            <AppText variant="caption" tone="muted">
              Arabcha matn, Shayx Muhammad Sodiq Muhammad Yusuf tarjimasi va izohlari, qorilar tilovati
            </AppText>
            <View style={[styles.search, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Ionicons name="search" size={18} color={palette.textFaint} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={filter === 'juz' ? 'Pora raqami yoki sura nomi' : 'Sura nomi yoki raqami'}
                placeholderTextColor={palette.textFaint}
                style={[styles.input, { color: palette.text }]}
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="search"
                accessibilityLabel="Sura qidirish"
              />
              {query ? (
                <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Tozalash">
                  <Ionicons name="close-circle" size={18} color={palette.textFaint} />
                </Pressable>
              ) : null}
            </View>
            <View style={styles.chips}>
              <Chip label="Barchasi" selected={filter === 'all'} onPress={() => setFilter('all')} />
              <Chip label="Makkiy" selected={filter === 'makka'} onPress={() => setFilter('makka')} />
              <Chip label="Madaniy" selected={filter === 'madina'} onPress={() => setFilter('madina')} />
              <Chip label="Poralar" icon="layers" selected={filter === 'juz'} onPress={() => setFilter('juz')} />
            </View>
          </View>
        }
        ListEmptyComponent={
          <AppText tone="muted" center style={styles.empty}>
            Hech narsa topilmadi
          </AppText>
        }
      />
    </View>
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
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm, marginTop: SPACE.md, marginBottom: SPACE.sm },
  content: { paddingBottom: SPACE.xxl, paddingHorizontal: SPACE.lg, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, paddingVertical: SPACE.md, borderBottomWidth: StyleSheet.hairlineWidth },
  rowText: { flex: 1, gap: 2 },
  titleLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  arabicName: { maxWidth: 130 },
  empty: { marginTop: 40 },
});
