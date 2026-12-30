import { useApp } from '../store';
import { Tape, Card } from '../ui';
import { t, fmtNum, fmtMoney, getLang } from '../i18n';
import { daysLeft, fmtDate } from '../jalali';

function leftText(iso: string): string {
  const d = daysLeft(iso);
  const fa = getLang() === 'fa';
  if (d < 0) return `${fmtNum(-d)} ${fa ? 'روز عقب‌افتاده' : 'days overdue'}`;
  if (d === 0) return fa ? 'امروز' : 'Today';
  return `${fmtNum(d)} ${fa ? 'روز مانده' : 'days left'}`;
}

export function Today() {
  const ctx = useApp();
  const op = ctx.openOrders();
  const due = ctx.data.orders.reduce((s, o) => s + (o.price - o.paid), 0);
  const near = op.filter((o) => daysLeft(o.deliveryDate) <= 3).sort((a, b) => a.deliveryDate.localeCompare(b.deliveryDate));
  const who = (id: string) => ctx.data.customers.find((c) => c.id === id)?.name || '';

  return (
    <div>
      <h1>{t('today.title')}</h1>
      <div class="card">
        {t('today.openOrders')}: <b>{fmtNum(op.length)}</b><br />
        {t('today.due')}: <b>{fmtMoney(due)}</b>
      </div>
      <h2>{t('today.near')}</h2>
      {near.length ? near.map((o) => (
        <Card key={o.id} onclick={() => ctx.go('order', o.id)}>
          <b>{o.model}، {who(o.customerId)}</b><br />
          <small>{fmtDate(o.deliveryDate)}، {leftText(o.deliveryDate)}، {t('g.remaining')} {fmtMoney(o.price - o.paid)}</small>
          <Tape stage={o.stage} />
        </Card>
      )) : <p class="card">{t('today.emptyNear')}</p>}
    </div>
  );
}
