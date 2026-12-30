import type { Lang } from './types';

// Full bilingual dictionary. Persian is the hero language; English is added per request.
type Entry = { fa: string; en: string };

const D: Record<string, Entry> = {
  // ---- nav ----
  'nav.today': { fa: 'امروز', en: 'Today' },
  'nav.customers': { fa: 'مشتری‌ها', en: 'Customers' },
  'nav.newOrder': { fa: 'سفارش تازه', en: 'New order' },
  'nav.calendar': { fa: 'تقویم', en: 'Calendar' },
  'nav.more': { fa: 'بیشتر', en: 'More' },

  // ---- splash ----
  'splash.title': { fa: 'به کوک خوش آمدی', en: "Welcome to Kook" },
  'splash.sub': { fa: 'دفتر دیجیتال خیاطی و مزون', en: 'Digital tailor & atelier notebook' },
  'splash.start': { fa: 'شروع کنیم', en: "Let's start" },

  // ---- today ----
  'today.title': { fa: 'امروز', en: 'Today' },
  'today.openOrders': { fa: 'سفارش باز', en: 'Open orders' },
  'today.due': { fa: 'مانده حساب‌ها', en: 'Outstanding balance' },
  'today.near': { fa: 'تحویل‌های نزدیک', en: 'Upcoming deliveries' },
  'today.emptyNear': { fa: 'تا سه روز آینده تحویلی نداری.', en: 'Nothing due in the next three days.' },
  'today.in3': { fa: 'تا سه روز', en: 'within 3 days' },
  'today.todayDue': { fa: 'امروز', en: 'Today' },

  // ---- customers ----
  'customers.title': { fa: 'مشتری‌ها', en: 'Customers' },
  'customers.add': { fa: 'افزودن مشتری', en: 'Add customer' },
  'customers.name': { fa: 'نام مشتری', en: 'Customer name' },
  'customers.tel': { fa: 'تلفن', en: 'Phone' },
  'customers.search': { fa: 'جستجوی نام یا تلفن...', en: 'Search name or phone...' },
  'customers.firstHint': { fa: 'اولین مشتری‌ات کیه؟ معرفی کن!', en: "Who's your first customer? Introduce them!" },
  'customers.empty': { fa: 'هنوز مشتری‌ای نداری.', en: 'You have no customers yet.' },
  'customers.edit': { fa: 'ویرایش', en: 'Edit' },
  'customers.delete': { fa: 'حذف', en: 'Delete' },
  'customers.orders': { fa: 'سفارش‌ها', en: 'Orders' },
  'customers.measurements': { fa: 'اندازه‌ها', en: 'Measurements' },
  'customers.confirmDelete': { fa: 'حذف این مشتری و همه سفارش‌هایش؟', en: 'Delete this customer and all their orders?' },

  // ---- profile / measurements ----
  'profile.title': { fa: 'پرونده', en: 'Profile' },
  'profile.save': { fa: 'ذخیره اندازه‌ها', en: 'Save measurements' },
  'profile.history': { fa: 'تاریخچه اندازه‌ها', en: 'Measurement history' },
  'profile.copyPrev': { fa: 'کپی از قبلی', en: 'Copy from previous' },
  'profile.bodyNote': { fa: 'یادداشت فرم بدن', en: 'Body-shape note' },
  'profile.bodyGuide': { fa: 'راهنمای اندازه‌گیری', en: 'Measuring guide' },
  'profile.noHistory': { fa: 'تاریخچه‌ای نیست.', en: 'No history yet.' },
  'profile.cm': { fa: 'سانتی‌متر', en: 'cm' },
  'profile.addTemplate': { fa: 'قالب دلخواه', en: 'Custom template' },
  'profile.templateName': { fa: 'نام قالب', en: 'Template name' },
  'profile.templateFields': { fa: 'فیلدها (با ویرگول)', en: 'Fields (comma separated)' },

  // ---- new order ----
  'order.customer': { fa: 'مشتری', en: 'Customer' },
  'order.model': { fa: 'مدل لباس', en: 'Garment model' },
  'order.fabric': { fa: 'پارچه و متراژ', en: 'Fabric & meterage' },
  'order.photo': { fa: 'عکس مدل', en: 'Model photo' },
  'order.price': { fa: 'قیمت (تومان)', en: 'Price (Toman)' },
  'order.deposit': { fa: 'بیعانه (تومان)', en: 'Deposit (Toman)' },
  'order.delivery': { fa: 'تاریخ تحویل', en: 'Delivery date' },
  'order.submit': { fa: 'ثبت سفارش', en: 'Place order' },
  'order.needCustomer': { fa: 'اول یک مشتری اضافه کن.', en: 'Add a customer first.' },
  'order.addCustomer': { fa: 'افزودن مشتری', en: 'Add customer' },

  // ---- order details ----
  'details.stage': { fa: 'مرحله', en: 'Stage' },
  'details.back': { fa: 'برگشت به مرحله قبل', en: 'Go back a stage' },
  'details.payments': { fa: 'دریافتی‌ها', en: 'Payments' },
  'details.addPayment': { fa: 'ثبت دریافتی', en: 'Record payment' },
  'details.paymentAmount': { fa: 'مبلغ دریافتی', en: 'Amount received' },
  'details.paymentMethod': { fa: 'روش پرداخت', en: 'Method' },
  'details.cash': { fa: 'نقد', en: 'Cash' },
  'details.card': { fa: 'کارت', en: 'Card' },
  'details.online': { fa: 'آنلاین', en: 'Online' },
  'details.check': { fa: 'چک', en: 'Cheque' },
  'details.remaining': { fa: 'مانده', en: 'Remaining' },
  'details.alterations': { fa: 'اصلاحات', en: 'Alterations' },
  'details.addAlter': { fa: 'افزودن اصلاح', en: 'Add alteration' },
  'details.fittings': { fa: 'نوبت‌های پرو', en: 'Fittings' },
  'details.addFitting': { fa: 'افزودن نوبت پرو', en: 'Add fitting' },
  'details.fittingDate': { fa: 'تاریخ پرو', en: 'Fitting date' },
  'details.share': { fa: 'اشتراک رسید', en: 'Share receipt' },
  'details.call': { fa: 'تماس', en: 'Call' },
  'details.sms': { fa: 'پیامک آماده', en: 'Ready SMS' },
  'details.overBudget': { fa: 'مبلغ از مانده بیشتر است. با تأیید ثبت شود؟', en: 'Amount exceeds the balance. Confirm anyway?' },
  'details.receiptTitle': { fa: 'رسید', en: 'Receipt' },
  'details.deliveredToast': { fa: 'تحویل شد. خسته نباشی!', en: 'Delivered. Well done!' },

  // ---- calendar ----
  'calendar.title': { fa: 'تقویم تحویل', en: 'Delivery calendar' },
  'calendar.open': { fa: 'در صف تحویل', en: 'In queue' },
  'calendar.delivered': { fa: 'تحویل‌شده‌ها', en: 'Delivered' },
  'calendar.emptyOpen': { fa: 'سفارشی در صف تحویل نیست.', en: 'Nothing in the delivery queue.' },
  'calendar.emptyDelivered': { fa: 'هنوز چیزی تحویل نشده.', en: 'Nothing delivered yet.' },

  // ---- more / settings ----
  'more.title': { fa: 'بیشتر', en: 'More' },
  'more.name': { fa: 'اسم تو', en: 'Your name' },
  'more.callMe': { fa: 'صدام کن', en: 'Save' },
  'more.theme': { fa: 'تم', en: 'Theme' },
  'more.themeLight': { fa: 'روشن', en: 'Light' },
  'more.themeDark': { fa: 'تیره', en: 'Dark' },
  'more.themeAuto': { fa: 'خودکار', en: 'Auto' },
  'more.language': { fa: 'زبان', en: 'Language' },
  'more.replay': { fa: 'دیدن دوباره اسپلش', en: 'Replay splash' },
  'more.backup': { fa: 'پشتیبان‌گیری', en: 'Backup' },
  'more.restore': { fa: 'بازیابی', en: 'Restore' },
  'more.pin': { fa: 'قفل PIN', en: 'PIN lock' },
  'more.pinSet': { fa: 'باز کردن با PIN', en: 'Unlock with PIN' },
  'more.notifications': { fa: 'یادآوری‌ها', en: 'Reminders' },
  'more.subscription': { fa: 'اشتراک', en: 'Subscription' },
  'more.motion': { fa: 'شدت انیمیشن', en: 'Animation' },
  'more.motionFull': { fa: 'کامل', en: 'Full' },
  'more.motionSoft': { fa: 'ملایم', en: 'Soft' },
  'more.motionOff': { fa: 'خاموش', en: 'Off' },
  'more.restoreDone': { fa: 'بازیابی شد.', en: 'Restored.' },
  'more.backupDone': { fa: 'پشتیبان گرفته شد.', en: 'Backup saved.' },
  'more.dataNote': { fa: 'داده‌ها روی این دستگاه می‌مانند. پشتیبان بگیر تا گم نشوند.', en: 'Data stays on this device. Back up so nothing is lost.' },
  'more.about': { fa: 'کوک، دفتر دیجیتال خیاطی و مزون', en: 'Kook — digital tailor & atelier notebook' },

  // ---- field names ----
  'f.chest': { fa: 'دور سینه', en: 'Chest' },
  'f.waist': { fa: 'دور کمر', en: 'Waist' },
  'f.hips': { fa: 'دور باسن', en: 'Hips' },
  'f.shoulder': { fa: 'سرشانه', en: 'Shoulder' },
  'f.sleeve': { fa: 'قد آستین', en: 'Sleeve' },
  'f.length': { fa: 'قد پیراهن', en: 'Shirt length' },
  'f.upperArm': { fa: 'دور بازو', en: 'Upper arm' },
  'f.mantoLength': { fa: 'قد مانتو', en: 'Manto length' },
  'f.pantsLength': { fa: 'قد شلوار', en: 'Pants length' },
  'f.crotch': { fa: 'فاق', en: 'Crotch' },
  'f.thigh': { fa: 'دور ران', en: 'Thigh' },
  'f.hem': { fa: 'دمپا', en: 'Hem' },
  'f.skirtLength': { fa: 'قد دامن', en: 'Skirt length' },

  // ---- template names ----
  't.shirt': { fa: 'پیراهن', en: 'Shirt' },
  't.manto': { fa: 'مانتو', en: 'Manto' },
  't.pants': { fa: 'شلوار', en: 'Pants' },
  't.skirt': { fa: 'دامن', en: 'Skirt' },

  // ---- stage names ----
  's.registered': { fa: 'ثبت', en: 'Registered' },
  's.cut': { fa: 'برش', en: 'Cut' },
  's.sewing': { fa: 'دوخت', en: 'Sewing' },
  's.fitting': { fa: 'پرو', en: 'Fitting' },
  's.alter': { fa: 'اصلاح', en: 'Alter' },
  's.ready': { fa: 'آماده', en: 'Ready' },
  's.delivered': { fa: 'تحویل', en: 'Delivered' },

  // ---- generic ----
  'g.save': { fa: 'ذخیره', en: 'Save' },
  'g.cancel': { fa: 'انصراف', en: 'Cancel' },
  'g.confirm': { fa: 'تأیید', en: 'Confirm' },
  'g.delete': { fa: 'حذف', en: 'Delete' },
  'g.undo': { fa: 'برگرداندن', en: 'Undo' },
  'g.close': { fa: 'بستن', en: 'Close' },
  'g.none': { fa: 'ثبت نشده', en: 'Not set' },
  'g.add': { fa: 'افزودن', en: 'Add' },
  'g.back': { fa: 'بازگشت', en: 'Back' },
  'g.loading': { fa: 'در حال بارگذاری...', en: 'Loading...' },
  'g.error': { fa: 'مقدار واردشده درست نیست.', en: 'The entered value is incorrect.' },
  'i-sound': { fa: 'صدای کوک', en: 'Kook sound' },
  'i-mute': { fa: 'بی‌صدا کن', en: 'Mute sound' },
  'g.remaining': { fa: 'مانده', en: 'Remaining' }
};

