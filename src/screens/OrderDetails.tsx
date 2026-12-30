import { useState } from 'preact/hooks';
import { useApp } from '../store';
import { Icon } from '../icons';
import { NumInput, Tape, DatePicker } from '../ui';
import { t, fmtMoney, fmtNum, getLang } from '../i18n';
import { compressImage, num } from '../util';
import { fmtDate, isoToday, toIso } from '../jalali';
import type { Payment } from '../types';

const STAGE_KEYS = ['registered', 'cut', 'sewing', 'fitting', 'alter', 'ready', 'delivered'];
const METHODS = ['cash', 'card', 'online', 'check'];

export function OrderDetails() {
  const ctx = useApp();
  const id = ctx.ui.route.id!;
  const o = ctx.data.orders.find((x) => x.id === id);
  const [amt, setAmt] = useState(0);
  const [method, setMethod] = useState('cash');
  const [alterTxt, setAlterTxt] = useState('');
  const [fitDate, setFitDate] = useState(isoToday());

  if (!o) return <p class="card">—</p>;
  const c = ctx.data.customers.find((x) => x.id === o.customerId);
  const payments = ctx.data.payments.filter((p) => p.orderId === id);
  const alters = ctx.data.alterations.filter((a) => a.orderId === id);
  const fits = ctx.data.fittings.filter((f) => f.orderId === id).sort((a, b) => a.date.localeCompare(b.date));
  const remaining = o.price - o.paid;

  const addPay = async () => {
    const amount = Math.round(amt);
    if (amount <= 0) { ctx.toast(t('g.error')); return; }
    if (amount > remaining && !confirm(t('details.overBudget'))) return;
    await ctx.addPayment(id, amount, method);
    setAmt(0);
    ctx.say(getLang() === 'fa' ? 'جیرینگ! پول رسید.' : "Cha-ching! Money's in.");
    ctx.yay();
  };
  const addAlter = async () => {
    if (!alterTxt.trim()) return;
    await ctx.addAlteration(id, alterTxt.trim());
    setAlterTxt('');
    ctx.say(getLang() === 'fa' ? 'نوشتم، یادم می‌مونه.' : "Noted, I'll remember.");
  };
  const addFit = async () => {
    if (!fitDate) { ctx.toast(t('g.error')); return; }
    await ctx.addFitting(id, fitDate);
    ctx.toast(t('details.addFitting'));
  };
  const editPayment = async (payment: Payment) => {
    const raw = prompt(getLang() === 'fa' ? 'مبلغ دریافتی:' : 'Payment amount:', String(payment.amount));
    if (raw === null) return;
    const amount = Math.round(num(raw));
    if (amount <= 0) { ctx.toast(t('g.error')); return; }
    await ctx.updatePayment({ ...payment, amount });
  };
  const onPhoto = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const d = await compressImage(file);
    await ctx.addPhoto(id, d);
    (e.target as HTMLInputElement).value = '';
  };
  const receipt = () => {
    const lines = [
      getLang() === 'fa' ? 'رسید کوک' : 'Kook receipt',
      `${c?.name || ''}`,
      `${o.model}`,
      `${t('order.fabric')}: ${o.fabric || '—'}`,
      `${t('details.remaining')}: ${fmtMoney(remaining)}`,
      `${fmtDate(o.deliveryDate)}`
    ].join('\n');
    if (navigator.share) navigator.share({ title: 'Kook', text: lines }).catch(() => {});
    else { navigator.clipboard?.writeText(lines); ctx.toast(t('details.share')); }
  };
  const call = () => {
    if (!c?.tel) { ctx.toast(t('g.error')); return; }
    location.href = `tel:${c.tel}`;
  };
  const sms = () => {
    const msg = getLang() === 'fa' ? 'لباس شما آماده است.' : 'Your garment is ready.';
    if (!c?.tel) { ctx.toast(t('g.error')); return; }
    location.href = `sms:${c.tel}?body=${encodeURIComponent(msg)}`;
  };

  return (
    <div>
      <h1>{o.model}</h1>
      <button class="card wide" onClick={() => ctx.go('person', o.customerId)}>
        <b>{c?.name || '—'}</b><br />
        <small>{t('order.delivery')}: {fmtDate(o.deliveryDate)} · {t('order.fabric')}: {o.fabric || t('g.none')}</small>
      </button>

      <div class="card">
        {t('details.stage')}: <b>{t('s.' + STAGE_KEYS[o.stage])}</b>
        <Tape stage={o.stage} />
        {t('details.remaining')}: {fmtMoney(remaining)}
      </div>

      {o.stage < 6 && (
        <button class="go" onClick={() => ctx.setStage(id, 1)}>
          {t('details.stage')} › {t('s.' + STAGE_KEYS[Math.min(6, o.stage + 1)])}
        </button>
      )}
      {o.stage > 0 && <button class="card wide" onClick={() => ctx.setStage(id, -1)}>{t('details.back')}</button>}

      {o.photos?.length > 0 && (
        <div class="thumbs big">
          {o.photos.map((p, i) => (
            <div class="thumb" key={i}>
              <img src={p} alt="" />
              <button class="x" onClick={() => ctx.deletePhoto(id, i)}><Icon name="i-close" /></button>
            </div>
          ))}
        </div>
      )}
      <label class="photolbl"><Icon name="i-camera" cls="ic" /> {t('order.photo')}
        <input type="file" accept="image/*" onChange={onPhoto} />
      </label>

      <h2>{t('details.payments')}</h2>
      {payments.length === 0 && <p class="card">—</p>}
      {payments.map((p) => (
        <div class="row" key={p.id}>
          <span class="card grow"><b>{fmtMoney(p.amount)}</b><br /><small>{fmtDate(toIso(new Date(p.date)), false)} · {t('details.' + p.method)}</small></span>
          <button class="iconbtn" aria-label={t('customers.edit')} onClick={() => editPayment(p)}><Icon name="i-edit" /></button>
          <button class="iconbtn danger" aria-label={t('g.delete')} onClick={() => ctx.deletePayment(p.id)}><Icon name="i-trash" /></button>
        </div>
      ))}
      <NumInput value={amt} placeholder={t('details.paymentAmount')} onInput={setAmt} integer />
      <select value={method} onChange={(e) => setMethod((e.target as HTMLSelectElement).value)}>
        {METHODS.map((m) => <option key={m} value={m}>{t('details.' + m)}</option>)}
      </select>
      <button class="go" onClick={addPay}>{t('details.addPayment')}</button>

      <h2>{t('details.alterations')}</h2>
      {alters.map((a) => (
        <div class="row" key={a.id}>
          <button class={`card grow check ${a.done ? 'done' : ''}`} onClick={() => ctx.toggleAlteration(a.id)}>
            <Icon name={a.done ? 'i-check' : 'i-add'} cls="ic" /> {a.text}
          </button>
          <button class="iconbtn danger" onClick={() => ctx.deleteAlteration(a.id)}><Icon name="i-trash" /></button>
        </div>
      ))}
      <input placeholder={t('details.addAlter')} value={alterTxt} onInput={(e) => setAlterTxt((e.target as HTMLInputElement).value)} />
      <button class="go" onClick={addAlter}>{t('details.addAlter')}</button>

      <h2>{t('details.fittings')}</h2>
      {fits.map((f) => (
        <div class="row" key={f.id}>
          <span class="card grow">{fmtDate(f.date)}</span>
          <button class="iconbtn danger" onClick={() => ctx.deleteFitting(f.id)}><Icon name="i-trash" /></button>
        </div>
      ))}
      <DatePicker value={fitDate} onChange={setFitDate} />
      <button class="go" onClick={addFit}>{t('details.addFitting')}</button>

      <div class="actions">
        <button class="act" onClick={receipt}><Icon name="i-share" /><span>{t('details.share')}</span></button>
        <button class="act" onClick={call}><Icon name="i-phone" /><span>{t('details.call')}</span></button>
        <button class="act" onClick={sms}><Icon name="i-message" /><span>{t('details.sms')}</span></button>
      </div>
      <button class="card wide dangerbtn" onClick={() => { if (confirm(t('g.delete'))) { ctx.deleteOrder(id); ctx.go('today'); } }}>{t('g.delete')}</button>
    </div>
  );
}
