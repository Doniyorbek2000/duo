import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, FlatList, Pressable, Share, StyleSheet, Text, View, type ListViewToken } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, ArabicText } from '@/components/AppText';
import { OrnamentBadge, StarField } from '@/components/Decor';
import { EmptyState, IconButton } from '@/components/ui';
import { BISMILLAH, getSurah, getSurahAyahs, needsBismillahHeader, type Ayah } from '@/data/quran';
import { getReciter } from '@/data/reciters';
import { splitCommentary } from '@/lib/commentary';
import { haptic } from '@/lib/haptics';
import { CONTENT_MAX_WIDTH } from '@/lib/useLayout';
import { toScript, type Script } from '@/lib/translit';
import { useAyahPlayer } from '@/lib/useAyahPlayer';
import { useAppStore } from '@/store/useAppStore';
import { FONTS, RADIUS, SPACE, usePalette, type Palette } from '@/theme';

interface AyahRowProps {
  ayah: Ayah;
  palette: Palette;
  script: Script;
  showTranslation: boolean;
  showCommentary: boolean;
  translationScale: number;
  isPlaying: boolean;
  isBookmarked: boolean;
  onPlay: (ayah: number) => void;
  onBookmark: (ayah: number) => void;
  onShare: (ayah: Ayah) => void;
}

const AyahRow = memo(function AyahRow({
  ayah,
  palette,
  script,
  showTranslation,
  showCommentary,
  translationScale,
  isPlaying,
  isBookmarked,
  onPlay,
  onBookmark,
  onShare,
}: AyahRowProps) {
  const segments = useMemo(
    () => splitCommentary(toScript(ayah.translationCyrillic, script)),
    [ayah.translationCyrillic, script],
  );
  const fontSize = 15 * translationScale;
  return (
    <View
      style={[
        styles.ayah,
        { borderBottomColor: palette.border },
        isPlaying && { backgroundColor: palette.emeraldSoft, borderRadius: RADIUS.lg },
      ]}
    >
      <View style={styles.ayahToolbar}>
        <OrnamentBadge size={36}>
          <AppText variant="caption" tone="gold">
            {ayah.number}
          </AppText>
        </OrnamentBadge>
        <View style={styles.ayahActions}>
          <Pressable hitSlop={8} onPress={() => onPlay(ayah.number)} accessibilityLabel={`${ayah.number}-oyatni tinglash`}>
            <Ionicons name={isPlaying ? 'volume-high' : 'play-circle-outline'} size={22} color={isPlaying ? palette.emeraldBright : palette.textMuted} />
          </Pressable>
          <Pressable hitSlop={8} onPress={() => onBookmark(ayah.number)} accessibilityLabel="Saqlash">
            <Ionicons name={isBookmarked ? 'bookmark' : 'bookmark-outline'} size={20} color={isBookmarked ? palette.gold : palette.textMuted} />
          </Pressable>
          <Pressable hitSlop={8} onPress={() => onShare(ayah)} accessibilityLabel="Ulashish">
            <Ionicons name="share-outline" size={20} color={palette.textMuted} />
          </Pressable>
        </View>
      </View>
      <ArabicText quran size={27} center={false} style={styles.arabic}>
        {ayah.arabic}
      </ArabicText>
      {showTranslation ? (
        <Text style={[styles.translation, { color: palette.text, fontSize, lineHeight: fontSize * 1.6 }]}>
          {segments
            .filter((segment) => showCommentary || !segment.isNote)
            .map((segment, index) =>
              segment.isNote ? (
                <Text key={index} style={[styles.note, { color: palette.textFaint, fontSize: fontSize * 0.9 }]}>
                  {segment.text}
                </Text>
              ) : (
                <Text key={index}>{segment.text}</Text>
              ),
            )}
        </Text>
      ) : null}
    </View>
  );
});

