import { createContext, useContext, useEffect, useRef, useState } from 'preact/compat';
import type { ComponentChildren } from 'preact';
import { db, uid, ensureSeed, getSetting, setSetting } from './db';
import type { Customer, Measurement, Template, Order, Photo, Fitting, Alteration, Payment, Lang, Theme, MotionLevel } from './types';
import { setLang as i18nSetLang, getLang, t, heroLine, stageLine, successLine, pokeLine, fmtMoney } from './i18n';
import { isoToday, addDays, daysLeft } from './jalali';
import { syncReminders } from './notifications';

export interface AppData {
  customers: Customer[];
  orders: Order[];
  measurements: Measurement[];
  templates: Template[];
  photos: Photo[];
  fittings: Fitting[];
  alterations: Alteration[];
  payments: Payment[];
}

interface KookState { line: string; mood: string; talking: boolean; seq: number; }
interface UiState {
  lang: Lang; theme: Theme; me: string; motion: MotionLevel; muted: boolean; pin: string | null;
  route: { screen: string; id?: string; param?: string };
  toast: { msg: string; undo?: () => void } | null;
}

interface Ctx {
  data: AppData;
  ui: UiState;
  kook: KookState;
  ready: boolean;
  // actions
  setLang(l: Lang): void;
  setTheme(th: Theme): void;
  setMe(n: string): void;
  setMotion(m: MotionLevel): void;
  setMuted(b: boolean): void;
  setPin(p: string | null): void;
  go(screen: string, id?: string, param?: string): void;
  toast(msg: string, undo?: () => void): void;
  clearToast(): void;
  say(text: string, mood?: string): void;
  stopTalk(): void;
  yay(): void;
  setMood(m: string): void;
  // data
  addCustomer(name: string, tel: string): Promise<string>;
  updateCustomer(c: Customer): Promise<void>;
  deleteCustomer(id: string): Promise<void>;
  addOrder(o: Partial<Order> & { customerId: string; model: string }): Promise<string>;
  updateOrder(o: Partial<Order> & { id: string }): Promise<void>;
  deleteOrder(id: string): Promise<void>;
  setStage(id: string, delta: number): Promise<void>;
  addPayment(orderId: string, amount: number, method: string): Promise<void>;
  updatePayment(payment: Payment): Promise<void>;
  deletePayment(id: string): Promise<void>;
  saveMeasurement(m: Omit<Measurement, 'id'> & { id?: string }): Promise<void>;
  deleteMeasurement(id: string): Promise<void>;
  addAlteration(orderId: string, text: string): Promise<void>;
  toggleAlteration(id: string): Promise<void>;
  deleteAlteration(id: string): Promise<void>;
  addFitting(orderId: string, date: string): Promise<void>;
  deleteFitting(id: string): Promise<void>;
  addPhoto(orderId: string, data: string): Promise<void>;
  deletePhoto(orderId: string, idx: number): Promise<void>;
  backup(): Promise<string>;
  restore(json: string): Promise<void>;
  // selectors
  openOrders(): Order[];
  moodFor(): string;
}

const Ctx = createContext<Ctx>(null as any);
export const useApp = () => useContext(Ctx);

function emptyData(): AppData {
  return { customers: [], orders: [], measurements: [], templates: [], photos: [], fittings: [], alterations: [], payments: [] };
}

