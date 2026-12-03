import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Chip, ToggleRow } from '@/components/ui';
import { haptic } from '@/lib/haptics';
import {
  hasExactAlarmPermission,
  notificationsSupported,
  requestExactAlarmPermission,
  requestNotificationPermission,
} from '@/lib/notifications';
import { PRAYER_LABELS } from '@/lib/prayer';
import { useAppStore, type NotifiedPrayer } from '@/store/useAppStore';
import { RADIUS, SPACE, usePalette } from '@/theme';

const PRAYERS: readonly NotifiedPrayer[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const LEADS = [0, 5, 10, 15, 30] as const;

/** Prayer and adhkar reminder controls. */
export function ReminderSettings({ compact = false }: { compact?: boolean }) {
  const palette = usePalette();
  const config = useAppStore((state) => state.settings.notifications);
  const updateNotifications = useAppStore((state) => state.updateNotifications);
  const [denied, setDenied] = useState(false);
  const [exact, setExact] = useState(true);

  useEffect(() => {
    if (!config.enabled || Platform.OS !== 'android') return;
    hasExactAlarmPermission()
      .then(setExact)
      .catch((error: unknown) => console.warn('[duo] exact alarm check failed', error));
  }, [config.enabled]);

  if (!notificationsSupported) {
    return (
      <AppText variant="caption" tone="muted">
        Eslatmalar telefon va planshet ilovasida ishlaydi.
      </AppText>
    );
  }

  const toggle = async (next: boolean) => {
    if (!next) {
      updateNotifications({ enabled: false });
      return;
    }
    const granted = await requestNotificationPermission().catch((error: unknown) => {
      console.warn('[duo] notification permission failed', error);
      return false;
    });
    setDenied(!granted);
    if (granted) {
      updateNotifications({ enabled: true });
      haptic.success();
    }
  };

  return (
    <View style={styles.wrap}>
      <ToggleRow
        label="Namoz vaqti eslatmalari"
        hint="Har bir namoz vaqti kirganda bildirishnoma"
        value={config.enabled}
        onChange={(next) => {
          toggle(next).catch((error: unknown) => console.warn('[duo] reminder toggle failed', error));
        }}
      />

      {denied ? (
        <View style={[styles.notice, { borderColor: palette.danger }]}>
          <Ionicons name="notifications-off" size={16} color={palette.danger} />
          <AppText variant="caption" tone="danger" style={styles.flex}>
            Bildirishnomalarga ruxsat berilmagan.
          </AppText>
          <Pressable accessibilityRole="button" onPress={() => Linking.openSettings()} hitSlop={8}>
            <AppText variant="label" tone="gold">
              Ruxsat berish
            </AppText>
          </Pressable>
        </View>
      ) : null}

      {config.enabled ? (
        <>
          <View style={styles.chips}>
            {PRAYERS.map((key) => (
              <Chip
                key={key}
                label={PRAYER_LABELS[key]}
                icon={config.prayers[key] ? 'notifications' : 'notifications-off-outline'}
                selected={config.prayers[key]}
                onPress={() => updateNotifications({ prayers: { ...config.prayers, [key]: !config.prayers[key] } })}
              />
            ))}
          </View>
          {!compact ? (
            <>
              <AppText variant="bodyStrong">Qancha oldin eslatilsin</AppText>
              <View style={styles.chips}>
                {LEADS.map((lead) => (
                  <Chip
                    key={lead}
                    label={lead === 0 ? 'Vaqtida' : `${lead} daqiqa oldin`}
                    selected={config.leadMinutes === lead}
                    onPress={() => updateNotifications({ leadMinutes: lead })}
                  />
                ))}
              </View>
            </>
          ) : null}
          <ToggleRow
            label="Tong zikrlari"
            hint="Bomdoddan keyin tong duolarini eslatish"
            value={config.morningAdhkar}
            onChange={(next) => updateNotifications({ morningAdhkar: next })}
          />
          <ToggleRow
            label="Kech zikrlari"
            hint="Asrdan keyin kechki duolarni eslatish"
            value={config.eveningAdhkar}
            onChange={(next) => updateNotifications({ eveningAdhkar: next })}
          />
          {!exact ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                requestExactAlarmPermission()
                  .then(setExact)
                  .catch((error: unknown) => console.warn('[duo] exact alarm request failed', error));
              }}
              style={[styles.notice, { borderColor: palette.borderStrong }]}
            >
              <Ionicons name="alarm" size={16} color={palette.gold} />
              <AppText variant="caption" tone="muted" style={styles.flex}>
                Eslatmalar daqiqama-daqiqa aniq kelishi uchun «Signal va eslatmalar» ruxsatini yoqing.
              </AppText>
              <AppText variant="label" tone="gold">
                Yoqish
              </AppText>
            </Pressable>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { gap: SPACE.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  notice: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, padding: SPACE.md, borderRadius: RADIUS.md, borderWidth: 1 },
});
