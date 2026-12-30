// Core data model for Kook. Tables follow the spec (section 10):
// customers, measurements, templates, orders, photos, fittings, alterations, payments, settings
export type Lang = 'fa' | 'en';
export type Theme = 'light' | 'dark' | 'auto';
export type MotionLevel = 'full' | 'soft' | 'off';

export interface Customer {
  id: string;
  name: string;
  tel: string;
  createdAt: number;
  photo?: string;
}

export interface Measurement {
  id: string;
  customerId: string;
  template: string;
  values: number[];
  note: string;
  date: number;
  body?: string; // free-form body-shape note
}

export interface Template {
  id: string;
  name: string;
  fields: string[]; // localized field ids resolved via i18n (`f.<id>`)
  builtin?: boolean;
}

export type Stage = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type PhotoKind = 'model' | 'fabric' | 'fitting' | 'other';

export interface Order {
  id: string;
  customerId: string;
  model: string;
  fabric: string;
  price: number;
  paid: number;
  stage: Stage;
  deliveryDate: string; // ISO yyyy-mm-dd (Gregorian)
  createdAt: number;
  fix: string;
  photos: string[];
}

export interface Photo {
  id: string;
  orderId: string;
  data: string; // dataURL (WebP/JPEG)
  kind: PhotoKind;
  createdAt: number;
}

export interface Fitting {
  id: string;
  orderId: string;
  date: string; // ISO
  note: string;
}

export interface Alteration {
  id: string;
  orderId: string;
  text: string;
  done: boolean;
}

export interface Payment {
  id: string;
  orderId: string;
  amount: number;
  method: string; // 'cash' | 'card' | 'online' | ...
  date: number;
}

export interface Settings {
  key: string;
  value: any;
}

export const STAGES: string[] = [
  'registered', 'cut', 'sewing', 'fitting', 'alter', 'ready', 'delivered'
];

// Built-in measurement templates (field ids resolved through i18n)
export const BUILTIN_TEMPLATES: Omit<Template, 'builtin'>[] = [
  { id: 'shirt', name: 'shirt', fields: ['chest', 'waist', 'hips', 'shoulder', 'sleeve', 'length'] },
  { id: 'manto', name: 'manto', fields: ['chest', 'waist', 'hips', 'shoulder', 'sleeve', 'upperArm', 'mantoLength'] },
  { id: 'pants', name: 'pants', fields: ['waist', 'hips', 'pantsLength', 'crotch', 'thigh', 'hem'] },
  { id: 'skirt', name: 'skirt', fields: ['waist', 'hips', 'skirtLength'] }
];
