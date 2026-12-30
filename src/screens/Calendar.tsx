import { useApp } from '../store';
import { Tape, Card } from '../ui';
import { t, fmtMoney, getLang } from '../i18n';
import { fmtDate, daysLeft } from '../jalali';
import { download } from '../util';

function icsDate(iso: string): string {
  const d = new Date(iso + 'T12:00:00');
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}
function buildICS(orders: { model: string; deliveryDate: string; id: string }[]) {
  const ev = orders.map((o) => [
    'BEGIN:VEVENT',
    `UID:kook-${o.id}@kook.app`,
    `DTSTAMP:${icsDate(o.deliveryDate)}`,
    `DTSTART;VALUE=DATE:${o.deliveryDate.replace(/-/g, '')}`,
    `SUMMARY:${o.model} — Kook`,
    `DESCRIPTION:${getLang() === 'fa' ? 'موعد تحویل کوک' : 'Kook delivery due'}`,
    'END:VEVENT'
  ].join('\n')).join('\n');
  return `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Kook//FA\n${ev}\nEND:VCALENDAR`;
}

export function Calendar() {
  const ctx = useApp();
  const op = ctx.openOrders();
  const delivered = ctx.data.orders.filter((o) => o.stage === 6).sort((a, b) => b.deliveryDate.localeCompare(a.deliveryDate));
  const who = (id: string) => ctx.data.customers.find((c) => c.id === id)?.name || '';

  return (
    <div>
      <h1>{t('calendar.title')}</h1>
      <button class="go" onClick={() => download('kook.ics', buildICS(op), 'text/calendar')}>{t('nav.calendar')} · ICS</button>
      <h2>{t('calendar.open')}</h2>
      {op.length ? op.map((o) => (
        <Card key={o.id} onclick={() => ctx.go('order', o.id)}>
          <b>{o.model}، {who(o.customerId)}</b><br />
          <small>{fmtDate(o.deliveryDate)} · {daysLeft(o.deliveryDate) <= 0 ? t('today.todayDue') : `${daysLeft(o.deliveryDate)} ${getLang() === 'fa' ? 'روز' : 'days'}`} · {fmtMoney(o.price - o.paid)}</small>
          <Tape stage={o.stage} />
        </Card>
      )) : <p class="card">{t('calendar.emptyOpen')}</p>}

      <h2>{t('calendar.delivered')}</h2>
      {delivered.length ? delivered.map((o) => (
        <Card key={o.id} onclick={() => ctx.go('order', o.id)}>
          <b>{o.model}، {who(o.customerId)}</b><br /><small>{fmtDate(o.deliveryDate)}</small>
        </Card>
      )) : <p class="card">{t('calendar.emptyDelivered')}</p>}
    </div>
  );
}
