import { useEffect, useRef, useState } from 'preact/hooks';
import { useApp } from './store';
import { Icon } from './icons';
import { ensureAudio, speak, talk } from './sound';
import { getLang, heroLine, t, pokeLine, stageLine } from './i18n';
import { daysLeft } from './jalali';

const STEP_ICONS = ['i-order', 'i-cut', 'i-sewing', 'i-customers', 'i-alter', 'i-delivery', 'i-delivery'];

interface Info { color: string; props: { i: string; x: number; y: number }[]; line: string; mood: string; }

function heroInfo(ctx: ReturnType<typeof useApp>): Info {
  const { data, ui } = ctx;
  const route = ui.route;
  const me = ui.me || (getLang() === 'fa' ? 'رفیق' : 'friend');
  const whoName = (id?: string) => data.customers.find((c) => c.id === id)?.name || '';

  switch (route.screen) {
    case 'today': {
      const op = ctx.openOrders();
      const late = op.filter((o) => daysLeft(o.deliveryDate) < 0).length;
      const h = new Date().getHours();
      const greet = h < 12 ? heroLine('todayMorning', { name: me }) : h < 18 ? heroLine('todayNoon', { name: me }) : heroLine('todayNight', { name: me });
      const tail = late ? heroLine('todayLate', { n: late })
        : op.length ? heroLine('todayOpen', { n: op.length })
        : heroLine('todayEmpty');
      return { color: '#E4475B', props: P('i-today', 'i-reminder'), line: greet + ' ' + tail, mood: late ? 'sad' : op.length ? '' : 'wow' };
    }
    case 'customers':
      return data.customers.length
        ? { color: '#3D6FD9', props: P('i-customers', 'i-add'), line: heroLine('people', { n: data.customers.length }), mood: '' }
        : { color: '#3D6FD9', props: P('i-customers', 'i-add'), line: heroLine('peopleFirst'), mood: 'wow' };
    case 'person':
      return { color: '#7A55D6', props: P('i-measure', 'i-pattern'), line: heroLine('profile', { name: whoName(route.id) }), mood: '' };
    case 'add':
      return { color: '#E0661B', props: P('i-fabric', 'i-order'), line: heroLine('add'), mood: 'wow' };
    case 'order': {
      const o = data.orders.find((x) => x.id === route.id);
      const ic = o ? STEP_ICONS[o.stage] : 'i-delivery';
      return { color: '#178563', props: P(ic, 'i-delivery'), line: o ? stageLine(o.stage) : '', mood: o && o.stage === 6 ? 'love' : '' };
    }
    case 'cal':
      return { color: '#3B3F8F', props: P('i-calendar', 'i-reminder'), line: heroLine('calendar'), mood: '' };
    case 'more':
      return { color: '#C73C74', props: P('i-settings', 'i-templates'), line: ui.me ? heroLine('more', { name: ui.me }) : heroLine('moreNoName'), mood: '' };
    default:
      return { color: '#E4475B', props: P('i-today', 'i-reminder'), line: '', mood: '' };
  }
}
function P(a: string, b: string) {
  return [
    { i: a, x: 18, y: 105 }, { i: b, x: 310, y: 120 },
    { i: a, x: 330, y: 200 }, { i: b, x: 26, y: 195 }
  ];
}

