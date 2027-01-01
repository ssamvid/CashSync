// Small pieces shared by every screen.

export const rupees = (n) => `Rs ${n.toLocaleString('en-IN')}`;

export function Logo() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <rect width="28" height="28" rx="6" fill="#1a1a1a" />
      <path d="M7 10.5h9.5a3.5 3.5 0 0 1 0 7H11" fill="none" stroke="#ff6b4a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="8.5" cy="17.5" r="1.9" fill="#ff6b4a" />
    </svg>
  );
}

export function PageHead({ title, sub, children }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children && <div className="actions">{children}</div>}
    </header>
  );
}

export function Stat({ label, value, note, lead }) {
  return (
    <div className={lead ? 'stat lead' : 'stat'}>
      <span className="label">{label}</span>
      <b>{value}</b>
      {note && <small>{note}</small>}
    </div>
  );
}

const TONES = {
  'To approve': 'ok', 'Order made': 'ok', Delivered: 'ok', read: 'ok', Regular: 'ok',
  'Needs detail': 'warn', check: 'warn', Late: 'warn', Quiet: 'warn',
  Packing: 'info', 'Out for delivery': 'info', Out: 'info', New: 'info',
  Returned: 'bad', missing: 'bad', 'Returns often': 'bad',
};

export function Pill({ children }) {
  return <span className={`pill ${TONES[children] ?? ''}`}>{children}</span>;
}

// A row of tabs; count(tab) is optional and shows a number beside each label
export function Tabs({ items, value, onChange, count }) {
  return (
    <div className="tabs" role="tablist">
      {items.map((t) => (
        <button key={t} type="button" role="tab" aria-selected={t === value} className="tab" onClick={() => onChange(t)}>
          {t}
          {count && <span className="tab-count">{count(t)}</span>}
        </button>
      ))}
    </div>
  );
}