// Stage-line lines (one per stage), exact Persian from spec + English.
const STAGE_LINES: Entry[] = [
  { fa: 'ثبتش کردم. حالا نوبت قیچیه!', en: "Registered. Now it's the scissors' turn!" },
  { fa: 'قرچ قرچ! با دقت ببُر.', en: 'Snip snip! Cut with care.' },
  { fa: 'چرخ داره می‌خونه!', en: 'The machine is singing!' },
  { fa: 'وقت پروئه. لبخند یادت نره!', en: "It's fitting time. Don't forget to smile!" },
  { fa: 'یک کم دست‌کاری و تمام.', en: 'A little tweak and done.' },
  { fa: 'آماده‌ست! خبرش کن.', en: "It's ready! Let them know." },
  { fa: 'تحویل شد! دمت گرم!', en: 'Delivered! Nice work!' }
];

// Success reactions keyed by word the toast starts with.
const SUCCESS: Record<string, Entry> = {
  'اندازه': { fa: 'اندازه‌ها رو سفت نگه داشتم!', en: "Got those measurements locked in!" },
  'دریافتی': { fa: 'جیرینگ! پول رسید.', en: "Cha-ching! Money's in." },
  'سفارش': { fa: 'ایول! سفارش تازه!', en: 'Nice! A fresh order!' },
  'مشتری': { fa: 'خوش اومد! دوست تازه داریم.', en: 'Welcome! A new friend.' },
  'اصلاحات': { fa: 'نوشتم، یادم می‌مونه.', en: "Noted, I'll remember." },
  'تحویل': { fa: 'آفرین! تحویل شد!', en: 'Bravo! Delivered!' },
  'عکس': { fa: 'وای چه مدل قشنگی!', en: 'Ooh, what a lovely design!' }
};

