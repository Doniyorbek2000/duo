import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, ArabicText } from '@/components/AppText';
import { DuaCard } from '@/components/DuaCard';
import { Card, Chip, EmptyState, Header, IconButton, Screen } from '@/components/ui';
import { getDuaById } from '@/data/duas';
import { getAyahRange, getSurah } from '@/data/quran';
import type { Dua } from '@/data/types';
import { stripNotes } from '@/lib/commentary';
import { haptic } from '@/lib/haptics';
import { toScript } from '@/lib/translit';
import { useAppStore, type AyahPointer } from '@/store/useAppStore';
import { SPACE, usePalette } from '@/theme';

type Tab = 'ayahs' | 'duas';

function formatSavedAt(timestamp: number): string {
  const date = new Date(timestamp);
  return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}.${date.getFullYear()}`;
}

function BookmarkCard({ bookmark }: { bookmark: AyahPointer }) {
  const palette = usePalette();
  const script = useAppStore((state) => state.settings.script);
  const toggleBookmark = useAppStore((state) => state.toggleBookmark);
  const surah = getSurah(bookmark.surah);
  const ayah = getAyahRange({ surah: bookmark.surah, from: bookmark.ayah })[0];
  if (!surah || !ayah) return null;
  return (
    <Card
      onPress={() => router.push(`/surah/${bookmark.surah}?ayah=${bookmark.ayah}`)}
      accessibilityLabel={`${surah.nameUz} surasi, ${bookmark.ayah}-oyat`}
      style={styles.card}
    >
      <View style={styles.cardHead}>
        <View style={[styles.ref, { backgroundColor: palette.emeraldSoft }]}>
          <AppText variant="label" tone="emerald">
            {bookmark.surah}:{bookmark.ayah}
          </AppText>
        </View>
        <View style={styles.flex}>
          <AppText variant="bodyStrong">{surah.nameUz} surasi</AppText>
          <AppText variant="caption" tone="faint">
            Saqlangan: {formatSavedAt(bookmark.at)}
          </AppText>
        </View>
        <IconButton
          icon="bookmark"
          active
          accessibilityLabel="Saqlanganlardan olib tashlash"
          size={36}
          onPress={() => toggleBookmark(bookmark.surah, bookmark.ayah)}
        />
      </View>
      <ArabicText size={22} quran numberOfLines={3}>
        {ayah.arabic}
      </ArabicText>
      <AppText tone="muted" numberOfLines={3}>
        {toScript(stripNotes(ayah.translationCyrillic), script)}
      </AppText>
    </Card>
  );
}

export default function SavedScreen() {
  const palette = usePalette();
  const bookmarks = useAppStore((state) => state.bookmarks);
  const favoriteIds = useAppStore((state) => state.favoriteDuas);
  const [tab, setTab] = useState<Tab>('ayahs');
  const favorites = useMemo(
    () => favoriteIds.map((id) => getDuaById(id)).filter((dua): dua is Dua => dua !== undefined),
    [favoriteIds],
  );

  return (
    <Screen>
      <Header title="Saqlanganlar" subtitle={`${bookmarks.length} oyat · ${favorites.length} duo`} />
      <View style={styles.tabs}>
        <Chip label={`Oyatlar · ${bookmarks.length}`} icon="book" selected={tab === 'ayahs'} onPress={() => setTab('ayahs')} />
        <Chip label={`Duolar · ${favorites.length}`} icon="heart" selected={tab === 'duas'} onPress={() => setTab('duas')} />
      </View>

      {tab === 'ayahs' ? (
        bookmarks.length === 0 ? (
          <>
            <EmptyState icon="bookmark-outline" title="Hali oyat saqlanmagan" message="Qur'on o'qiyotganda oyat yonidagi belgini bosing — u shu yerda paydo bo'ladi." />
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                haptic.selection();
                router.push('/quran');
              }}
              style={[styles.link, { borderColor: palette.borderStrong }]}
            >
              <Ionicons name="book" size={16} color={palette.gold} />
              <AppText variant="label" tone="gold">
                Qur'onni ochish
              </AppText>
            </Pressable>
          </>
        ) : (
          <View style={styles.list}>
            {bookmarks.map((bookmark) => (
              <BookmarkCard key={`${bookmark.surah}:${bookmark.ayah}`} bookmark={bookmark} />
            ))}
          </View>
        )
      ) : favorites.length === 0 ? (
        <>
          <EmptyState icon="heart-outline" title="Sevimli duolar yo'q" message="Duo kartochkasidagi yurakchani bosib, uni sevimlilarga qo'shing." />
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              haptic.selection();
              router.push('/duas');
            }}
            style={[styles.link, { borderColor: palette.borderStrong }]}
          >
            <Ionicons name="hand-left" size={16} color={palette.gold} />
            <AppText variant="label" tone="gold">
              Duolarni ochish
            </AppText>
          </Pressable>
        </>
      ) : (
        <View>
          {favorites.map((dua) => (
            <DuaCard key={dua.id} dua={dua} showCategory />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabs: { flexDirection: 'row', gap: SPACE.sm, marginBottom: SPACE.lg },
  list: { gap: SPACE.md },
  card: { gap: SPACE.sm },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  ref: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
});
