import { useState } from 'react';
import { api } from '../api.js';
import { rupees } from './ui.jsx';

const initials = (name) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

// One order: what the customer wrote, what CashSync read, and the Approve button
export default function OrderRow({ order, onApproved }) {
  const [typed, setTyped] = useState({}); // quantities the customer did not give, by product
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const items = order.items.map((i) => ({ ...i, missing: i.quantity === null, quantity: i.quantity ?? Number(typed[i.product] || 0) }));
  const complete = items.every((i) => i.product && i.quantity > 0);
  const total = items.every((i) => i.price !== null && i.quantity > 0) ? items.reduce((sum, i) => sum + i.price * i.quantity, 0) : null;

  async function approve() {
    setBusy(true);
    setError('');
    try {
      const quantities = Object.fromEntries(items.filter((i) => i.missing).map((i) => [i.product, i.quantity]));
      await api(`/orders/${order.id}/approve`, { method: 'POST', body: { quantities } });
      onApproved({ ...order, items: items.map(({ missing, ...i }) => i), approved: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <li className={order.approved ? 'is-done' : ''}>
      <div>
        <div className="from"><span className="avatar" aria-hidden="true">{initials(order.customer)}</span><b>{order.customer}</b></div>
        <blockquote className="bubble">{order.message || 'No message'}</blockquote>
      </div>

      <div className="what">
        {items.map((i, n) => (
          <div className="item" key={i.product ?? n}>
            <b>{i.name}</b>
            {i.missing && i.product && !order.approved ? (
              <label className="how-many">
                How many?
                <input
                  type="number" min="1" max="999" inputMode="numeric"
                  value={typed[i.product] ?? ''}
                  onChange={(e) => setTyped({ ...typed, [i.product]: e.target.value })}
                />
              </label>
            ) : i.quantity > 0 && <span className="muted">{i.quantity} {i.unit}</span>}
            {!i.product && <small className="form-error">Not on sale in your products</small>}
          </div>
        ))}
        {total !== null && <strong>{rupees(total)}</strong>}
        {error && <p className="form-error" role="alert">{error}</p>}
      </div>

      <div className="act">
        {order.approved ? (
          <span className="ok-mark" role="status">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Approved
          </span>
        ) : (
          <button className="btn" type="button" disabled={busy || !complete} onClick={approve} aria-label={`Approve the order from ${order.customer}`}>Approve</button>
        )}
      </div>
    </li>
  );
}