// Poke reactions (exact Persian + English).
const POKE: Entry[] = [
  { fa: 'آخ! قلقلکم اومد!', en: 'Ow! That tickles!' },
  { fa: 'چای یادت نره!', en: "Don't forget the tea!" },
  { fa: 'دستت طلا، استاد!', en: 'Golden hands, master!' },
  { fa: 'دو بار متر کن، یک بار ببُر!', en: 'Measure twice, cut once!' },
  { fa: 'من اینجام، خیالت راحت.', en: "I'm here, don't worry." }
];

// Hero greeting / context lines, with {name} and {n} placeholders.
const HERO: Record<string, Entry> = {
  'todayMorning': { fa: 'صبح بخیر {name} جان!', en: 'Good morning, {name}!' },
  'todayNoon': { fa: 'خسته نباشی {name} جان!', en: 'Rest well, {name}!' },
  'todayNight': { fa: 'شب بخیر {name} جان!', en: 'Good night, {name}!' },
  'todayLate': { fa: '{n} سفارش از تحویل عقب افتاده، با هم جمعش کنیم؟', en: '{n} orders are behind schedule. Shall we catch up?' },
  'todayOpen': { fa: '{n} لباس دست ماست. بزن بریم!', en: '{n} garments are with us. Let’s go!' },
  'todayEmpty': { fa: 'میز خلوته. یک سفارش تازه بگیریم؟', en: "Your table's clear. Shall we take a new order?" },
  'people': { fa: '{n} مشتری داری. کدومشون؟', en: 'You have {n} customers. Which one?' },
  'peopleFirst': { fa: 'اولین مشتری‌ات کیه؟ معرفی کن!', en: "Who's your first customer? Introduce them!" },
  'profile': { fa: 'متر دستمه! اندازه‌های {name} را بگو.', en: "Tape's in hand! Tell me {name}'s measurements." },
  'add': { fa: 'آخ‌جون، لباس تازه! چی می‌دوزیم؟', en: 'Aw, a fresh garment! What shall we sew?' },
  'calendar': { fa: 'بیا ببینیم چی کِی باید برسه.', en: "Let's see what's due when." },
  'more': { fa: 'من هواتو دارم {name} جان.', en: "I've got your back, {name}." },
  'moreNoName': { fa: 'اسمت چیه؟ دوست دارم صدات کنم.', en: "What's your name? I'd love to call you." },
  'love': { fa: 'وای، این‌همه توجه! دوستت دارم.', en: 'Wow, all this attention! I love you.' },
  'sleep': { fa: 'هیس... یه چرت کوچولو. صدام کن!', en: 'Shh... a little nap. Wake me!' },
  'wake': { fa: 'اِ! بیدارم، بیدارم!', en: "Hey! I'm awake, awake!" },
  'typing': { fa: 'حواسم هست، بنویس!', en: "I'm watching, type away!" }
};

