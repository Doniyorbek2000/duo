import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Chip } from '@/components/ui';
import { haptic } from '@/lib/haptics';
import { LocationError, locateDevice, useActiveCity } from '@/lib/location';
import { CITIES } from '@/lib/prayer';
import { useAppStore } from '@/store/useAppStore';
import { RADIUS, SPACE, usePalette } from '@/theme';

/** GPS detection plus the built-in city list; drives prayer times and reminders. */
export function LocationPicker({ showCities = true, onPicked }: { showCities?: boolean; onPicked?: () => void }) {
  const palette = usePalette();
  const settings = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const city = useActiveCity();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ message: string; denied: boolean } | null>(null);
  const usingGps = settings.locationMode === 'gps' && settings.gpsLocation !== null;

  const detect = async () => {
    haptic.tap();
    setBusy(true);
    setError(null);
    try {
      const gps = await locateDevice();
      updateSettings({ locationMode: 'gps', gpsLocation: gps });
      haptic.success();
      onPicked?.();
    } catch (caught) {
      haptic.error();
      if (caught instanceof LocationError) setError({ message: caught.message, denied: caught.reason === 'denied' });
      else {
        console.warn('[duo] location lookup failed', caught);
        setError({ message: "Joylashuvni aniqlab bo'lmadi. Qayta urinib ko'ring yoki shaharni tanlang.", denied: false });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Joylashuvni GPS orqali aniqlash"
        disabled={busy}
        onPress={detect}
        style={({ pressed }) => [
          styles.gps,
          {
            backgroundColor: usingGps ? palette.emeraldSoft : palette.surface,
            borderColor: usingGps ? palette.emeraldBright : palette.borderStrong,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <View style={[styles.gpsIcon, { backgroundColor: palette.emerald }]}>
          {busy ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Ionicons name="navigate" size={18} color="#FFFFFF" />}
        </View>
        <View style={styles.flex}>
          <AppText variant="bodyStrong">{usingGps ? `GPS: ${city.name}` : 'Joylashuvimni aniqlash'}</AppText>
          <AppText variant="caption" tone="muted">
            {usingGps
              ? `${city.latitude.toFixed(3)}°, ${city.longitude.toFixed(3)}° · yangilash uchun bosing`
              : "Dunyoning istalgan joyi uchun aniq namoz vaqtlari va qibla"}
          </AppText>
        </View>
        {usingGps ? <Ionicons name="checkmark-circle" size={20} color={palette.emeraldBright} /> : null}
      </Pressable>

      {error ? (
        <View style={[styles.error, { borderColor: palette.danger }]}>
          <Ionicons name="alert-circle" size={16} color={palette.danger} />
          <AppText variant="caption" tone="danger" style={styles.flex}>
            {error.message}
          </AppText>
          {error.denied && Platform.OS !== 'web' ? (
            <Pressable accessibilityRole="button" onPress={() => Linking.openSettings()} hitSlop={8}>
              <AppText variant="label" tone="gold">
                Sozlamalar
              </AppText>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {showCities ? (
        <>
          <AppText variant="caption" tone="muted" style={styles.or}>
            yoki shaharni tanlang
          </AppText>
          <View style={styles.chips}>
            {CITIES.map((item) => (
              <Chip
                key={item.id}
                label={item.name}
                selected={!usingGps && item.id === settings.cityId}
                onPress={() => {
                  updateSettings({ cityId: item.id, locationMode: 'city' });
                  onPicked?.();
                }}
              />
            ))}
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { gap: SPACE.md },
  gps: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, padding: SPACE.md, borderRadius: RADIUS.lg, borderWidth: 1 },
  gpsIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  error: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, padding: SPACE.md, borderRadius: RADIUS.md, borderWidth: 1 },
  or: { textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
});
