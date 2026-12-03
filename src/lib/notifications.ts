import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { resolveActiveCity } from '@/lib/location';
import { computeDayTimes, computeToday, formatCityTime, PRAYER_LABELS } from '@/lib/prayer';
import type { NotifiedPrayer, Settings } from '@/store/useAppStore';

export const PRAYER_CHANNEL = 'namoz';
export const ADHKAR_CHANNEL = 'zikr';
const DAYS_AHEAD = 7;
const NOTIFIED: readonly NotifiedPrayer[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const MORNING_AFTER_FAJR_MIN = 25;
const EVENING_AFTER_ASR_MIN = 30;

export const notificationsSupported = Platform.OS !== 'web';

export function configureNotificationHandler(): void {
  if (!notificationsSupported) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function ensureChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(PRAYER_CHANNEL, {
    name: 'Namoz vaqtlari',
    description: 'Har bir namoz vaqti kirganda eslatma',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
    vibrationPattern: [0, 250, 200, 250],
    lightColor: '#D9B45A',
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
  await Notifications.setNotificationChannelAsync(ADHKAR_CHANNEL, {
    name: 'Tong va kech zikrlari',
    description: 'Tong va kechki duolarni eslatish',
    importance: Notifications.AndroidImportance.DEFAULT,
    sound: 'default',
  });
}

export async function hasNotificationPermission(): Promise<boolean> {
  if (!notificationsSupported) return false;
  const status = await Notifications.getPermissionsAsync();
  return status.granted || status.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}

/** Asks for permission (creating Android channels first so the prompt is shown on Android 13+). */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!notificationsSupported) return false;
  await ensureChannels();
  if (await hasNotificationPermission()) return true;
  const result = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  return result.granted;
}

/** Android 12+: whether reminders arrive exactly on time. Always true elsewhere. */
export async function hasExactAlarmPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  const result = await Notifications.getExactAlarmPermissionsAsync();
  return result.granted;
}

export async function requestExactAlarmPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  const result = await Notifications.requestExactAlarmPermissionsAsync();
  return result.granted;
}

interface PlannedReminder {
  at: Date;
  title: string;
  body: string;
  channelId: string;
  url: string;
}

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

/** Builds the reminder list for the next days; pure so it can be unit tested. */
export function planReminders(settings: Settings, now: Date = new Date()): PlannedReminder[] {
  const config = settings.notifications;
  if (!config.enabled) return [];
  const city = resolveActiveCity(settings);
  const base = computeToday(city, settings.prayerMethod, now).date;
  const plan: PlannedReminder[] = [];
  for (let offset = 0; offset < DAYS_AHEAD; offset += 1) {
    const day = computeDayTimes(city, settings.prayerMethod, new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset));
    for (const key of NOTIFIED) {
      if (!config.prayers[key]) continue;
      const prayerAt = day.times[key];
      const at = addMinutes(prayerAt, -config.leadMinutes);
      const label = PRAYER_LABELS[key];
      plan.push({
        at,
        title: config.leadMinutes > 0 ? `${label} namoziga ${config.leadMinutes} daqiqa qoldi` : `${label} namozi vaqti kirdi`,
        body: `${city.name} · ${formatCityTime(prayerAt, city)}. «Namoz mo'minlarga vaqtida farz qilingan» (Niso, 103).`,
        channelId: PRAYER_CHANNEL,
        url: '/prayer',
      });
    }
    if (config.morningAdhkar) {
      plan.push({
        at: addMinutes(day.times.fajr, MORNING_AFTER_FAJR_MIN),
        title: 'Tong zikrlari',
        body: "Kuningizni Alloh zikri bilan boshlang — tong duolarini o'qing.",
        channelId: ADHKAR_CHANNEL,
        url: '/duas/tong',
      });
    }
    if (config.eveningAdhkar) {
      plan.push({
        at: addMinutes(day.times.asr, EVENING_AFTER_ASR_MIN),
        title: 'Kech zikrlari',
        body: "Kechki duolar vaqti. Qalbingizni zikr bilan xotirjam qiling.",
        channelId: ADHKAR_CHANNEL,
        url: '/duas/kech',
      });
    }
  }
  const nowMs = now.getTime();
  // iOS keeps at most 64 pending local notifications; stay well under it.
  return plan
    .filter((item) => item.at.getTime() > nowMs + 30_000)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, 60);
}

let pending: Promise<void> = Promise.resolve();

/** Replaces every scheduled reminder with a fresh plan. Calls are serialized. */
export function rescheduleReminders(settings: Settings): Promise<void> {
  pending = pending
    .catch(() => undefined)
    .then(async () => {
      if (!notificationsSupported) return;
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (!settings.notifications.enabled) return;
      if (!(await hasNotificationPermission())) return;
      await ensureChannels();
      for (const item of planReminders(settings)) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: item.title,
            body: item.body,
            sound: 'default',
            data: { url: item.url },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: item.at,
            channelId: item.channelId,
          },
        });
      }
    });
  return pending;
}
