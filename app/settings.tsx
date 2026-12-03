import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Switch, View } from 'react-native';
import { AppText, ArabicText } from '@/components/AppText';
import { BeadSkinPicker } from '@/components/BeadSkinPicker';
import { Card, Chip, Header, Screen, SectionTitle, type IconName } from '@/components/ui';
import { BISMILLAH } from '@/data/quran';
import { RECITERS } from '@/data/reciters';
import { haptic } from '@/lib/haptics';
import { findCity, PRAYER_METHODS } from '@/lib/prayer';
import { toScript } from '@/lib/translit';
import { useAppStore, type Settings, type ThemePreference } from '@/store/useAppStore';
import { RADIUS, SPACE, usePalette } from '@/theme';

const THEMES: { id: ThemePreference; label: string; icon: IconName }[] = [
  { id: 'system', label: 'Tizim', icon: 'phone-portrait' },
  { id: 'dark', label: "Qorong'i", icon: 'moon' },
  { id: 'light', label: "Yorug'", icon: 'sunny' },
];

const SAMPLE_TRANSLATION = 'Барча ҳамд оламлар Роббиси Аллоҳга хосдир.';

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function Stepper({
  value,
  min,
  max,
  step,
  format,
  onChange,
  label,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  format: (value: number) => string;
  onChange: (value: number) => void;
  label: string;
}) {
  const palette = usePalette();
  const button = (icon: IconName, next: number, disabled: boolean, a11y: string) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      disabled={disabled}
      hitSlop={6}
      onPress={() => {
        haptic.selection();
        onChange(round(Math.min(max, Math.max(min, next))));
      }}
      style={[styles.stepButton, { borderColor: palette.borderStrong, opacity: disabled ? 0.35 : 1 }]}
    >
      <Ionicons name={icon} size={18} color={palette.text} />
    </Pressable>
  );
  return (
    <View style={styles.stepper}>
      <AppText variant="bodyStrong" style={styles.flex}>
        {label}
      </AppText>
      {button('remove', value - step, value <= min + 1e-6, `${label} kamaytirish`)}
      <AppText variant="label" tone="gold" style={styles.stepValue}>
        {format(value)}
      </AppText>
      {button('add', value + step, value >= max - 1e-6, `${label} oshirish`)}
    </View>
  );
}

function ToggleRow({ label, hint, value, onChange }: { label: string; hint?: string; value: boolean; onChange: (value: boolean) => void }) {
  const palette = usePalette();
  return (
    <View style={styles.toggle}>
      <View style={styles.flex}>
        <AppText variant="bodyStrong">{label}</AppText>
        {hint ? (
          <AppText variant="caption" tone="muted">
            {hint}
          </AppText>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={(next) => {
          haptic.selection();
          onChange(next);
        }}
        trackColor={{ false: palette.border, true: palette.emerald }}
        thumbColor={value ? palette.goldSoft : palette.textFaint}
        ios_backgroundColor={palette.border}
      />
    </View>
  );
}

function LinkRow({ icon, label, value, onPress }: { icon: IconName; label: string; value: string; onPress: () => void }) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        haptic.selection();
        onPress();
      }}
      style={({ pressed }) => [styles.link, pressed && { opacity: 0.7 }]}
    >
      <Ionicons name={icon} size={18} color={palette.gold} />
      <AppText variant="bodyStrong" style={styles.flex}>
        {label}
      </AppText>
      <AppText variant="caption" tone="muted" numberOfLines={1} style={styles.linkValue}>
        {value}
      </AppText>
      <Ionicons name="chevron-forward" size={16} color={palette.textFaint} />
    </Pressable>
  );
}

function Group({ children }: { children: ReactNode }) {
  return <Card style={styles.group}>{children}</Card>;
}

function confirmReset(onConfirm: () => void): void {
  const title = 'Statistikani tozalash';
  const message = "Barcha zikr, sayohat va viktorina natijalari o'chiriladi. Saqlangan oyat va duolar qoladi.";
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Bekor qilish', style: 'cancel' },
    { text: 'Tozalash', style: 'destructive', onPress: onConfirm },
  ]);
}

