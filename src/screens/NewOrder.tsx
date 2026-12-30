import { useState } from 'preact/hooks';
import { useApp } from '../store';
import { Icon } from '../icons';
import { NumInput, DatePicker } from '../ui';
import { t, getLang } from '../i18n';
import { compressImage } from '../util';
import { isoToday, addDays } from '../jalali';

export function NewOrder() {
  const ctx = useApp();
  const [cid, setCid] = useState(ctx.data.customers[0]?.id || '');
  const [model, setModel] = useState('');
  const [fabric, setFabric] = useState('');
  const [price, setPrice] = useState(0);
  const [deposit, setDeposit] = useState(0);
  const [date, setDate] = useState(addDays(isoToday(), 7));
  const [photos, setPhotos] = useState<string[]>([]);

  if (ctx.data.customers.length === 0) {
    return (
      <div>
        <h1>{t('nav.newOrder')}</h1>
        <p class="card">{t('order.needCustomer')}</p>
        <button class="go" onClick={() => ctx.go('customers')}>{t('order.addCustomer')}</button>
      </div>
    );
  }

  const onFile = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const d = await compressImage(file);
    setPhotos((p) => [...p, d]);
    (e.target as HTMLInputElement).value = '';
  };

  const submit = async () => {
    if (!model.trim() || !cid) { ctx.toast(t('g.error')); return; }
    const id = await ctx.addOrder({ customerId: cid, model: model.trim(), fabric: fabric.trim(), price, paid: deposit, deliveryDate: date, photos });
    ctx.toast(t('nav.newOrder'));
    ctx.go('order', id);
  };

  return (
    <div>
      <h1>{t('nav.newOrder')}</h1>
      <div class="card form">
        <select value={cid} onChange={(e) => setCid((e.target as HTMLSelectElement).value)}>
          {ctx.data.customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input placeholder={t('order.model')} value={model} onInput={(e) => setModel((e.target as HTMLInputElement).value)} />
        <input placeholder={t('order.fabric')} value={fabric} onInput={(e) => setFabric((e.target as HTMLInputElement).value)} />

        <label class="photolbl"><Icon name="i-camera" cls="ic" /> {t('order.photo')}
          <input type="file" accept="image/*" onChange={onFile} />
        </label>
        {photos.length > 0 && (
          <div class="thumbs">
            {photos.map((p, i) => (
              <div class="thumb" key={i}>
                <img src={p} alt="" />
                <button class="x" onClick={() => setPhotos((ps) => ps.filter((_, j) => j !== i))}><Icon name="i-close" /></button>
              </div>
            ))}
          </div>
        )}

        <NumInput value={price} placeholder={t('order.price')} onInput={setPrice} integer />
        <NumInput value={deposit} placeholder={t('order.deposit')} onInput={setDeposit} integer />
        <DatePicker value={date} onChange={setDate} />
        <button class="go" onClick={submit}>{t('order.submit')}</button>
      </div>
    </div>
  );
}
