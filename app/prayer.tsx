import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { AppText } from '@/components/AppText';
import { MosqueSilhouette, StarField } from '@/components/Decor';
import { Card, Chip, Header, Screen, SectionTitle, type IconName } from '@/components/ui';
import { haptic } from '@/lib/haptics';
import { formatHijri, GREGORIAN_MONTHS_UZ, toHijri, WEEKDAYS_UZ } from '@/lib/hijri';
import {
  CITIES,
  computeDayTimes,
  computeToday,
  findCity,
  findNextPrayer,
  formatCityTime,
  formatCountdown,
  PRAYER_LABELS,
  PRAYER_METHODS,
  PRAYER_ORDER,
  qiblaDirection,
  type PrayerKey,
} from '@/lib/prayer';
import { useNow } from '@/lib/useNow';
import { useAppStore } from '@/store/useAppStore';
import { RADIUS, SPACE, usePalette } from '@/theme';

const PRAYER_ICONS: Record<PrayerKey, IconName> = {
  fajr: 'cloudy-night',
  sunrise: 'partly-sunny',
  dhuhr: 'sunny',
  asr: 'partly-sunny',
  maghrib: 'moon',
  isha: 'star',
};

const COMPASS_POINTS = [
  { label: 'Sh', angle: 0 },
  { label: 'Sharq', angle: 90 },
  { label: 'J', angle: 180 },
  { label: "G'arb", angle: 270 },
];

function QiblaCompass({ bearing, size, gold, text, faint }: { bearing: number; size: number; gold: string; text: string; faint: string }) {
  const c = size / 2;
  const r = size * 0.42;
  const rad = ((bearing - 90) * Math.PI) / 180;
  const tipX = c + Math.cos(rad) * r * 0.86;
  const tipY = c + Math.sin(rad) * r * 0.86;
  const ticks = Array.from({ length: 72 }, (_, index) => index * 5);
  return (
    <Svg width={size} height={size}>
      <Circle cx={c} cy={c} r={r} fill="none" stroke={faint} strokeWidth={1} />
      {ticks.map((angle) => {
        const a = ((angle - 90) * Math.PI) / 180;
        const inner = angle % 45 === 0 ? r - 12 : r - 6;
        return (
          <Line
            key={angle}
            x1={c + Math.cos(a) * inner}
            y1={c + Math.sin(a) * inner}
            x2={c + Math.cos(a) * r}
            y2={c + Math.sin(a) * r}
            stroke={angle % 45 === 0 ? text : faint}
            strokeWidth={angle % 45 === 0 ? 1.5 : 1}
          />
        );
      })}
      {COMPASS_POINTS.map((point) => {
        const a = ((point.angle - 90) * Math.PI) / 180;
        return (
          <SvgText
            key={point.label}
            x={c + Math.cos(a) * (r + 16)}
            y={c + Math.sin(a) * (r + 16) + 4}
            fill={point.angle === 0 ? gold : text}
            fontSize={11}
            fontWeight="700"
            textAnchor="middle"
          >
            {point.label}
          </SvgText>
        );
      })}
      <Line x1={c} y1={c} x2={tipX} y2={tipY} stroke={gold} strokeWidth={3} strokeLinecap="round" />
      <G transform={`translate(${tipX} ${tipY}) rotate(${bearing})`}>
        <Path d="M-11 -9 L11 -9 L11 11 L-11 11 Z" fill="#111111" stroke={gold} strokeWidth={1.4} />
        <Line x1={-11} y1={-3} x2={11} y2={-3} stroke={gold} strokeWidth={2} />
      </G>
      <Circle cx={c} cy={c} r={6} fill={gold} />
    </Svg>
  );
}