export default function SurahScreen() {
  const params = useLocalSearchParams<{ number: string; ayah?: string }>();
  const surahNumber = Number(params.number);
  const targetAyah = params.ayah ? Number(params.ayah) : undefined;
  const surah = getSurah(surahNumber);
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const settings = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const bookmarks = useAppStore((state) => state.bookmarks);
  const toggleBookmark = useAppStore((state) => state.toggleBookmark);
  const setLastRead = useAppStore((state) => state.setLastRead);
  const listRef = useRef<FlatList<Ayah>>(null);

  const ayahs = useMemo(() => (surah ? getSurahAyahs(surah.number) : []), [surah]);
  const player = useAyahPlayer(surahNumber, surah?.ayahCount ?? 0);
  const bookmarked = useMemo(
    () => new Set(bookmarks.filter((b) => b.surah === surahNumber).map((b) => b.ayah)),
    [bookmarks, surahNumber],
  );

  useEffect(() => {
    if (!targetAyah || targetAyah < 1 || targetAyah > ayahs.length) return;
    const id = setTimeout(() => {
      listRef.current?.scrollToIndex({ index: targetAyah - 1, animated: true, viewPosition: 0.1 });
    }, 350);
    return () => clearTimeout(id);
  }, [targetAyah, ayahs.length]);

  useEffect(() => {
    if (player.currentAyah === null) return;
    listRef.current?.scrollToIndex({ index: player.currentAyah - 1, animated: true, viewPosition: 0.2 });
  }, [player.currentAyah]);

  const onViewable = useRef(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const first = viewableItems.find((token) => token.isViewable)?.item as Ayah | undefined;
    if (first) setLastRead(first.surah, first.number);
  }).current;

  const onBookmark = useCallback(
    (ayah: number) => {
      haptic.tap();
      toggleBookmark(surahNumber, ayah);
    },
    [surahNumber, toggleBookmark],
  );

  const onShare = useCallback(
    (ayah: Ayah) => {
      const translation = toScript(ayah.translationCyrillic, settings.script);
      Share.share({
        message: `${ayah.arabic}\n\n${translation}\n\n— ${surah?.nameUz ?? ''} surasi, ${ayah.number}-oyat\n(Duo ilovasi)`,
      }).catch((error: unknown) => console.warn('[duo] share failed', error));
    },
    [settings.script, surah?.nameUz],
  );

  const onPlay = useCallback(
    (ayah: number) => {
      haptic.tap();
      if (player.currentAyah === ayah) player.toggle();
      else player.playAyah(ayah);
    },
    [player],
  );

  if (!surah) {
    return (
      <View style={[styles.flex, { backgroundColor: palette.background, paddingTop: insets.top }]}>
        <EmptyState icon="alert-circle-outline" title="Sura topilmadi" message="Iltimos, ro'yxatdan qaytadan tanlang." />
      </View>
    );
  }

  const reciter = getReciter(settings.reciterId);

  return (
    <View style={[styles.flex, { backgroundColor: palette.background }]}>
      <View style={[styles.topBar, { paddingTop: insets.top + 6, backgroundColor: palette.background, borderBottomColor: palette.border }]}>
        <IconButton icon="chevron-back" accessibilityLabel="Orqaga" onPress={() => (router.canGoBack() ? router.back() : router.replace('/quran'))} />
        <View style={styles.flex}>
          <AppText variant="heading" numberOfLines={1}>
            {surah.number}. {surah.nameUz}
          </AppText>
          <AppText variant="caption" tone="muted">
            {surah.ayahCount} oyat · {surah.juz}-pora
          </AppText>
        </View>
        <IconButton
          icon="language-outline"
          accessibilityLabel="Tarjimani ko'rsatish"
          active={settings.showTranslation}
          onPress={() => updateSettings({ showTranslation: !settings.showTranslation })}
        />
        <IconButton
          icon="chatbox-ellipses-outline"
          accessibilityLabel="Izohlarni ko'rsatish"
          active={settings.showCommentary}
          onPress={() => updateSettings({ showCommentary: !settings.showCommentary })}
        />
      </View>

      <FlatList
        ref={listRef}
        data={ayahs}
        keyExtractor={(item) => String(item.number)}
        initialNumToRender={8}
        windowSize={11}
        maxToRenderPerBatch={8}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{ itemVisiblePercentThreshold: 40, minimumViewTime: 600 }}
        onScrollToIndexFailed={({ index, averageItemLength }) => {
          listRef.current?.scrollToOffset({ offset: index * averageItemLength, animated: false });
          setTimeout(() => listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.1 }), 250);
        }}
        contentContainerStyle={[styles.listContent, { paddingBottom: 140 + insets.bottom }]}
        ListHeaderComponent={
          <View style={styles.heroWrap}>
            <LinearGradient
              colors={palette.mode === 'dark' ? ['#1A3B30', '#0F231C'] : ['#1E6B50', '#134634']}
              style={styles.hero}
            >
              <StarField count={30} seed={surah.number} opacity={0.5} />
              <ArabicText quran size={34} style={styles.heroArabic}>
                {surah.nameAr}
              </ArabicText>
              <AppText variant="title" style={styles.heroTitle} center>
                {surah.nameUz} surasi
              </AppText>
              <AppText variant="caption" style={styles.heroMeta} center>
                «{surah.meaningUz}» · {surah.revelation === 'makka' ? 'Makkada' : 'Madinada'} nozil bo'lgan · {surah.ayahCount} oyat
              </AppText>
              {needsBismillahHeader(surah.number) ? (
                <ArabicText quran size={26} style={styles.bismillah}>
                  {BISMILLAH}
                </ArabicText>
              ) : null}
            </LinearGradient>
          </View>
        }
        renderItem={({ item }) => (
          <AyahRow
            ayah={item}
            palette={palette}
            script={settings.script}
            showTranslation={settings.showTranslation}
            showCommentary={settings.showCommentary}
            translationScale={settings.translationScale}
            isPlaying={player.currentAyah === item.number}
            isBookmarked={bookmarked.has(item.number)}
            onPlay={onPlay}
            onBookmark={onBookmark}
            onShare={onShare}
          />
        )}
        ListFooterComponent={
          <View style={styles.footerNav}>
            {surah.number > 1 ? (
              <Pressable style={[styles.navButton, { borderColor: palette.border }]} onPress={() => router.replace(`/surah/${surah.number - 1}`)}>
                <Ionicons name="arrow-back" size={16} color={palette.text} />
                <AppText variant="label">Oldingi sura</AppText>
              </Pressable>
            ) : (
              <View />
            )}
            {surah.number < 114 ? (
              <Pressable style={[styles.navButton, { borderColor: palette.border }]} onPress={() => router.replace(`/surah/${surah.number + 1}`)}>
                <AppText variant="label">Keyingi sura</AppText>
                <Ionicons name="arrow-forward" size={16} color={palette.text} />
              </Pressable>
            ) : null}
          </View>
        }
      />

      <View style={[styles.player, { bottom: insets.bottom + SPACE.md, backgroundColor: palette.surfaceRaised, borderColor: palette.borderStrong }]}>
        <Pressable onPress={player.previous} hitSlop={8} accessibilityLabel="Oldingi oyat" disabled={player.currentAyah === null}>
          <Ionicons name="play-skip-back" size={20} color={player.currentAyah === null ? palette.textFaint : palette.text} />
        </Pressable>
        <Pressable
          onPress={() => {
            haptic.tap();
            player.toggle();
          }}
          style={[styles.playButton, { backgroundColor: palette.gold }]}
          accessibilityLabel={player.isPlaying ? "To'xtatish" : 'Tinglash'}
        >
          {player.isBuffering && player.isPlaying ? (
            <ActivityIndicator color={palette.onGold} />
          ) : (
            <Ionicons name={player.isPlaying ? 'pause' : 'play'} size={24} color={palette.onGold} style={player.isPlaying ? undefined : styles.playIcon} />
          )}
        </Pressable>
        <Pressable onPress={player.next} hitSlop={8} accessibilityLabel="Keyingi oyat" disabled={player.currentAyah === null}>
          <Ionicons name="play-skip-forward" size={20} color={player.currentAyah === null ? palette.textFaint : palette.text} />
        </Pressable>
        <Pressable style={styles.playerInfo} onPress={() => router.push('/settings')} accessibilityLabel="Qorini tanlash">
          <AppText variant="label" numberOfLines={1}>
            {player.error ? 'Internet aloqasini tekshiring' : player.currentAyah ? `${player.currentAyah}-oyat tinglanmoqda` : 'Tilovatni tinglang'}
          </AppText>
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {reciter.name}
          </AppText>
        </Pressable>
        {player.currentAyah !== null ? (
          <Pressable onPress={player.stop} hitSlop={8} accessibilityLabel="Yopish">
            <Ionicons name="close" size={20} color={palette.textMuted} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: SPACE.lg, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  flex: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    paddingHorizontal: SPACE.lg,
    paddingBottom: SPACE.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  heroWrap: { marginTop: SPACE.lg, marginBottom: SPACE.sm, borderRadius: RADIUS.xl, overflow: 'hidden' },
  hero: { padding: SPACE.xl, alignItems: 'center', overflow: 'hidden' },
  heroArabic: { color: '#F3DFA2' },
  heroTitle: { color: '#FFFFFF', marginTop: 2 },
  heroMeta: { color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  bismillah: { color: '#FFFFFF', marginTop: SPACE.lg },
  ayah: { paddingVertical: SPACE.lg, paddingHorizontal: SPACE.sm, borderBottomWidth: StyleSheet.hairlineWidth },
  ayahToolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ayahActions: { flexDirection: 'row', gap: SPACE.lg, alignItems: 'center' },
  arabic: { marginTop: SPACE.sm },
  translation: { fontFamily: FONTS.uiRegular, marginTop: SPACE.md },
  note: { fontFamily: FONTS.uiRegular, fontStyle: 'italic' },
  footerNav: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACE.xl },
  navButton: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: RADIUS.pill, paddingHorizontal: 16, paddingVertical: 10 },
  player: {
    position: 'absolute',
    alignSelf: 'center',
    width: '92%',
    maxWidth: 560,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.lg,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.sm,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  playButton: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  playIcon: { marginLeft: 3 },
  playerInfo: { flex: 1 },
});
