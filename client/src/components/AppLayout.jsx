import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Logo } from './ui.jsx';
import { shop, orders, messages } from '../data/sample.js';

const newMessages = messages.filter((m) => m.state === 'New').length;
const toApprove = orders.filter((o) => o.state === 'To approve').length;

// `short` items also appear in the phone bottom bar; the rest are under More
export const NAV = [
  { to: '/', label: 'Today', short: 'Today' },
  { to: '/inbox', label: 'Chat inbox', short: 'Inbox', count: newMessages },
  { to: '/orders', label: 'Orders', short: 'Orders', count: toApprove },
  { to: '/stock', label: 'Products & stock', short: 'Stock' },
  { to: '/deliveries', label: 'Deliveries' },
  { to: '/customers', label: 'Customers' },
  { to: '/cash-flow', label: 'Cash flow' },
  { to: '/settings', label: 'Settings' },
];

export default function AppLayout() {
  const { pathname } = useLocation();
  const inMore = NAV.some((n) => !n.short && n.to === pathname);

  return (
    <div className="shell">
      <aside className="side">
        <Link className="mark" to="/"><Logo />CashSync</Link>
        <div className="shop-switch">
          <small>Shop</small>
          <b>{shop.name}</b>
        </div>
        <nav className="side-nav" aria-label="Main">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className="nav-i">
              {n.label}
              {n.count > 0 && <span className="count">{n.count}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="user-row">
          <span className="avatar" aria-hidden="true">SS</span>
          <div>
            <b>{shop.owner}</b>
            <small>Owner</small>
          </div>
          <Link className="tlink small" to="/signin">Sign out</Link>
        </div>
      </aside>

      <header className="topbar">
        <Link className="mark" to="/"><Logo />CashSync</Link>
        <span className="muted small">{shop.name}</span>
      </header>

      <main className="main">
        <Outlet />
      </main>

      <nav className="bottom-bar" aria-label="Main (phone)">
        {NAV.filter((n) => n.short).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'}>
            {n.short}
            {n.count > 0 && <span className="dot" aria-label={`${n.count} new`} />}
          </NavLink>
        ))}
        {/* More stays lit on the screens it lists */}
        <NavLink to="/more" className={({ isActive }) => (isActive || inMore ? 'active' : '')}>More</NavLink>
      </nav>
    </div>
  );
}
