import { useState } from 'react';
import { PageHead, Pill, Tabs } from '../components/ui.jsx';
import { orders, ORDER_STATES, rs } from '../data/sample.js';

const TABS = ['All', ...ORDER_STATES];

// "Where is every order?"
export default function Orders() {
  const [tab, setTab] = useState('All');
  const shown = orders.filter((o) => tab === 'All' || o.state === tab);

  return (
    <>
      <PageHead title="Orders" sub={`${orders.length} orders this week`}>
        <button className="btn" type="button">New order</button>
      </PageHead>

      <Tabs items={TABS} value={tab} onChange={setTab}
        count={(t) => orders.filter((o) => t === 'All' || o.state === t).length} />

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order</th><th>Customer</th><th>Items</th><th>Place</th><th>Payment</th>
              <th className="num">Total</th><th>State</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((o) => (
              <tr key={o.id}>
                <td><b>#{o.id}</b><small>{o.channel} · {o.time}</small></td>
                <td>{o.customer}</td>
                <td>{o.items}</td>
                <td>{o.place}</td>
                <td>{o.payment}</td>
                <td className="num">{rs(o.total)}</td>
                <td><Pill>{o.state}</Pill></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
