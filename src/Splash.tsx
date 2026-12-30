import { useEffect, useRef, useState } from 'preact/hooks';
import { getLang, t } from './i18n';
import { getSetting, setSetting } from './db';

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 844" direction="rtl" class="spsvg">
<style>
text{font-family:Vazirmatn,Tahoma,sans-serif;text-anchor:middle}
#rise{transform:translateY(-90px);animation:rise .6s 2.3s cubic-bezier(.22,1,.36,1) backwards}
#morph{transform-origin:195px 400px;animation:morph .4s 1s cubic-bezier(.65,0,.2,1) backwards}
#breathe{transform-origin:195px 508px;animation:breathe 3s 3s ease-in-out infinite}
#float{animation:float 1s ease-in-out}
#pupils{animation:look 1s ease-in-out}
#eyes{transform-origin:195px 392px;animation:blink 3.6s 2.05s infinite}
.detail{animation:fade .35s 1.3s backwards}
.pin{animation:drop .5s cubic-bezier(.34,1.56,.64,1) backwards}
#p1{animation-delay:1.4s}#p2{animation-delay:1.49s}#p3{animation-delay:1.58s}
.sway{animation:sway 2.6s 2.2s ease-in-out infinite}
#tape{stroke-dasharray:300;animation:draw .4s 2s ease-out backwards}
#ticks{animation:fade .2s 2.35s backwards}
.in{animation:up .5s cubic-bezier(.22,1,.36,1) backwards}
#aura{animation:fade .8s 2.3s backwards}
@keyframes rise{from{transform:translateY(0)}}
@keyframes morph{from{transform:scale(9)}}
@keyframes breathe{50%{transform:scale(1.025,.975)}}
@keyframes float{40%{transform:translateY(-6px)}70%{transform:translateY(3px)}}
@keyframes look{25%{transform:translateX(-6px)}60%{transform:translateX(6px)}}
@keyframes blink{0%,6%,100%{transform:scaleY(1)}3%{transform:scaleY(.08)}}
@keyframes drop{from{transform:translateY(-260px);opacity:0}}
@keyframes sway{25%{transform:translateX(3px)}75%{transform:translateX(-3px)}}
@keyframes draw{from{stroke-dashoffset:300}}
@keyframes fade{from{opacity:0}}
@keyframes up{from{opacity:0;transform:translateY(24px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
<radialGradient id="a"><stop stop-color="#FF9CC2" stop-opacity=".55"/><stop offset="1" stop-color="#FF9CC2" stop-opacity="0"/></radialGradient>
<radialGradient id="b"><stop stop-color="#8FB4FF" stop-opacity=".55"/><stop offset="1" stop-color="#8FB4FF" stop-opacity="0"/></radialGradient>
<radialGradient id="c"><stop stop-color="#FFD466" stop-opacity=".5"/><stop offset="1" stop-color="#FFD466" stop-opacity="0"/></radialGradient>
</defs>
<rect width="390" height="844" fill="#F3F4F8"/>
<g id="aura"><circle cx="40" cy="60" r="260" fill="url(#c)"/><circle cx="230" cy="20" r="280" fill="url(#a)"/><circle cx="390" cy="230" r="280" fill="url(#b)"/></g>
<g id="rise"><g id="breathe">
 <g id="p1" class="pin"><g class="sway"><path d="M160 330L135 258" stroke="#8A90A8" stroke-width="4" stroke-linecap="round"/><circle cx="135" cy="258" r="15" fill="#FFC93C"/></g></g>
 <g id="p2" class="pin"><g class="sway"><path d="M197 325L204 234" stroke="#8A90A8" stroke-width="4" stroke-linecap="round"/><circle cx="204" cy="234" r="17" fill="#3D6FD9"/></g></g>
 <g id="p3" class="pin"><g class="sway"><path d="M230 332L260 265" stroke="#8A90A8" stroke-width="4" stroke-linecap="round"/><circle cx="260" cy="265" r="14" fill="#fff" stroke="#D5D8E6" stroke-width="2"/></g></g>
 <g id="morph"><path id="body" d="M195 310C255 296 325 345 323 420C321 488 265 508 195 508C125 508 69 488 67 420C65 345 135 296 195 310Z" fill="#E4475B"/></g>
 <g class="detail" fill="none" stroke="#C92F46" stroke-width="5" stroke-linecap="round">
  <path d="M195 315Q189 332 195 345M148 317Q104 360 112 430M242 317Q286 360 278 430"/>
  <path d="M95 368Q108 343 133 332" stroke="#FF8190" stroke-width="10"/></g>
 <path id="tape" d="M70 443Q195 492 320 443" fill="none" stroke="#FFC93C" stroke-width="24"/>
 <path id="ticks" d="M90 442v9M110 448v7M130 453v9M150 457v7M170 459v9M190 460v7M210 460v9M230 458v7M250 454v9M270 449v7M290 444v9" stroke="#1F2440" stroke-width="2"/></g>
<g id="float">
 <g id="eyes"><circle cx="153" cy="392" r="21" fill="#fff"/><circle cx="237" cy="388" r="21" fill="#fff"/>
  <g id="pupils" fill="#12152A"><circle cx="156" cy="393" r="12"/><circle cx="234" cy="389" r="12"/><circle cx="160" cy="388" r="4" fill="#fff"/><circle cx="238" cy="384" r="4" fill="#fff"/></g></g>
 <path d="M178 409Q195 425 212 407" fill="none" stroke="#12152A" stroke-width="5" stroke-linecap="round"/></g></g>
<g class="in" style="animation-delay:2.4s"><text x="195" y="520" font-size="30" font-weight="800" fill="#1F2440">${'به کوک خوش آمدی'}</text></g>
<g class="in" style="animation-delay:2.48s"><text x="195" y="560" font-size="15" fill="#5A6078">${'دفتر دیجیتال خیاطی و مزون'}</text></g>
<g class="in spbtn" style="animation-delay:2.56s"><rect x="28" y="728" width="334" height="56" rx="16" fill="#1F2440"/><text x="195" y="763" font-size="17" font-weight="700" fill="#fff">${'شروع کنیم'}</text></g>
</svg>`;

export function Splash({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(true);
  const readyAt = useRef(0);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;
    const start = async () => {
      let seen = false;
      try {
        seen = await getSetting<boolean>('splashSeen', false);
        await setSetting('splashSeen', true);
      } catch { /* storage can be unavailable in private mode */ }
      if (cancelled || !ref.current) return;
      readyAt.current = Date.now();
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (seen && !reduced) {
        ref.current.getAnimations({ subtree: true }).forEach((a) => { try { a.currentTime = 2300; } catch {} });
      }
      timer = window.setTimeout(() => finish(), reduced ? 250 : seen ? 1200 : 3200);
    };
    void start();
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finish = () => { setShown(false); onDone(); };
  const tap = () => { if (Date.now() - readyAt.current > 800) finish(); };

  if (!shown) return null;
  const localized = SVG
    .replace('direction="rtl"', `direction="${getLang() === 'fa' ? 'rtl' : 'ltr'}"`)
    .replace('به کوک خوش آمدی', t('splash.title'))
    .replace('دفتر دیجیتال خیاطی و مزون', t('splash.sub'))
    .replace('شروع کنیم', t('splash.start'));
  return (
    <div class="splash" ref={ref} onClick={tap} dangerouslySetInnerHTML={{ __html: localized }} />
  );
}
