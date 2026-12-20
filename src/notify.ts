import * as Notifications from 'expo-notifications';
import { dateLabel, Klausur, KINDS, parse, REM } from './logic/klausur';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export async function askPermission(): Promise<boolean> {
  try {
    const cur = await Notifications.getPermissionsAsync();
    if (cur.granted) return true;
    if (!cur.canAskAgain) return false;
    return (await Notifications.requestPermissionsAsync()).granted;
  } catch { return false; }
}

/** Plant alle Erinnerungen neu (alte werden verworfen). */
export async function syncReminders(list: Klausur[], nameOf: (sid: string) => string, on: boolean) {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!on) return;
    if (!(await Notifications.getPermissionsAsync()).granted) return;
    const now = Date.now();
    for (const k of list) {
      for (let i = 0; i < REM.length; i++) {
        if (!k.rem[i]) continue;
        const d = parse(k.date);
        d.setDate(d.getDate() - REM[i].days);
        d.setHours(REM[i].days === 0 ? 7 : 18, REM[i].days === 0 ? 30 : 0, 0, 0);
        if (d.getTime() <= now) continue;
        await Notifications.scheduleNotificationAsync({
          content: { title: `${nameOf(k.sid)}: ${KINDS[k.kind]} ${REM[i].when}`, body: `${dateLabel(k.date)} · ${k.period} – Zeit für die letzte Wiederholung.` },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: d },
        });
      }
    }
  } catch {}
}
