import { useRef } from 'preact/hooks';
import { useApp } from '../store';
import { Icon } from '../icons';
import { t, getLang } from '../i18n';
import { download } from '../util';
import { requestNotificationPermission, syncReminders } from '../notifications';

export function More() {
  const ctx = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const setLang = (l: 'fa' | 'en') => ctx.setLang(l);
  const setTheme = (th: 'light' | 'dark' | 'auto') => ctx.setTheme(th);
  const setMotion = (m: 'full' | 'soft' | 'off') => ctx.setMotion(m);

  const saveName = () => ctx.setMe(nameRef.current?.value?.trim() || '');
  const backup = async () => { const j = await ctx.backup(); download('kook-backup.json', j); ctx.toast(t('more.backupDone')); };
  const onRestore = async (e: Event) => {
    const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return;
    const txt = await f.text(); try { await ctx.restore(txt); ctx.toast(t('more.restoreDone')); } catch { ctx.toast(t('g.error')); }
    (e.target as HTMLInputElement).value = '';
  };
  const setPin = () => {
    const p = prompt(getLang() === 'fa' ? 'کد PIN جدید (خالی = حذف):' : 'New PIN (empty to remove):', '');
    if (p !== null) ctx.setPin(p || null);
  };
  const notif = async () => {
    try {
      const permission = await requestNotificationPermission();
      if (permission === 'granted') {
        await syncReminders(ctx.data.customers, ctx.data.orders, ctx.data.fittings);
        ctx.toast(getLang() === 'fa' ? 'یادآورها فعال شد.' : 'Reminders enabled.');
      } else if (permission === 'unsupported') {
        ctx.toast(getLang() === 'fa' ? 'این دستگاه از اعلان پشتیبانی نمی‌کند.' : 'This device does not support notifications.');
      } else {
        ctx.toast(getLang() === 'fa' ? 'بدون اجازه اعلان، یادآوری فعال نمی‌شود.' : 'Allow notifications to enable reminders.');
      }
    } catch { ctx.toast(t('g.error')); }
  };
  const replay = () => window.dispatchEvent(new CustomEvent('kook:replay'));

  return (
    <div>
      <h1>{t('more.title')}</h1>

      <label>{t('more.name')}
        <input ref={nameRef} defaultValue={ctx.ui.me} />
      </label>
      <button class="go" onClick={saveName}>{t('more.callMe')}</button>

      <h2>{t('more.language')}</h2>
      <div class="seg">
        <button class={getLang() === 'fa' ? 'on' : ''} onClick={() => setLang('fa')}>فارسی</button>
        <button class={getLang() === 'en' ? 'on' : ''} onClick={() => setLang('en')}>English</button>
      </div>

      <h2>{t('more.theme')}</h2>
      <div class="seg">
        <button class={ctx.ui.theme === 'light' ? 'on' : ''} onClick={() => setTheme('light')}>{t('more.themeLight')}</button>
        <button class={ctx.ui.theme === 'dark' ? 'on' : ''} onClick={() => setTheme('dark')}>{t('more.themeDark')}</button>
        <button class={ctx.ui.theme === 'auto' ? 'on' : ''} onClick={() => setTheme('auto')}>{t('more.themeAuto')}</button>
      </div>

      <h2>{t('more.motion')}</h2>
      <div class="seg">
        <button class={ctx.ui.motion === 'full' ? 'on' : ''} onClick={() => setMotion('full')}>{t('more.motionFull')}</button>
        <button class={ctx.ui.motion === 'soft' ? 'on' : ''} onClick={() => setMotion('soft')}>{t('more.motionSoft')}</button>
        <button class={ctx.ui.motion === 'off' ? 'on' : ''} onClick={() => setMotion('off')}>{t('more.motionOff')}</button>
      </div>

      <h2>{t('more.pin')}</h2>
      <button class="card wide" onClick={setPin}><Icon name="i-lock" cls="ic" /> {ctx.ui.pin ? t('g.delete') : t('more.pin')}</button>

      <h2>{t('more.notifications')}</h2>
      <button class="card wide" onClick={notif}><Icon name="i-bell" cls="ic" /> {t('more.notifications')}</button>

      <h2>{t('more.backup')} / {t('more.restore')}</h2>
      <div class="row">
        <button class="card grow" onClick={backup}><Icon name="i-backup" cls="ic" /> {t('more.backup')}</button>
        <button class="card grow" onClick={() => fileRef.current?.click()}><Icon name="i-restore" cls="ic" /> {t('more.restore')}</button>
        <input ref={fileRef} type="file" accept="application/json" hidden onChange={onRestore} />
      </div>

      <h2>{t('more.subscription')}</h2>
      <p class="card muted">{t('more.dataNote')}</p>

      <button class="card wide" onClick={replay}><Icon name="i-add" cls="ic" /> {t('more.replay')}</button>
      <p class="muted center">{t('more.about')}</p>
    </div>
  );
}