export default function PrayerScreen() {
  const palette = usePalette();
  const now = useNow(1000);
  const settings = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const [pickingCity, setPickingCity] = useState(false);

  const city = findCity(settings.cityId);
  const today = computeToday(city, settings.prayerMethod, now);
  const next = findNextPrayer(city, settings.prayerMethod, now);
  const hijri = toHijri(now, settings.hijriOffset);
  const dayStamp = today.date.getTime();
  const qibla = useMemo(() => qiblaDirection(city), [city]);

  const week = useMemo(() => {
    const base = new Date(dayStamp);
    return Array.from({ length: 7 }, (_, offset) => {
      const date = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);
      return computeDayTimes(city, settings.prayerMethod, date);
    });
  }, [city, dayStamp, settings.prayerMethod]);

  return (
    <Screen>
      <Header title="Namoz vaqtlari" subtitle={`${city.name} · ${formatHijri(hijri)}`} />

      <LinearGradient colors={['#0F3B2E', '#0B2A21', '#071A14']} style={styles.hero}>
        <StarField count={30} seed={3} opacity={0.6} />
        <View style={styles.heroBody}>
          <AppText variant="overline" style={styles.heroOverline}>
            Keyingi namoz
          </AppText>
          <AppText variant="display" style={styles.white}>
            {PRAYER_LABELS[next.key]} · {formatCityTime(next.at, city)}
          </AppText>
          <AppText style={styles.countdown}>{formatCountdown(next.at.getTime() - now.getTime())}</AppText>
          {next.current ? (
            <AppText variant="caption" style={styles.heroMuted}>
              Hozir: {PRAYER_LABELS[next.current]} vaqti
            </AppText>
          ) : null}
        </View>
        <View style={styles.heroMosque}>
          <MosqueSilhouette height={60} color="#04100C" opacity={0.9} />
        </View>
      </LinearGradient>

      <View style={styles.list}>
        {PRAYER_ORDER.map((key) => {
          const isNext = key === next.key;
          const isCurrent = key === next.current;
          return (
            <View
              key={key}
              style={[
                styles.row,
                {
                  backgroundColor: isNext ? palette.emeraldSoft : palette.surface,
                  borderColor: isNext ? palette.emeraldBright : palette.border,
                },
              ]}
            >
              <Ionicons name={PRAYER_ICONS[key]} size={20} color={isNext ? palette.emeraldBright : palette.gold} />
              <AppText variant="bodyStrong" style={styles.flex}>
                {PRAYER_LABELS[key]}
              </AppText>
              {isCurrent ? (
                <View style={[styles.nowTag, { backgroundColor: palette.gold }]}>
                  <AppText variant="caption" tone="onGold">
                    hozir
                  </AppText>
                </View>
              ) : null}
              <AppText variant="heading" tone={isNext ? 'emerald' : 'default'} style={styles.time}>
                {formatCityTime(today.times[key], city)}
              </AppText>
            </View>
          );
        })}
      </View>

      <SectionTitle title="Shahar" action={pickingCity ? 'Yopish' : "O'zgartirish"} onAction={() => setPickingCity((value) => !value)} />
      {pickingCity ? (
        <View style={styles.chips}>
          {CITIES.map((item) => (
            <Chip
              key={item.id}
              label={item.name}
              selected={item.id === city.id}
              onPress={() => {
                updateSettings({ cityId: item.id });
                setPickingCity(false);
              }}
            />
          ))}
        </View>
      ) : (
        <Card onPress={() => setPickingCity(true)} style={styles.cityCard} accessibilityLabel="Shaharni tanlash">
          <Ionicons name="location" size={20} color={palette.gold} />
          <View style={styles.flex}>
            <AppText variant="bodyStrong">{city.name}</AppText>
            <AppText variant="caption" tone="muted">
              {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}° · UTC+5
            </AppText>
          </View>
          <Ionicons name="chevron-forward" size={18} color={palette.textFaint} />
        </Card>
      )}

      <SectionTitle title="Hisoblash usuli" />
      <View style={styles.methods}>
        {PRAYER_METHODS.map((method) => {
          const selected = method.id === settings.prayerMethod;
          return (
            <Pressable
              key={method.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => {
                haptic.selection();
                updateSettings({ prayerMethod: method.id });
              }}
              style={[styles.method, { backgroundColor: palette.surface, borderColor: selected ? palette.gold : palette.border }]}
            >
              <Ionicons name={selected ? 'radio-button-on' : 'radio-button-off'} size={20} color={selected ? palette.gold : palette.textFaint} />
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{method.label}</AppText>
                <AppText variant="caption" tone="muted">
                  {method.note}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>

      <SectionTitle title="7 kunlik jadval" />
      <Card style={styles.table}>
        <View style={styles.tableRow}>
          <AppText variant="caption" tone="faint" style={styles.dayCell}>
            Kun
          </AppText>
          {PRAYER_ORDER.map((key) => (
            <AppText key={key} variant="caption" tone="faint" style={styles.timeCell}>
              {PRAYER_LABELS[key].slice(0, 4)}
            </AppText>
          ))}
        </View>
        {week.map((day, offset) => (
          <View key={day.date.toISOString()} style={[styles.tableRow, offset === 0 && { backgroundColor: palette.emeraldSoft }]}>
            <View style={styles.dayCell}>
              <AppText variant="label" tone={offset === 0 ? 'emerald' : 'default'}>
                {day.date.getDate()} {GREGORIAN_MONTHS_UZ[day.date.getMonth()]?.slice(0, 3)}
              </AppText>
              <AppText variant="caption" tone="faint">
                {WEEKDAYS_UZ[day.date.getDay()]?.slice(0, 3)}
              </AppText>
            </View>
            {PRAYER_ORDER.map((key) => (
              <AppText key={key} variant="caption" style={styles.timeCell}>
                {formatCityTime(day.times[key], city)}
              </AppText>
            ))}
          </View>
        ))}
      </Card>

      <SectionTitle title="Qibla yo'nalishi" />
      <Card style={styles.qibla}>
        <QiblaCompass bearing={qibla} size={220} gold={palette.gold} text={palette.text} faint={palette.border} />
        <AppText variant="title" center>
          {Math.round(qibla)}°
        </AppText>
        <AppText tone="muted" center>
          {city.name}dan Ka'ba shimoldan soat mili yo'nalishi bo'yicha {Math.round(qibla)}° burchakda joylashgan. Kompasni shimolga to'g'rilab,
          shu burchakka buriling.
        </AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  white: { color: '#FFFFFF' },
  hero: { borderRadius: RADIUS.xl, overflow: 'hidden', minHeight: 180 },
  heroBody: { padding: SPACE.xl, gap: 4 },
  heroOverline: { color: '#F3D27A' },
  countdown: { color: '#FFFFFF', fontSize: 34, lineHeight: 42, fontVariant: ['tabular-nums'], fontWeight: '300' },
  heroMuted: { color: 'rgba(255,255,255,0.75)' },
  heroMosque: { marginTop: 'auto' },
  list: { gap: SPACE.sm, marginTop: SPACE.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, borderRadius: RADIUS.md, borderWidth: 1, paddingHorizontal: SPACE.lg, paddingVertical: 14 },
  nowTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: RADIUS.pill },
  time: { fontVariant: ['tabular-nums'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  cityCard: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  methods: { gap: SPACE.sm },
  method: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, borderRadius: RADIUS.md, borderWidth: 1, padding: SPACE.lg },
  table: { paddingHorizontal: SPACE.sm, paddingVertical: SPACE.sm },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 6, borderRadius: RADIUS.sm },
  dayCell: { width: 62 },
  timeCell: { flex: 1, textAlign: 'center', fontVariant: ['tabular-nums'] },
  qibla: { alignItems: 'center', gap: SPACE.sm },
});
