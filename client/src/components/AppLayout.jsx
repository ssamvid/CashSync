import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from './ui.jsx';
import { api } from '../api.js';

const LANDING = '/landing/index.html';

// `short` items also appear in the phone bottom bar; the rest are under More
export const NAV = [
  { to: '/', label: 'Today', short: 'Today' },
  { to: '/inbox', label: 'Chat inbox', short: 'Inbox' },
  { to: '/orders', label: 'Orders', short: 'Orders' },
  { to: '/stock', label: 'Products & stock', short: 'Stock' },
  { to: '/deliveries', label: 'Deliveries' },
  { to: '/customers', label: 'Customers' },
  { to: '/cash-flow', label: 'Cash flow' },
  { to: '/settings', label: 'Settings' },
];

export default function AppLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const inMore = NAV.some((n) => !n.short && n.to === pathname);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [hover, setHover] = useState(null); // where the highlight sits in the menu

  // Visitors who are not signed in go to the landing page, or to sign in if they opened an inner screen
  useEffect(() => {
    api('/auth/me').then(setUser).catch((err) => {
      if (err.status !== 401) setError(err.message);
      else if (pathname === '/') window.location.replace(LANDING);
      else navigate('/signin', { replace: true });
    });
  }, []);

  async function signOut() {
    try {
      await api('/auth/logout', { method: 'POST' });
      window.location.replace(LANDING);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user) return <p className="loading" role="status">{error || 'Loading…'}</p>;

  const shopName = user.business?.name ?? 'CashSync';
  const initials = user.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="shell">
      <aside className="side">
        <Link className="mark" to="/"><Logo />CashSync</Link>
        <div className="shop-switch">
          <small>Shop</small>
          <b>{shopName}</b>
        </div>
        <nav
          className="side-nav"
          aria-label="Main"
          onMouseOver={(e) => { const a = e.target.closest('a'); if (a) setHover(a.offsetTop); }}
          onMouseLeave={() => setHover(null)}
        >
          <span className="glide" style={hover === null ? undefined : { transform: `translateY(${hover}px)`, opacity: 1 }} />
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className="nav-i">
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="user-row">
          <span className="avatar" aria-hidden="true">{initials}</span>
          <div>
            <b>{user.name}</b>
            <small>{user.role.replace('_', ' ')}</small>
          </div>
          <button className="link-btn small" type="button" onClick={signOut}>Sign out</button>
        </div>
      </aside>

      <header className="topbar">
        <Link className="mark" to="/"><Logo />CashSync</Link>
        <span className="muted small">{shopName}</span>
      </header>

      <main className="main">
        {error && <p className="form-error" role="alert">{error}</p>}
        {pathname !== '/' && pathname !== '/more' && (
          <p className="sample-note">Sample data. This screen is not connected to your shop yet.</p>
        )}
        <Outlet context={{ user, signOut }} />
      </main>

      <nav className="bottom-bar" aria-label="Main (phone)">
        {NAV.filter((n) => n.short).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'}>
            {n.short}
          </NavLink>
        ))}
        {/* More stays lit on the screens it lists */}
        <NavLink to="/more" className={({ isActive }) => (isActive || inMore ? 'active' : '')}>More</NavLink>
      </nav>
    </div>
  );
}
