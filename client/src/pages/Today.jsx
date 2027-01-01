import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { PageHead, Stat, Pill } from '../components/ui.jsx';
import { api } from '../api.js';

const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

// "What needs me right now?" Real numbers for the signed-in shop
export default function Today() {
  const { user } = useOutletContext();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/dashboard').then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <><PageHead title="Today" sub={today} /><p className="form-error" role="alert">{error}</p></>;
  if (!data) return <><PageHead title="Today" sub={today} /><p className="muted">Loading your shop…</p></>;

  const { counts, orders, lowStock } = data;
  const steps = [
    ['Register your shop', true],
    ['Add your products', counts.products > 0],
    ['Connect your Facebook Page', data.messengerConnected],
  ];

  return (
    <>
      <PageHead title={`Namaste, ${user.name.split(' ')[0]}`} sub={today} />

      <div className="stats">
        <Stat lead label="Ready to approve" value={counts.ready} note="Read from chat" />
        <Stat label="Need a detail" value={counts.needDetail} note="Ask the customer" />
        <Stat label="Customers" value={counts.customers} note="In your shop" />
        <Stat label="Products" value={counts.products} note="On sale" />
      </div>

      <div className="cols">
        <section className="card">
          <h2>Waiting for you</h2>
          {orders.length === 0 && <p className="muted">No orders are waiting. New orders from Messenger will show here.</p>}
          <ul className="queue">
            {orders.map((o) => (
              <li key={o.id}>
                <blockquote className="bubble">{o.message || 'No message'}</blockquote>
                <div className="q-order">
                  <b>{o.customer}</b>
                  <span className="muted">{o.items.map((i) => `${i.quantity ?? '?'} ${i.unit} ${i.name}`).join(', ')}</span>
                  <span><Pill>{o.issues.length ? 'Needs detail' : 'To approve'}</Pill></span>
                  {o.issues.length > 0 && <small className="muted">{o.issues.join('; ')}</small>}
                </div>
              </li>
            ))}
          </ul>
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
            <h2>Running low</h2>
            {lowStock.length === 0 && <p className="muted">Nothing is running low.</p>}
            <ul className="list">
              {lowStock.map((p) => (
                <li key={p.id}>
                  <span>{p.name}</span>
                  <span className={`size ${p.stock === 0 ? 'out' : 'low'}`}>{p.stock} left</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
