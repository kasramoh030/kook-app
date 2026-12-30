import { Capacitor } from '@capacitor/core';
import type { Customer, Fitting, Order } from './types';
import { addDays, isoToDate } from './jalali';
import { getLang } from './i18n';

function notificationId(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) hash = (hash * 31 + value.charCodeAt(i)) | 0;
  return Math.abs(hash) % 2000000000 + 1;
}

function reminderAt(iso: string, daysBefore: number): Date | null {
  const date = isoToDate(addDays(iso, -daysBefore));
  date.setHours(9, 0, 0, 0);
  return date.getTime() > Date.now() ? date : null;
}

/** Ask for permission only from an explicit settings action. */
export async function requestNotificationPermission(): Promise<string> {
  if (Capacitor.isNativePlatform()) {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const result = await LocalNotifications.requestPermissions();
    return result.display;
  }
  if (typeof Notification === 'undefined') return 'unsupported';
  if (Notification.permission === 'default') {
    try { return await Notification.requestPermission(); } catch { return 'denied'; }
  }
  return Notification.permission;
}

/**
 * Schedule the two native reminders (two days and one day before) for each
 * upcoming fitting and delivery. Web builds intentionally do not schedule
 * background timers; the web button only requests notification permission.
 */
export async function syncReminders(customers: Customer[], orders: Order[], fittings: Fitting[]): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  const permission = await LocalNotifications.checkPermissions();
  if (permission.display !== 'granted') return;

  const pending = await LocalNotifications.getPending();
  if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications });
  const fa = getLang() === 'fa';
  const who = (id: string) => customers.find((c) => c.id === id)?.name || '';
  const notifications: { id: number; title: string; body: string; schedule: { at: Date } }[] = [];

  const add = (key: string, iso: string, kind: 'fitting' | 'delivery', order: Order) => {
    for (const daysBefore of [2, 1]) {
      const at = reminderAt(iso, daysBefore);
      if (!at) continue;
      const title = fa
        ? `یادآوری ${kind === 'fitting' ? 'پرو' : 'تحویل'} ${order.model}`
        : `Reminder: ${kind === 'fitting' ? 'fitting' : 'delivery'} — ${order.model}`;
      notifications.push({
        id: notificationId(`${key}:${daysBefore}`),
        title,
        body: fa
          ? `${who(order.customerId)} · ${daysBefore === 2 ? 'دو روز' : 'یک روز'} مانده`
          : `${who(order.customerId)} · ${daysBefore === 2 ? '2 days' : '1 day'} left`,
        schedule: { at }
      });
    }
  };

  for (const order of orders) {
    if (order.stage >= 6) continue;
    add(`delivery:${order.id}`, order.deliveryDate, 'delivery', order);
    for (const fitting of fittings.filter((f) => f.orderId === order.id)) {
      add(`fitting:${fitting.id}`, fitting.date, 'fitting', order);
    }
  }
  if (notifications.length) await LocalNotifications.schedule({ notifications });
}
