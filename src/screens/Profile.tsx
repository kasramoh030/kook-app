import { useEffect, useState } from 'preact/hooks';
import { useApp } from '../store';
import { Icon } from '../icons';
import { NumInput } from '../ui';
import { t, tField, tTemplate, fmtNum, getLang } from '../i18n';
import { fmtDate } from '../jalali';

const PART: Record<string, string> = {
  chest: 'chest', waist: 'waist', hips: 'hips', shoulder: 'shoulder',
  sleeve: 'arm', upperArm: 'arm', length: 'shirt', mantoLength: 'manto',
  pantsLength: 'leg', crotch: 'crotch', thigh: 'leg', hem: 'leg', skirtLength: 'skirt'
};

export function Profile() {
  const ctx = useApp();
  const id = ctx.ui.route.id!;
  const c = ctx.data.customers.find((x) => x.id === id);
  const templates = ctx.data.templates;
  const [tmpl, setTmpl] = useState(templates[0]?.id || 'shirt');
  const [vals, setVals] = useState<number[]>([]);
  const [note, setNote] = useState('');
  const [body, setBody] = useState('');
  const [active, setActive] = useState('');

  const tm = templates.find((x) => x.id === tmpl);
  const existing = ctx.data.measurements.find((m) => m.customerId === id && m.template === tmpl);
  const history = ctx.data.measurements.filter((m) => m.customerId === id).sort((a, b) => b.date - a.date);

  useEffect(() => {
    const m = ctx.data.measurements.find((x) => x.customerId === id && x.template === tmpl);
    setVals(m ? [...m.values] : []);
    setNote(m?.note || '');
    setBody(m?.body || '');
  }, [tmpl, id, ctx.data.measurements]);

  if (!c) return <p class="card">{t('customers.empty')}</p>;

  const save = async () => {
    const m = ctx.data.measurements.find((x) => x.customerId === id && x.template === tmpl);
    await ctx.saveMeasurement({ id: m?.id, customerId: id, template: tmpl, values: vals, note, body, date: Date.now() });
    ctx.toast(t('profile.save'));
  };
  const copyPrev = () => {
    const prev = history.find((m) => m.template === tmpl);
    if (prev) { setVals([...prev.values]); setNote(prev.note); setBody(prev.body || ''); }
  };
  const editCustomer = async () => {
    const name = prompt(getLang() === 'fa' ? 'نام جدید:' : 'New name:', c.name);
    const tel = prompt(getLang() === 'fa' ? 'تلفن جدید:' : 'New phone:', c.tel);
    if (name != null) await ctx.updateCustomer({ ...c, name: name || c.name, tel: tel ?? c.tel });
  };

  return (
    <div>
      <h1>{c.name}</h1>
      <div class="row">
        <button class="iconbtn" aria-label={t('customers.edit')} onClick={editCustomer}><Icon name="i-edit" /></button>
        <button class="iconbtn danger" aria-label={t('customers.delete')}
          onClick={() => { if (confirm(t('customers.confirmDelete'))) { ctx.deleteCustomer(id); ctx.go('customers'); } }}><Icon name="i-trash" /></button>
      </div>

      <select value={tmpl} onChange={(e) => setTmpl((e.target as HTMLSelectElement).value)}>
        {templates.map((tp) => <option key={tp.id} value={tp.id}>{tTemplate(tp.name)}</option>)}
      </select>

      <div class="twocol">
        {tm?.fields.map((f, i) => (
          <label key={f} class={active === f ? 'hl' : ''}
            onFocusCapture={() => setActive(f)} onBlurCapture={() => setActive('')}>
            {tField(f)} ({t('profile.cm')})
            <NumInput value={vals[i] || 0} placeholder={tField(f)}
              onInput={(n) => { const v = [...vals]; v[i] = n; setVals(v); }}
              id={`f-${f}`} />
          </label>
        ))}
      </div>

      <div class="bodywrap">
        <BodyGuide active={active ? PART[active] : ''} />
      </div>

      <label>{t('profile.bodyNote')}
        <input value={body} onInput={(e) => setBody((e.target as HTMLInputElement).value)} />
      </label>
      <label>{t('profile.history')}
        <input value={note} onInput={(e) => setNote((e.target as HTMLInputElement).value)} />
      </label>
      <button class="go" onClick={save}>{t('profile.save')}</button>

      {history.length > 0 && (
        <>
          <h2>{t('profile.history')} <button class="link" onClick={copyPrev}>{t('profile.copyPrev')}</button></h2>
          {history.map((m) => (
            <div class="row" key={m.id}>
              <button class="card grow" onClick={() => { setTmpl(m.template); }}>
                <b>{tTemplate(templates.find((x) => x.id === m.template)?.name || m.template)}</b><br />
                <small>{fmtDate(new Date(m.date).toISOString().slice(0, 10))} · {m.values.map(fmtNum).join(' / ')}</small>
              </button>
              <button class="iconbtn danger" onClick={() => ctx.deleteMeasurement(m.id)}><Icon name="i-trash" /></button>
            </div>
          ))}
        </>
      )}

      <h2>{t('customers.orders')}</h2>
      {ctx.data.orders.filter((o) => o.customerId === id).map((o) => (
        <button class="card" key={o.id} onClick={() => ctx.go('order', o.id)}>
          <b>{o.model}</b> · {t('s.' + ['registered','cut','sewing','fitting','alter','ready','delivered'][o.stage])}
        </button>
      ))}
    </div>
  );
}

// Simple measuring-guide dress form; the active region lights up when its field is focused.
function BodyGuide({ active }: { active: string }) {
  const on = (p: string) => (active === p ? 'on' : '');
  return (
    <svg viewBox="0 0 120 220" class="body" aria-hidden="true">
      <path class={`r shoulder ${on('shoulder')}`} d="M30 40 Q60 20 90 40 L100 70 Q60 60 20 70 Z" />
      <path class={`r chest ${on('chest')}`} d="M20 70 Q60 62 100 70 L96 110 Q60 102 24 110 Z" />
      <path class={`r waist ${on('waist')}`} d="M24 110 Q60 104 96 110 L92 140 Q60 134 28 140 Z" />
      <path class={`r hips ${on('hips')}`} d="M28 140 Q60 134 92 140 L96 168 Q60 162 24 168 Z" />
      <path class={`r arm ${on('arm')}`} d="M100 70 L112 150 L104 152 L92 74 Z" />
      <path class={`r manto ${on('manto')}`} d="M24 70 L20 200 L60 210 L100 200 L96 70 Z" />
      <path class={`r shirt ${on('shirt')}`} d="M24 110 L22 160 L60 168 L98 160 L96 110 Z" />
      <path class={`r leg ${on('leg')}`} d="M34 168 L30 212 L58 216 L60 168 Z M62 168 L64 216 L92 212 L88 168 Z" />
      <path class={`r crotch ${on('crotch')}`} d="M40 150 Q60 170 80 150 L76 160 Q60 178 44 160 Z" />
      <path class={`r skirt ${on('skirt')}`} d="M28 140 L18 205 L60 215 L102 205 L92 140 Z" />
    </svg>
  );
}
