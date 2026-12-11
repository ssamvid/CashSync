import { useState } from 'react';
import { PageHead, Pill, Tabs } from '../components/ui.jsx';
import { customers, rs } from '../data/sample.js';

const TAGS = ['All', 'Regular', 'Quiet', 'Returns often', 'New'];

// "Who buys, who went quiet, who returns parcels?"
export default function Customers() {
  const [tag, setTag] = useState('All');
  const shown = customers.filter((c) => tag === 'All' || c.tag === tag);

  return (
    <>
      <PageHead title="Customers" sub="Quiet means no order in the last 45 days" />

      <Tabs items={TAGS} value={tag} onChange={setTag}
        count={(t) => customers.filter((c) => t === 'All' || c.tag === t).length} />

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Customer</th><th className="num">Orders</th><th className="num">Spent</th>
              <th className="num">Returns</th><th>Last order</th><th>Tag</th><th />
            </tr>
          </thead>
          <tbody>
            {shown.map((c) => (
              <tr key={c.name}>
                <td><b>{c.name}</b><small>{c.place}</small></td>
                <td className="num">{c.orders}</td>
                <td className="num">{rs(c.spent)}</td>
                <td className="num">{c.returns}</td>
                <td>{c.last}</td>
                <td><Pill>{c.tag}</Pill></td>
                <td className="num">
                  {c.tag === 'Quiet' && <button className="btn ghost sm" type="button">Send a message</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