export function Hero() {
  const ctx = useApp();
  const { ui, kook, data } = ctx;
  const [typed, setTyped] = useState('');
  const baseMood = useRef('');
  const moodRef = useRef(kook.mood);
  const taps = useRef(0);
  const heroRef = useRef<HTMLDivElement>(null);
  moodRef.current = kook.mood;

  const info = heroInfo(ctx);
  const contextKey = [
    ui.route.screen, ui.route.id || '', ui.lang, ui.me,
    data.customers.length,
    data.orders.map((o) => `${o.id}:${o.stage}`).join(',')
  ].join('|');

  // Keep the greeting in sync with navigation, language and data changes.
  useEffect(() => {
    baseMood.current = info.mood;
    ctx.say(info.line, info.mood);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contextKey]);

  // Typewriter. Speech is started once; the mouth and WebAudio blips follow the text.
  useEffect(() => {
    setTyped('');
    if (!kook.line) {
      ctx.stopTalk();
      return;
    }
    let i = 0;
    if (!ui.muted) speak(kook.line, false);
    const id = window.setInterval(() => {
      i++;
      setTyped(kook.line.slice(0, i));
      talk(i, ui.muted, kook.line);
      if (i >= kook.line.length) {
        window.clearInterval(id);
        ctx.stopTalk();
      }
    }, 35);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kook.seq]);

  // Clear transient celebration moods back to the route's base mood.
  useEffect(() => {
    if (kook.mood === 'yay') {
      const id = window.setTimeout(() => ctx.setMood(baseMood.current), 1600);
      return () => window.clearTimeout(id);
    }
  }, [kook.mood, kook.seq]);

  // Pupil tracking and input focus.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const f = heroRef.current?.querySelector('.face') as SVGElement | null;
      const p = f?.querySelector('.pup') as SVGGElement | null;
      if (!p || !f) return;
      const r = f.getBoundingClientRect();
      const dx = e.clientX - (r.x + r.width / 2);
      const dy = e.clientY - (r.y + 50);
      const d = Math.hypot(dx, dy) || 1;
      p.style.transform = `translate(${(dx / d) * 11}px, ${(dy / d) * 11}px)`;
    };
    const focus = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      if (el.matches('input,textarea')) {
        const r = el.getBoundingClientRect();
        const f = heroRef.current?.querySelector('.face') as SVGElement | null;
        const p = f?.querySelector('.pup') as SVGGElement | null;
        if (p && f) {
          const fr = f.getBoundingClientRect();
          p.style.transform = `translate(${(r.x + r.width / 2 - (fr.x + fr.width / 2)) / 40}px, 6px)`;
        }
        ctx.say(heroLine('typing'));
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('focusin', focus);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('focusin', focus);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Idle sleep/wake, with a ref so the listener never captures a stale mood.
  useEffect(() => {
    let timer: number | undefined;
    const arm = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (moodRef.current !== 'sleep') {
          ctx.setMood('sleep');
          ctx.say(heroLine('sleep'), 'sleep');
        }
      }, 20000);
    };
    const wake = () => {
      ensureAudio();
      if (moodRef.current === 'sleep') ctx.say(heroLine('wake'), 'wow');
      arm();
    };
    arm();
    window.addEventListener('pointerdown', wake, true);
    return () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener('pointerdown', wake, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPoke = (e: any) => {
    if (e.target.closest('.mute')) return;
    ensureAudio();
    taps.current++;
    if (taps.current % 3 === 0) {
      ctx.say(heroLine('love'), 'love');
    } else {
      ctx.say(pokeLine(), 'yay');
    }
    (navigator as any).vibrate?.(30);
  };

  const resolvedMood = kook.mood || info.mood || 'normal';
  const heroCls = ['hero', kook.talking ? 'talk' : '', resolvedMood === 'yay' ? 'yay' : ''].filter(Boolean).join(' ');

  return (
    <div class={heroCls} style={`--h:${info.color}`} ref={heroRef} onClick={onPoke} data-testid="hero" data-m={resolvedMood}>
      <div class="say" role="status">{typed || info.line}</div>
      {info.props.map((p, n) => (
        <svg key={n} class="prop" viewBox="0 0 24 24" style={`left:${p.x / 390 * 100}%;top:${p.y}px;animation-delay:-${n * 0.6}s,${n * 0.1}s`}><use href={`#${p.i}`} /></svg>
      ))}
      <Face />
      <button class="mute" aria-label={ui.muted ? t('i-sound') : t('i-mute')} onClick={(e) => { e.stopPropagation(); ctx.setMuted(!ui.muted); }}>
        <Icon name={ui.muted ? 'i-sound' : 'i-mute'} />
      </button>
    </div>
  );
}

// The Kook face (appendix C) with mood sub-paths.
function Face() {
  return (
    <svg class="face" viewBox="0 0 250 150" aria-hidden="true">
      <g class="eyes">
        <g class="lid">
          <circle cx="60" cy="55" r="34" fill="#fff" />
          <circle cx="190" cy="50" r="34" fill="#fff" />
          <g class="pup" fill="#12152A">
            <circle cx="62" cy="57" r="19" /><circle cx="188" cy="52" r="19" />
            <circle cx="69" cy="49" r="7" fill="#fff" /><circle cx="195" cy="44" r="7" fill="#fff" />
          </g>
        </g>
      </g>
      <path class="happy" d="M30 62q30-42 60 0M160 57q30-42 60 0" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" />
      <path class="frown" d="M95 118q30-30 60-3" fill="none" stroke="#12152A" stroke-width="10" stroke-linecap="round" />
      <ellipse class="open" cx="125" cy="112" rx="26" ry="21" fill="#12152A" />
      <g fill="#fff">
        <path class="heart" d="M60 92C0 52 25 5 60 34C95 5 120 52 60 92Z" />
        <path class="heart" d="M190 87C130 47 155 0 190 29C225 0 250 47 190 87Z" />
      </g>
      <path class="smile" d="M92 98q33 40 66-3" fill="none" stroke="#12152A" stroke-width="10" stroke-linecap="round" />
      <g class="brow" stroke="#fff" stroke-width="9" stroke-linecap="round"><path d="M28 24L80 6M222 20L170 3" /></g>
      <ellipse cx="32" cy="103" rx="18" ry="10" fill="#fff" opacity=".35" />
      <ellipse cx="220" cy="97" rx="18" ry="10" fill="#fff" opacity=".35" />
    </svg>
  );
}
