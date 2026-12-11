import { Link } from 'react-router-dom';
import { PageHead, Stat, Pill } from '../components/ui.jsx';
import { shop, orders, parcels, weekSales, rs, lowSizes } from '../data/sample.js';

// "What needs me right now?"
export default function Today() {
  const waiting = orders.filter((o) => o.state === 'To approve' || o.state === 'Needs detail');
  const ready = waiting.filter((o) => o.state === 'To approve').length;
  const out = parcels.filter((p) => p.state === 'Out' || p.state === 'Late');
  const late = out.filter((p) => p.state === 'Late').length;
  const low = lowSizes();
  const max = Math.max(...weekSales.map((d) => d.amount));
  const weekTotal = weekSales.reduce((sum, d) => sum + d.amount, 0);

  return (
    <>
      <PageHead title="Today" sub={shop.today}>
        <Link className="btn ghost" to="/inbox">Open chat inbox</Link>
      </PageHead>

      <div className="stats">
        <Stat lead label="Today's sales" value={rs(20650)} note="7 orders" />
        <Stat label="Ready to approve" value={ready} note="Read from chat" />
        <Stat label="Need a detail" value={waiting.length - ready} note="Ask the customer" />
        <Stat label="Parcels out" value={out.length} note={`${late} running late`} />
      </div>

      <div className="cols">
        <section className="card">
          <h2>Waiting for you</h2>
          <ul className="queue">
            {waiting.map((o) => (
              <li key={o.id}>
                <blockquote className="bubble">{o.message}</blockquote>
                <div className="q-order">
                  <b>#{o.id} · {o.customer}</b>
                  <span className="muted">{o.items} · {o.place} · {o.payment}</span>
                  <span><Pill>{o.state}</Pill>{o.missing && <small className="muted"> Missing {o.missing}</small>}</span>
                </div>
                {o.missing
                  ? <button className="btn ghost" type="button">Ask for {o.missing}</button>
                  : <button className="btn" type="button">Approve</button>}
              </li>
            ))}
          </ul>
        </section>

        <div className="stack">
          <section className="card">
            <h2>Running low</h2>
            <ul className="list">
              {low.slice(0, 6).map((p) => (
                <li key={`${p.id}${p.size}`}>
                  <span>{p.name} <span className="muted">· {p.colour}</span></span>
                  <span className={`size ${p.left === 0 ? 'out' : 'low'}`}>{p.size}: {p.left}</span>
                </li>
              ))}
            </ul>
            <Link className="tlink small more" to="/stock">All {low.length} sizes in Products & stock</Link>
          </section>

          <section className="card">
            <h2>Sales this week</h2>
            <p className="big-num">{rs(weekTotal)}</p>
            <div className="bars" role="img" aria-label="Daily sales for the last seven days">
              {weekSales.map((d, i) => (
                <div key={d.day} className={i === weekSales.length - 1 ? 'bar today' : 'bar'} title={rs(d.amount)}>
                  <span style={{ height: `${(d.amount / max) * 100}%` }} />
                  <small>{d.day}</small>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
