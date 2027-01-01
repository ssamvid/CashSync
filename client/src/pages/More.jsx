import { Link, useOutletContext } from 'react-router-dom';
import { PageHead } from '../components/ui.jsx';
import { NAV } from '../components/AppLayout.jsx';

// Phone only: the screens that don't fit in the bottom bar
export default function More() {
  const { signOut } = useOutletContext();

  return (
    <>
      <PageHead title="More" />
      <nav className="card menu" aria-label="More screens">
        {NAV.filter((n) => !n.short).map((n) => (
          <Link key={n.to} to={n.to}>{n.label}<span aria-hidden="true">›</span></Link>
        ))}
        <button type="button" onClick={signOut}>Sign out</button>
      </nav>
    </>
  );
}
