import { useEffect, useState } from 'preact/hooks';
import { useApp } from './store';
import { IconDefs, Icon } from './icons';
import { Hero } from './hero';
import { Splash } from './Splash';
import { Today } from './screens/Today';
import { Customers } from './screens/Customers';
import { Profile } from './screens/Profile';
import { NewOrder } from './screens/NewOrder';
import { OrderDetails } from './screens/OrderDetails';
import { Calendar } from './screens/Calendar';
import { More } from './screens/More';
import { t } from './i18n';

const NAV: { s: string; ic: string; label: string; center?: boolean }[] = [
  { s: 'today', ic: 'i-today', label: 'nav.today' },
  { s: 'customers', ic: 'i-customers', label: 'nav.customers' },
  { s: 'add', ic: 'i-add', label: 'nav.newOrder', center: true },
  { s: 'cal', ic: 'i-calendar', label: 'nav.calendar' },
  { s: 'more', ic: 'i-settings', label: 'nav.more' }
];

export function App() {
  const ctx = useApp();
  const { ui, ready } = ctx;
  const [splash, setSplash] = useState(true);
  // Start locked when a PIN is restored; do not relock after the user unlocks it.
  const [unlocked, setUnlocked] = useState(false);
  const [pinIn, setPinIn] = useState('');

  useEffect(() => {
    const onReplay = () => setSplash(true);
    window.addEventListener('kook:replay', onReplay);
    return () => window.removeEventListener('kook:replay', onReplay);
  }, []);

  useEffect(() => {
    if (ready) setUnlocked(!ui.pin);
    // The PIN is read during boot; later PIN edits should not lock the current session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    const r = document.documentElement;
    r.classList.toggle('no-motion', ui.motion === 'off');
    r.dataset.motion = ui.motion;
  }, [ui.motion]);

  if (!ready) return <div class="loading">{t('g.loading')}</div>;

  const locked = !!ui.pin && !unlocked;
  const active = ui.route.screen === 'person' ? 'customers' : ui.route.screen;
  const Screen = {
    today: <Today />, customers: <Customers />, person: <Profile />,
    add: <NewOrder />, order: <OrderDetails />, cal: <Calendar />, more: <More />
  }[ui.route.screen] || <Today />;

  const submitPin = () => {
    if (pinIn === ui.pin) {
      setUnlocked(true);
      setPinIn('');
    } else {
      setPinIn('');
      ctx.toast(t('g.error'));
    }
  };

  return (
    <div class="app">
      <IconDefs />
      {splash && <Splash onDone={() => setSplash(false)} />}

      {locked && (
        <div class="lock">
          <div class="lockbox">
            <Icon name="i-lock" cls="lockic" />
            <h2>{t('more.pinSet')}</h2>
            <input type="password" inputmode="numeric" autoFocus value={pinIn}
              onInput={(e) => setPinIn((e.target as HTMLInputElement).value)}
              onKeyDown={(e) => { if (e.key === 'Enter') submitPin(); }}
              placeholder="••••" aria-label={t('more.pinSet')} />
            <button class="go" onClick={submitPin}>{t('g.confirm')}</button>
          </div>
        </div>
      )}

      <Hero />
      <main key={`${ui.route.screen}:${ui.route.id || ''}`}>
        {Screen}
      </main>

      <nav aria-label={t('nav.more')}>
        {NAV.map((n) => (
          <button key={n.s} class={n.center ? 'nav-add' : ''} aria-current={active === n.s ? 'page' : undefined}
            onClick={() => ctx.go(n.s)}>
            <span class="ic"><Icon name={n.ic} /></span>
            <span class="lbl">{t(n.label)}</span>
          </button>
        ))}
      </nav>

      {ui.toast && (
        <div class="toast" role="status">
          <span>{ui.toast.msg}</span>
          {ui.toast.undo && <button class="undo" onClick={() => { ui.toast!.undo!(); ctx.clearToast(); }}>{t('g.undo')}</button>}
        </div>
      )}
    </div>
  );
}
