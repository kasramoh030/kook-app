// Jalali (Persian) calendar math + formatting.
// Conversions use the verified jalaali-js implementation in both directions,
// so stored ISO dates and displayed Jalali dates cannot drift apart.
import { getLang } from './i18n';
import { toJalaali, toGregorian } from 'jalaali-js';

export const J_MONTHS_FA = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
export const J_MONTHS_EN = ['Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar', 'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand'];
export const WEEK_FA = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
export const WEEK_EN = ['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr'];
// Gregorian (gy, gm 1-based, gd) -> Jalali. The library uses the
// published Borkowski algorithm rather than a hand-rolled approximation.
export function g2j(gy: number, gm: number, gd: number): { jy: number; jm: number; jd: number } {
  return toJalaali(gy, gm, gd);
}

// ISO (yyyy-mm-dd) -> Jalali parts
export function jalaliParts(iso: string): { jy: number; jm: number; jd: number } {
  const [y, m, d] = iso.split('-').map(Number);
  return g2j(y, m, d);
}

// Jalali (jy, jm, jd) -> ISO, using the exact inverse conversion.
export function isoFromJalali(jy: number, jm: number, jd: number): string {
  const g = toGregorian(jy, jm, jd);
  return `${g.gy}-${String(g.gm).padStart(2, '0')}-${String(g.gd).padStart(2, '0')}`;
}

// ---- ISO helpers ----
export function isoToDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}
export function toIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
export function isoToday(): string { const d = new Date(); d.setHours(12, 0, 0, 0); return toIso(d); }
export function addDays(iso: string, n: number): string {
  const d = isoToDate(iso); d.setDate(d.getDate() + n); return toIso(d);
}
export function daysBetween(a: string, b: string): number {
  return Math.round((isoToDate(b).getTime() - isoToDate(a).getTime()) / 86400000);
}
export function daysLeft(iso: string): number {
  const t = new Date(); t.setHours(12, 0, 0, 0);
  return Math.round((isoToDate(iso).getTime() - t.getTime()) / 86400000);
}

// ---- display ----
export function fmtDate(iso: string, long = true): string {
  if (!iso) return '—';
  const d = isoToDate(iso);
  const j = jalaliParts(iso);
  const number = (n: number) => new Intl.NumberFormat(getLang() === 'fa' ? 'fa-IR' : 'en-US').format(n);
  if (getLang() === 'fa') {
    const weekday = long ? d.toLocaleDateString('fa-IR', { weekday: 'long' }) + '، ' : '';
    return `${weekday}${number(j.jd)} ${J_MONTHS_FA[j.jm - 1]} ${number(j.jy)}`;
  }
  const weekday = long ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + ', ' : '';
  return `${weekday}${J_MONTHS_EN[j.jm - 1]} ${j.jd}, ${j.jy}`;
}
export function monthName(m: number): string {
  return getLang() === 'fa' ? J_MONTHS_FA[m - 1] : J_MONTHS_EN[m - 1];
}

// 6x7 grid of ISO strings for a Jalali month, week starting Saturday.
export function monthGrid(jy: number, jm: number): string[] {
  const first = isoFromJalali(jy, jm, 1);
  const fd = isoToDate(first).getDay(); // 0=Sun
  const start = addDays(first, -((fd + 1) % 7));
  const cells: string[] = [];
  for (let i = 0; i < 42; i++) cells.push(addDays(start, i));
  return cells;
}
