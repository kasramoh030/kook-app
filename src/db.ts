import Dexie, { type Table } from 'dexie';
import type { Customer, Measurement, Template, Order, Photo, Fitting, Alteration, Payment, Settings } from './types';
import { BUILTIN_TEMPLATES } from './types';

// Versioned IndexedDB store (spec section 10). Dexie replaces localStorage so data
// survives reloads and can hold photos/payments/measurements for many customers.
class KookDB extends Dexie {
  customers!: Table<Customer, string>;
  measurements!: Table<Measurement, string>;
  templates!: Table<Template, string>;
  orders!: Table<Order, string>;
  photos!: Table<Photo, string>;
  fittings!: Table<Fitting, string>;
  alterations!: Table<Alteration, string>;
  payments!: Table<Payment, string>;
  settings!: Table<Settings, string>;

  constructor() {
    super('kook');
    this.version(1).stores({
      customers: 'id, createdAt',
      measurements: 'id, customerId, template',
      templates: 'id',
      orders: 'id, customerId, stage, deliveryDate',
      photos: 'id, orderId',
      fittings: 'id, orderId',
      alterations: 'id, orderId, done',
      payments: 'id, orderId',
      settings: 'key'
    });
    // v2 adds the index used by the newest-first order query. Keeping v1 in
    // place lets Dexie upgrade an existing device without deleting its data.
    this.version(2).stores({
      customers: 'id, createdAt',
      measurements: 'id, customerId, template',
      templates: 'id',
      orders: 'id, customerId, stage, deliveryDate, createdAt',
      photos: 'id, orderId',
      fittings: 'id, orderId',
      alterations: 'id, orderId, done',
      payments: 'id, orderId',
      settings: 'key'
    });
  }
}

export const db = new KookDB();

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// Seed built-in measurement templates on first run.
export async function ensureSeed() {
  const count = await db.templates.count();
  if (count === 0) {
    await db.templates.bulkAdd(BUILTIN_TEMPLATES.map((t) => ({ ...t, builtin: true })));
  }
}

export async function getAllTemplates(): Promise<Template[]> {
  return db.templates.orderBy('id').toArray();
}

// ---- settings key/value ----
export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const row = await db.settings.get(key);
  return row ? (row.value as T) : fallback;
}
export async function setSetting(key: string, value: any) {
  await db.settings.put({ key, value });
}
