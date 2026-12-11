import { useState } from 'react';
import { PageHead, Stat, Tabs } from '../components/ui.jsx';
import { cashFlow, rs } from '../data/sample.js';

// "How much did I keep this month?"
export default function CashFlow() {
  const [period, setPeriod] = useState('This month');
  const { sales, costs } = cashFlow[period];
  const totalCosts = Object.values(costs).reduce((a, b) => a + b, 0);
  const kept = sales - totalCosts;

  return (
    <>
      <PageHead title="Cash flow" sub="Money in from orders, money out on costs" />

      <Tabs items={Object.keys(cashFlow)} value={period} onChange={setPeriod} />

      <div className="stats">
        <Stat label="Sales" value={rs(sales)} />
        <Stat label="Costs" value={rs(totalCosts)} />
        <Stat lead label="You kept" value={rs(kept)} note={`${Math.round((kept / sales) * 100)}% of sales`} />
      </div>

      <section className="card narrow">
        <h2>Where the money went</h2>
        <div className="hbars">
          {Object.entries(costs).map(([kind, amount]) => (
            <div key={kind} className="hbar">
              <span>{kind}</span>
              <span className="track"><span style={{ width: `${(amount / totalCosts) * 100}%` }} /></span>
              <span className="num">{rs(amount)}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
