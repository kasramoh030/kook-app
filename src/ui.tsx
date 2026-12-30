import { useEffect, useState } from 'preact/hooks';
import { h, type ComponentChildren } from 'preact';
import { Icon } from './icons';
import { num } from './util';
import { t, fmtNum, getLang } from './i18n';
import { monthGrid, jalaliParts, monthName, isoFromJalali, addDays, isoToday, fmtDate } from './jalali';

// Stage progress meter (yellow tape with increments) — width = (stage+1)/7.
export function Tape({ stage }: { stage: number }) {
  return (
    <div class="tape"><i style={`width:${(stage + 1) / 7 * 100}%`} /></div>
  );
}

export function Card({ children, onclick, cls }: { children: ComponentChildren; onclick?: () => void; cls?: string }) {
  return <button class={`card ${cls || ''}`} onClick={onclick}>{children}</button>;
}

// Numeric input that accepts Persian/Arabic digits and reports a number.
export function NumInput({ value, onInput, placeholder, id, integer = false }: { value: number; onInput: (n: number) => void; placeholder: string; id?: string; integer?: boolean }) {
  const [txt, setTxt] = useState(String(value || ''));
  useEffect(() => {
    // Keep the visible text in sync when a parent resets a field, without
    // rewriting Persian digits while the user is typing.
    if (num(txt) !== value) setTxt(value ? String(value) : '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <input id={id} inputmode={integer ? 'numeric' : 'decimal'} placeholder={placeholder} value={txt}
      onInput={(e) => {
        const v = (e.target as HTMLInputElement).value;
        setTxt(v);
        const n = num(v);
        onInput(integer ? Math.round(n) : n);
      }} />
  );
}

// Full Jalali month-grid date picker.
export function DatePicker({ value, onChange }: { value: string; onChange: (iso: string) => void }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => jalaliParts(value));
  useEffect(() => { setView(jalaliParts(value)); }, [value]);
  const cells = monthGrid(view.jy, view.jm);
  const week = getLang() === 'fa'
    ? ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
    : ['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr'];

  const shift = (dm: number) => {
    let m = view.jm + dm, y = view.jy;
    if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; }
    setView({ jy: y, jm: m, jd: 1 });
  };

  return (
    <div class="dp">
      <button type="button" class="fieldbtn" onClick={() => setOpen(!open)}>
        <Icon name="i-calendar" cls="ic" /> {fmtDate(value, false)}
      </button>
      {open && (
        <div class="dp-pop">
          <div class="dp-head">
            <button type="button" class="mini" onClick={() => shift(-1)}>◀</button>
            <span>{monthName(view.jm)} {fmtNum(view.jy)}</span>
            <button type="button" class="mini" onClick={() => shift(1)}>▶</button>
          </div>
          <div class="dp-week">{week.map((w, i) => <span key={i}>{w}</span>)}</div>
          <div class="dp-grid">
            {cells.map((iso, i) => {
              const p = jalaliParts(iso);
              const other = p.jm !== view.jm;
              const sel = iso === value;
              return (
                <button type="button" key={i} class={`dp-cell ${other ? 'other' : ''} ${sel ? 'sel' : ''}`}
                  onClick={() => { onChange(iso); setOpen(false); }}>{fmtNum(p.jd)}</button>
              );
            })}
          </div>
          <button type="button" class="mini wide" onClick={() => { onChange(isoToday()); setOpen(false); }}>{getLang() === 'fa' ? 'امروز' : 'Today'}</button>
        </div>
      )}
    </div>
  );
}
