# Kook / کوک

A bilingual (Persian + English), mobile-first digital notebook for tailors and small ateliers.

## Web / PWA

```bash
npm install
npm run dev
npm run build
npm run preview
```

The production build uses Dexie/IndexedDB, local Vazirmatn and Lalezar fonts, a Web App Manifest, and a generated service worker for offline use. Photos are resized to at most 1280 px and stored as WebP data where the browser supports it. Money is stored as integer Toman; dates are stored as ISO and displayed in the Jalali calendar.

## Android / Capacitor

```bash
npm run build:android
npm run android
```

The Android project is in `android/`. Local Notifications are used for fitting and delivery reminders after the user grants notification permission in **More → Reminders**. The native launch splash uses the Kook pomegranate color `#E4475B`.

An APK/AAB still needs a local Android SDK and a compatible JDK (the Capacitor 7 template uses Java 21). No signing keys or credentials are stored in this repository.

## Data and backup

Customers, measurements, templates, orders, photos, fittings, alterations, payments, and settings are persisted locally. **More → Backup** downloads a JSON backup; **Restore** imports it on another device. Payment and photo deletion offers undo for six seconds.
