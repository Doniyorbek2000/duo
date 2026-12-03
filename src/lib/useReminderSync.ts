import * as Notifications from 'expo-notifications';
import { router, type Href } from 'expo-router';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { notificationsSupported, rescheduleReminders } from '@/lib/notifications';
import { useAppStore } from '@/store/useAppStore';

const RESYNC_INTERVAL_MS = 6 * 60 * 60 * 1000;

function warn(error: unknown): void {
  console.warn('[duo] could not schedule reminders', error);
}

/** Keeps scheduled prayer/adhkar reminders in sync with settings and opens tapped reminders. */
export function useReminderSync(ready: boolean): void {
  const notifications = useAppStore((state) => state.settings.notifications);
  const locationMode = useAppStore((state) => state.settings.locationMode);
  const gpsLocation = useAppStore((state) => state.settings.gpsLocation);
  const cityId = useAppStore((state) => state.settings.cityId);
  const prayerMethod = useAppStore((state) => state.settings.prayerMethod);
  const lastSync = useRef(0);

  useEffect(() => {
    if (!ready || !notificationsSupported) return;
    const timer = setTimeout(() => {
      lastSync.current = Date.now();
      rescheduleReminders(useAppStore.getState().settings).catch(warn);
    }, 500);
    return () => clearTimeout(timer);
  }, [ready, notifications, locationMode, gpsLocation, cityId, prayerMethod]);

  useEffect(() => {
    if (!ready || !notificationsSupported) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active' || Date.now() - lastSync.current < RESYNC_INTERVAL_MS) return;
      lastSync.current = Date.now();
      rescheduleReminders(useAppStore.getState().settings).catch(warn);
    });
    return () => subscription.remove();
  }, [ready]);

  useEffect(() => {
    if (!ready || !notificationsSupported) return;
    const open = (response: Notifications.NotificationResponse | null) => {
      const url = response?.notification.request.content.data?.url;
      if (typeof url === 'string' && url.startsWith('/')) router.push(url as Href);
    };
    open(Notifications.getLastNotificationResponse());
    Notifications.clearLastNotificationResponse();
    const subscription = Notifications.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  }, [ready]);
}
