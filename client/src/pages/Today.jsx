import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { PageHead, Stat, rupees } from '../components/ui.jsx';
import Count from '../components/Count.jsx';
import OrderRow from '../components/OrderRow.jsx';
import { api } from '../api.js';

const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const REFRESH_MS = 15000;

// "What needs me right now?" Real numbers for the signed-in shop
export default function Today() {
  const { user } = useOutletContext();
  const [data, setData] = useState(null);
  const [approved, setApproved] = useState([]); // approved on this visit; they stay in the list, marked
  const [error, setError] = useState('');

  const load = () => api('/dashboard').then((d) => { setData(d); setError(''); });

  // New Messenger orders show up by themselves
  useEffect(() => {
    load().catch((err) => setError(err.message));
    const timer = setInterval(() => load().catch(() => {}), REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  if (error) return <><PageHead title="Today" sub={today} /><p className="form-error" role="alert">{error}</p></>;
  if (!data) return <><PageHead title="Today" sub={today} /><p className="muted">Loading your shop…</p></>;

  const { counts, stock, approvedToday } = data;
  const waiting = counts.ready + counts.needDetail;
  const isApproved = (o) => approved.some((a) => a.id === o.id);
  // Newest first. An approved order keeps its place
  const rows = [...data.orders.filter((o) => !isApproved(o)), ...approved].sort((a, b) => (a.id < b.id ? 1 : -1));
  const mostStock = Math.max(1, ...stock.map((p) => p.stock));
  const steps = [
    ['Register your shop', true],
    ['Add your products', counts.products > 0],
    ['Connect your Facebook Page', data.messengerConnected],
  ];

  function onApproved(order) {
    setApproved((list) => [...list, order]);
    load().catch(() => {});
  }

  return (
    <>
      <PageHead title={`Namaste, ${user.name.split(' ')[0]}`} sub={today}>
        {data.messengerConnected && <span className="link-state"><i />Messenger connected</span>}
      </PageHead>

      <div className="stats">
        <Stat lead label="Approved today" value={<Count value={approvedToday.value} format={rupees} />} note={`${approvedToday.count} ${approvedToday.count === 1 ? 'order' : 'orders'}`} />
        <Stat label="Need a detail" value={<Count value={counts.needDetail} />} note="Check before you approve" />
        <Stat label="Customers" value={<Count value={counts.customers} />} note="In your shop" />
        <Stat label="Products" value={<Count value={counts.products} />} note="On sale" />
      </div>

      <div className="cols">
        <section className="card orders">
          <div className="orders-head">
            <h2><b><Count value={waiting} /></b>{waiting === 1 ? 'order to approve' : 'orders to approve'}</h2>
            <p>Waiting<strong><Count value={data.waitingValue} format={rupees} /></strong></p>
          </div>
          {rows.length === 0 && <p className="muted none">No orders are waiting. New orders from Messenger will show here.</p>}
          <ul>{rows.map((o) => <OrderRow key={o.id} order={o} onApproved={onApproved} />)}</ul>
        </section>

        <div className="stack">
          {steps.some(([, done]) => !done) && (
            <section className="card">
              <h2>Set up your shop</h2>
              <ul className="list">
                {steps.map(([label, done]) => (
                  <li key={label}><span>{label}</span><span className="muted nowrap">{done ? '✓ Done' : 'Not yet'}</span></li>
                ))}
              </ul>
            </section>
          )}
          <section className="card">
            <h2>Lowest stock</h2>
            {stock.length === 0 && <p className="muted">You have no products yet.</p>}
            <ul className="levels">
              {stock.map((p) => (
                <li key={p.id} className={p.low ? 'is-low' : ''}>
                  <div><span>{p.name}</span><span className={`size ${p.low ? 'low' : ''}`}><Count value={p.stock} /> left</span></div>
                  <div className="track"><span style={{ width: `${(p.stock / mostStock) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
