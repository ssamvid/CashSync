import { useState } from 'react';
import { PageHead, Pill, Tabs } from '../components/ui.jsx';
import { messages } from '../data/sample.js';

const FILTERS = ['New', 'Order made', 'Not an order', 'All'];

// "Which messages still need to become orders?"
export default function Inbox() {
  const [filter, setFilter] = useState('New');
  const [openId, setOpenId] = useState(null);
  const shown = messages.filter((m) => filter === 'All' || m.state === filter);
  const open = shown.find((m) => m.id === openId) ?? shown[0];

  return (
    <>
      <PageHead title="Chat inbox" sub="Messages from Messenger and pasted chats, with what CashSync read from them">
        <button className="btn ghost" type="button">Add messages</button>
      </PageHead>

      <Tabs items={FILTERS} value={filter} onChange={setFilter}
        count={(t) => messages.filter((m) => t === 'All' || m.state === t).length} />

      <div className="inbox">
        <ul className="msg-list">
          {shown.map((m) => (
            <li key={m.id}>
              <button type="button" className={m.id === open?.id ? 'msg on' : 'msg'} onClick={() => setOpenId(m.id)}>
                <span className="msg-top"><b>{m.from}</b><small>{m.channel} · {m.time}</small></span>
                <span className="msg-text">{m.text}</span>
                <Pill>{m.state}</Pill>
              </button>
            </li>
          ))}
        </ul>

        {open && (
          <section className="card">
            <div className="read-grid">
              <div>
                <span className="label">{open.from} wrote</span>
                <blockquote className="bubble">{open.text}</blockquote>
                <small className="muted">{open.channel} · {open.time}</small>
              </div>
              <div>
                <span className="label">CashSync read</span>
                {open.fields.length ? (
                  <dl className="fields">
                    {open.fields.map(([name, value, how]) => (
                      <div key={name}><dt>{name}</dt><dd>{value}</dd><Pill>{how}</Pill></div>
                    ))}
                  </dl>
                ) : (
                  <p className="muted">This doesn't look like an order.</p>
                )}
              </div>
            </div>
            {open.state === 'New' && (
              <div className="actions">
                {open.missing
                  ? <button className="btn" type="button">Ask for {open.missing}</button>
                  : <button className="btn accent" type="button">Make order</button>}
                <button className="btn ghost" type="button">Not an order</button>
              </div>
            )}
          </section>
        )}
      </div>
    </>
  );
}