export function AppProvider({ children }: { children: ComponentChildren }) {
  const [data, setData] = useState<AppData>(emptyData());
  const [ready, setReady] = useState(false);
  const [ui, setUi] = useState<UiState>({ lang: 'fa', theme: 'auto', me: '', motion: 'full', muted: false, pin: null, route: { screen: 'today' }, toast: null });
  const [kook, setKook] = useState<KookState>({ line: '', mood: '', talking: false, seq: 0 });
  const toastTimer = useRef<number>();

  const reload = async () => {
    const [customers, orders, measurements, templates, photos, fittings, alterations, payments] = await Promise.all([
      db.customers.orderBy('createdAt').toArray(),
      db.orders.orderBy('createdAt').reverse().toArray(),
      db.measurements.toArray(),
      db.templates.orderBy('id').toArray(),
      db.photos.toArray(),
      db.fittings.toArray(),
      db.alterations.toArray(),
      db.payments.toArray()
    ]);
    setData({ customers, orders, measurements, templates, photos, fittings, alterations, payments });
    // Native reminders are refreshed after every persisted data change. On the
    // web this is a no-op; permission is requested only from More → Reminders.
    void syncReminders(customers, orders, fittings).catch(() => {});
  };

  // boot
  useEffect(() => {
    (async () => {
      await ensureSeed();
      const [lang, theme, me, motion, muted, pin] = await Promise.all([
        getSetting<Lang>('lang', 'fa'),
        getSetting<Theme>('theme', 'auto'),
        getSetting<string>('me', ''),
        getSetting<MotionLevel>('motion', 'full'),
        getSetting<boolean>('muted', false),
        getSetting<string | null>('pin', null)
      ]);
      i18nSetLang(lang);
      setUi((u) => ({ ...u, lang, theme, me, motion, muted, pin }));
      await reload();
      setReady(true);
    })();
  }, []);

  // apply theme + lang to document
  useEffect(() => {
    const root = document.documentElement;
    if (ui.lang === 'fa') { root.lang = 'fa'; root.dir = 'rtl'; }
    else { root.lang = 'en'; root.dir = 'ltr'; }
    document.title = ui.lang === 'fa' ? 'کوک، دفتر خیاطی' : 'Kook — Tailor Notebook';
    if (ui.theme === 'auto') root.removeAttribute('data-theme');
    else root.dataset.theme = ui.theme;
  }, [ui.lang, ui.theme]);

  const toast = (msg: string, undo?: () => void) => {
    setUi((u) => ({ ...u, toast: { msg, undo } }));
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setUi((u) => ({ ...u, toast: null })), 6000);
  };
  const hideToast = () => { clearTimeout(toastTimer.current); setUi((u) => ({ ...u, toast: null })); };
  const clearToast = () => hideToast();

  const say = (text: string, mood?: string) =>
    setKook((k) => ({ ...k, line: text, mood: mood ?? k.mood, talking: true, seq: k.seq + 1 }));
  const stopTalk = () => setKook((k) => k.talking ? { ...k, talking: false } : k);
  const setMood = (m: string) => setKook((k) => ({ ...k, mood: m }));
  const yay = () => setKook((k) => ({ ...k, mood: 'yay', seq: k.seq + 1 }));

  // ---- language / settings ----
  const setLang = (l: Lang) => { i18nSetLang(l); setSetting('lang', l); setUi((u) => ({ ...u, lang: l })); };
  const setTheme = (th: Theme) => { setSetting('theme', th); setUi((u) => ({ ...u, theme: th })); };
  const setMe = (n: string) => { setSetting('me', n); setUi((u) => ({ ...u, me: n })); };
  const setMotion = (m: MotionLevel) => { setSetting('motion', m); setUi((u) => ({ ...u, motion: m })); };
  const setMuted = (b: boolean) => { setSetting('muted', b); setUi((u) => ({ ...u, muted: b })); };
  const setPin = (p: string | null) => { setSetting('pin', p); setUi((u) => ({ ...u, pin: p })); };

  const go = (screen: string, id?: string, param?: string) => {
    setUi((u) => ({ ...u, route: { screen, id, param } }));
    window.scrollTo(0, 0);
  };

  // ---- data actions ----
  const addCustomer = async (name: string, tel: string) => {
    const c: Customer = { id: uid(), name, tel, createdAt: Date.now() };
    await db.customers.add(c); await reload();
    return c.id;
  };
  const updateCustomer = async (c: Customer) => { await db.customers.put(c); await reload(); };
  const deleteCustomer = async (id: string) => {
    const snap = await db.customers.get(id);
    const ordSnap = await db.orders.where('customerId').equals(id).toArray();
    await db.transaction('rw', db.customers, db.orders, async () => {
      await db.orders.where('customerId').equals(id).delete();
      await db.customers.delete(id);
    });
    toast(t('customers.delete') + ' ' + (snap?.name || '') + ' — ' + t('g.undo'), async () => {
      if (snap) await db.customers.add(snap);
      await db.orders.bulkAdd(ordSnap); await reload();
    });
    await reload();
  };

  const addOrder = async (o: Partial<Order> & { customerId: string; model: string }) => {
    const order: Order = {
      id: uid(), customerId: o.customerId, model: o.model, fabric: o.fabric || '',
      price: Math.max(0, Math.round(o.price || 0)), paid: Math.max(0, Math.round(o.paid || 0)), stage: 0,
      deliveryDate: o.deliveryDate || addDays(isoToday(), 7), createdAt: Date.now(),
      fix: '', photos: o.photos || []
    };
    await db.orders.add(order); await reload();
    return order.id;
  };
  const updateOrder = async (o: Partial<Order> & { id: string }) => { await db.orders.update(o.id, o); await reload(); };
  const deleteOrder = async (id: string) => {
    const snap = await db.orders.get(id);
    await db.orders.delete(id);
    toast(t('g.delete') + ' — ' + t('g.undo'), async () => { if (snap) { await db.orders.add(snap); await reload(); } });
    await reload();
  };

  const setStage = async (id: string, delta: number) => {
    const o = await db.orders.get(id); if (!o) return;
    const ns = Math.max(0, Math.min(6, o.stage + delta)) as Order['stage'];
    await db.orders.update(id, { stage: ns }); await reload();
    if (delta > 0) { const line = stageLine(ns); say(line, ns === 6 ? 'love' : undefined); if (ns === 6) toast(t('details.deliveredToast')); }
  };

  const addPayment = async (orderId: string, amount: number, method: string) => {
    const value = Math.round(amount);
    if (!Number.isFinite(value) || value <= 0) return;
    await db.payments.add({ id: uid(), orderId, amount: value, method, date: Date.now() });
    const o = await db.orders.get(orderId);
    if (o) await db.orders.update(orderId, { paid: o.paid + value });
    await reload();
    toast(t('details.addPayment'));
  };

  const updatePayment = async (payment: Payment) => {
    const previous = await db.payments.get(payment.id);
    if (!previous) return;
    const amount = Math.max(0, Math.round(payment.amount));
    await db.payments.put({ ...previous, ...payment, amount });
    const order = await db.orders.get(previous.orderId);
    if (order) await db.orders.update(order.id, { paid: Math.max(0, order.paid + amount - previous.amount) });
    await reload();
  };
  const deletePayment = async (id: string) => {
    const payment = await db.payments.get(id);
    if (!payment) return;
    await db.payments.delete(id);
    const order = await db.orders.get(payment.orderId);
    if (order) await db.orders.update(order.id, { paid: Math.max(0, order.paid - payment.amount) });
    await reload();
    toast(t('g.delete'), async () => {
      await db.payments.add(payment);
      const current = await db.orders.get(payment.orderId);
      if (current) await db.orders.update(current.id, { paid: current.paid + payment.amount });
      await reload();
    });
  };

  const saveMeasurement = async (m: Omit<Measurement, 'id'> & { id?: string }) => {
    if (m.id) await db.measurements.put({ ...m, id: m.id });
    else await db.measurements.add({ ...m, id: uid() });
    await reload();
  };
  const deleteMeasurement = async (id: string) => { await db.measurements.delete(id); await reload(); };

  const addAlteration = async (orderId: string, text: string) => {
    await db.alterations.add({ id: uid(), orderId, text, done: false }); await reload();
  };
  const toggleAlteration = async (id: string) => {
    const a = await db.alterations.get(id); if (!a) return;
    await db.alterations.update(id, { done: !a.done }); await reload();
  };
  const deleteAlteration = async (id: string) => { await db.alterations.delete(id); await reload(); };

  const addFitting = async (orderId: string, date: string) => {
    await db.fittings.add({ id: uid(), orderId, date, note: '' }); await reload();
  };
  const deleteFitting = async (id: string) => { await db.fittings.delete(id); await reload(); };

  const addPhoto = async (orderId: string, data: string) => {
    const o = await db.orders.get(orderId); if (!o) return;
    const photos = [...(o.photos || []), data];
    await db.orders.update(orderId, { photos }); await reload();
  };
  const deletePhoto = async (orderId: string, idx: number) => {
    const o = await db.orders.get(orderId); if (!o) return;
    const previous = [...(o.photos || [])];
    const photos = previous.filter((_, i) => i !== idx);
    await db.orders.update(orderId, { photos }); await reload();
    toast(t('g.delete'), async () => {
      const current = await db.orders.get(orderId);
      if (current) await db.orders.update(orderId, { photos: previous });
      await reload();
    });
  };

  const backup = async () => {
    const dump = await reloadData();
    const settings = await db.settings.toArray();
    return JSON.stringify({ ...dump, settings });
  };
  const restore = async (json: string) => {
    const dump = JSON.parse(json);
    if (!dump || typeof dump !== 'object') throw new Error('Invalid backup');
    await db.transaction('rw', [db.customers, db.orders, db.measurements, db.templates, db.photos, db.fittings, db.alterations, db.payments, db.settings], async () => {
      await Promise.all([
        db.customers.clear(), db.orders.clear(), db.measurements.clear(), db.templates.clear(),
        db.photos.clear(), db.fittings.clear(), db.alterations.clear(), db.payments.clear(), db.settings.clear()
      ]);
      await db.customers.bulkAdd(dump.customers || []);
      await db.orders.bulkAdd(dump.orders || []);
      await db.measurements.bulkAdd(dump.measurements || []);
      await db.templates.bulkAdd(dump.templates || []);
      await db.photos.bulkAdd(dump.photos || []);
      await db.fittings.bulkAdd(dump.fittings || []);
      await db.alterations.bulkAdd(dump.alterations || []);
      await db.payments.bulkAdd(dump.payments || []);
      if (Array.isArray(dump.settings)) await db.settings.bulkAdd(dump.settings);
    });
    await ensureSeed();
    const [lang, theme, me, motion, muted, pin] = await Promise.all([
      getSetting<Lang>('lang', getLang()), getSetting<Theme>('theme', ui.theme),
      getSetting<string>('me', ui.me), getSetting<MotionLevel>('motion', ui.motion),
      getSetting<boolean>('muted', ui.muted), getSetting<string | null>('pin', ui.pin)
    ]);
    i18nSetLang(lang);
    setUi((u) => ({ ...u, lang, theme, me, motion, muted, pin }));
    await reload();
  };
  const reloadData = async () => ({
    customers: await db.customers.toArray(),
    orders: await db.orders.toArray(),
    measurements: await db.measurements.toArray(),
    templates: await db.templates.toArray(),
    photos: await db.photos.toArray(),
    fittings: await db.fittings.toArray(),
    alterations: await db.alterations.toArray(),
    payments: await db.payments.toArray()
  });

  // ---- selectors ----
  const openOrders = () => data.orders.filter((o) => o.stage < 6).sort((a, b) => a.deliveryDate.localeCompare(b.deliveryDate));
  const moodFor = () => {
    const k = ui.route.screen;
    if (k === 'today') {
      const op = openOrders();
      const late = op.filter((o) => daysLeft(o.deliveryDate) < 0).length;
      return late ? 'sad' : op.length ? '' : 'wow';
    }
    if (k === 'order') { const o = data.orders.find((o) => o.id === ui.route.id); return o && o.stage === 6 ? 'love' : ''; }
    if (k === 'add') return 'wow';
    return '';
  };

  const value: Ctx = {
    data, ui, kook, ready,
    setLang, setTheme, setMe, setMotion, setMuted, setPin, go, toast, clearToast, say, stopTalk, yay, setMood,
    addCustomer, updateCustomer, deleteCustomer, addOrder, updateOrder, deleteOrder, setStage,
    addPayment, updatePayment, deletePayment, saveMeasurement, deleteMeasurement, addAlteration, toggleAlteration, deleteAlteration,
    addFitting, deleteFitting, addPhoto, deletePhoto, backup, restore,
    openOrders, moodFor
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// Convenience: success reaction (toast + Kook line + celebratory mood)
export function success(ctx: Ctx, toastWord: string) {
  const line = successLine(toastWord);
  if (line) ctx.say(line);
  ctx.yay();
}