export default function SettingsScreen() {
  const palette = usePalette();
  const settings = useAppStore((state) => state.settings);
  const stats = useAppStore((state) => state.stats);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const resetStats = useAppStore((state) => state.resetStats);
  const set = <K extends keyof Settings>(key: K) => (value: Settings[K]) => updateSettings({ [key]: value } as Pick<Settings, K>);
  const method = PRAYER_METHODS.find((item) => item.id === settings.prayerMethod);
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen>
      <Header title="Sozlamalar" />

      <SectionTitle title="Ko'rinish" />
      <Group>
        <AppText variant="bodyStrong">Mavzu</AppText>
        <View style={styles.chips}>
          {THEMES.map((theme) => (
            <Chip key={theme.id} label={theme.label} icon={theme.icon} selected={settings.theme === theme.id} onPress={() => updateSettings({ theme: theme.id })} />
          ))}
        </View>
        <AppText variant="bodyStrong" style={styles.spaced}>
          Tarjima yozuvi
        </AppText>
        <View style={styles.chips}>
          <Chip label="Lotin" selected={settings.script === 'latin'} onPress={() => updateSettings({ script: 'latin' })} />
          <Chip label="Кирилл" selected={settings.script === 'cyrillic'} onPress={() => updateSettings({ script: 'cyrillic' })} />
        </View>
      </Group>

      <SectionTitle title="Qur'on" />
      <Group>
        <View style={[styles.preview, { backgroundColor: palette.backgroundAlt, borderColor: palette.border }]}>
          <ArabicText size={26} quran>
            {BISMILLAH}
          </ArabicText>
          <AppText tone="muted" center style={{ fontSize: 15 * settings.translationScale, lineHeight: 23 * settings.translationScale }}>
            {toScript(SAMPLE_TRANSLATION, settings.script)}
          </AppText>
        </View>
        <Stepper
          label="Arabcha matn"
          value={settings.arabicScale}
          min={0.8}
          max={1.6}
          step={0.1}
          format={(value) => `${Math.round(value * 100)}%`}
          onChange={set('arabicScale')}
        />
        <Stepper
          label="Tarjima matni"
          value={settings.translationScale}
          min={0.85}
          max={1.4}
          step={0.05}
          format={(value) => `${Math.round(value * 100)}%`}
          onChange={set('translationScale')}
        />
        <ToggleRow label="Tarjimani ko'rsatish" value={settings.showTranslation} onChange={set('showTranslation')} />
        <ToggleRow label="Izohlar (tafsir)" hint="Tarjimadagi qavs ichidagi sharhlar" value={settings.showCommentary} onChange={set('showCommentary')} />
        <ToggleRow label="Keyingi oyatga o'tish" hint="Tilovat avtomatik davom etadi" value={settings.autoPlayNext} onChange={set('autoPlayNext')} />
      </Group>

      <SectionTitle title="Qori" />
      <Group>
        {RECITERS.map((reciter) => {
          const selected = reciter.id === settings.reciterId;
          return (
            <Pressable
              key={reciter.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => {
                haptic.selection();
                updateSettings({ reciterId: reciter.id });
              }}
              style={styles.radio}
            >
              <Ionicons name={selected ? 'radio-button-on' : 'radio-button-off'} size={20} color={selected ? palette.gold : palette.textFaint} />
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{reciter.name}</AppText>
                <AppText variant="caption" tone="muted">
                  {reciter.style}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </Group>

      <SectionTitle title="Namoz va taqvim" />
      <Group>
        <LinkRow icon="location" label="Shahar" value={findCity(settings.cityId).name} onPress={() => router.push('/prayer')} />
        <LinkRow icon="calculator" label="Hisoblash usuli" value={method?.label ?? ''} onPress={() => router.push('/prayer')} />
        <Stepper
          label="Hijriy sana tuzatish"
          value={settings.hijriOffset}
          min={-2}
          max={2}
          step={1}
          format={(value) => (value > 0 ? `+${value}` : String(value))}
          onChange={set('hijriOffset')}
        />
        <AppText variant="caption" tone="faint">
          Hijriy sana jadval usulida hisoblanadi va oy ko'rinishidan ±1 kun farq qilishi mumkin.
        </AppText>
      </Group>

      <SectionTitle title="Tasbeh" />
      <Group>
        <AppText variant="bodyStrong">Tasbeh toshi</AppText>
        <BeadSkinPicker bleed={false} />
        <ToggleRow label="Tebranish (haptik)" hint="Har bir zikrda yengil tebranish" value={settings.haptics} onChange={set('haptics')} />
      </Group>

      <SectionTitle title="Statistika" />
      <Group>
        <View style={styles.statsGrid}>
          <StatCell label="Jami zikr" value={stats.totalDhikr} />
          <StatCell label="Sayohatlar" value={stats.journeysCompleted} />
          <StatCell label="99 ism davrasi" value={stats.namesCycles} />
          <StatCell label="Viktorina" value={stats.quizPlayed} />
          <StatCell label="Tinglangan oyat" value={stats.ayahsListened} />
          <StatCell label="Eng yaxshi natija" value={stats.quizBest} />
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => confirmReset(resetStats)}
          style={({ pressed }) => [styles.reset, { borderColor: palette.danger, opacity: pressed ? 0.7 : 1 }]}
        >
          <Ionicons name="trash" size={16} color={palette.danger} />
          <AppText variant="label" tone="danger">
            Statistikani tozalash
          </AppText>
        </Pressable>
      </Group>

      <SectionTitle title="Ilova haqida" />
      <Group>
        <AppText variant="heading">Duo · {version}</AppText>
        <AppText tone="muted">
          Qur'on, duolar, istig'for, zikr va namoz vaqtlari — internetsiz ishlaydi (tilovat audiosidan tashqari).
        </AppText>
        <Source title="Qur'on matni" detail="Tanzil.net — Usmoniy rasm, Hafs rivoyati" />
        <Source title="Tarjima" detail="Shayx Muhammad Sodiq Muhammad Yusuf tarjimasi va izohlari" />
        <Source title="Tilovat" detail="EveryAyah.com — oyatma-oyat audio" />
        <Source title="Namoz vaqtlari" detail="Adhan astronomik hisob-kitobi (O'zbekiston: 15°, Hanafiy asr)" />
        <Source title="Duo va hadislar" detail="Buxoriy, Muslim, Abu Dovud, Termiziy, Nasoiy, Ibn Moja manbalaridan" />
        <AppText variant="caption" tone="faint" style={styles.spaced}>
          Namoz vaqtlarini mahalliy masjid jadvali bilan solishtirib turing. Ilova ma'lumotlari faqat qurilmangizda saqlanadi.
        </AppText>
      </Group>
    </Screen>
  );
}

function StatCell({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.statCell}>
      <AppText variant="title">{value.toLocaleString('ru-RU')}</AppText>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
    </View>
  );
}

function Source({ title, detail }: { title: string; detail: string }) {
  return (
    <View style={styles.source}>
      <AppText variant="label" tone="gold">
        {title}
      </AppText>
      <AppText variant="caption" tone="muted">
        {detail}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  group: { gap: SPACE.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  spaced: { marginTop: SPACE.sm },
  preview: { borderRadius: RADIUS.md, borderWidth: 1, padding: SPACE.md, gap: SPACE.xs },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  stepButton: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  stepValue: { minWidth: 48, textAlign: 'center', fontVariant: ['tabular-nums'] },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  link: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, paddingVertical: 4 },
  linkValue: { maxWidth: '45%' },
  radio: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, paddingVertical: 4 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: SPACE.md },
  statCell: { width: '50%', gap: 2 },
  reset: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  source: { gap: 2 },
});