let current: Lang = 'fa';
export const getLang = () => current;
export const setLang = (l: Lang) => { current = l; };

export function t(key: string, params?: Record<string, string | number>): string {
  const e = D[key] || HERO[key];
  if (!e) return key;
  let s = e[current] ?? e.fa;
  if (params) for (const k in params) s = s.replace(new RegExp(`\\{${k}\\}`, 'g'), String(params[k]));
  return s;
}

export function tField(id: string): string { return t('f.' + id); }
export function tTemplate(id: string): string { return t('t.' + id); }
export function tStage(i: number): string { return t('s.' + STAGES_KEYS[i]); }
const STAGES_KEYS = ['registered', 'cut', 'sewing', 'fitting', 'alter', 'ready', 'delivered'];

export function stageLine(i: number): string { return STAGE_LINES[i]?.[current] ?? STAGE_LINES[i]?.fa ?? ''; }
export function successLine(word: string): string | null {
  const e = SUCCESS[word];
  return e ? (e[current] ?? e.fa) : null;
}
let pokeIdx = 0;
export function pokeLine(): string {
  const e = POKE[pokeIdx++ % POKE.length];
  return e[current] ?? e.fa;
}
export function heroLine(key: string, params?: Record<string, string | number>): string {
  return t(key, params);
}

// Number / money formatting per locale.
export function fmtNum(n: number): string {
  if (current === 'fa') return new Intl.NumberFormat('fa-IR').format(n);
  return new Intl.NumberFormat('en-US').format(n);
}
export function fmtMoney(n: number): string {
  return current === 'fa' ? `${fmtNum(n)} تومان` : `${fmtNum(n)} Toman`;
}
export const dir = () => (current === 'fa' ? 'rtl' : 'ltr');
export const isFa = () => current === 'fa';
