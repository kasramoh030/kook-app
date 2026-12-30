import { useState } from 'preact/hooks';
import { useApp } from '../store';
import { Icon } from '../icons';
import { t, fmtNum } from '../i18n';

export function Customers() {
  const ctx = useApp();
  const [name, setName] = useState('');
  const [tel, setTel] = useState('');
  const [q, setQ] = useState('');

  const add = async () => {
    if (!name.trim()) { ctx.toast(t('g.error')); return; }
    const id = await ctx.addCustomer(name.trim(), tel.trim());
    setName(''); setTel('');
    ctx.toast(t('customers.add'));
    ctx.go('person', id);
  };

  const filtered = ctx.data.customers.filter((c) =>
    !q || c.name.includes(q) || c.tel.includes(q)
  );

  return (
    <div>
      <h1>{t('customers.title')}</h1>
      <div class="card form">
        <input placeholder={t('customers.name')} value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} />
        <input placeholder={t('customers.tel')} inputmode="tel" value={tel} onInput={(e) => setTel((e.target as HTMLInputElement).value)} />
        <button class="go" onClick={add}>{t('customers.add')}</button>
      </div>
      <input class="search" placeholder={t('customers.search')} value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value)} />
      {filtered.length === 0 ? (
        <p class="card">{ctx.data.customers.length ? t('customers.empty') : t('customers.firstHint')}</p>
      ) : filtered.map((c) => (
        <div class="row">
          <button class="card grow" onClick={() => ctx.go('person', c.id)}>
            <b>{c.name}</b><br /><small>{c.tel || '—'}</small>
          </button>
          <button class="iconbtn" aria-label={t('customers.edit')} onClick={() => ctx.go('person', c.id)}><Icon name="i-edit" /></button>
          <button class="iconbtn danger" aria-label={t('customers.delete')}
            onClick={() => { if (confirm(t('customers.confirmDelete'))) ctx.deleteCustomer(c.id); }}><Icon name="i-trash" /></button>
        </div>
      ))}
      <p class="muted">{fmtNum(ctx.data.customers.length)} {t('customers.title')}</p>
    </div>
  );
}
