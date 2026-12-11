import { useNavigate } from 'react-router-dom';
import { Logo } from '../components/ui.jsx';

// Design only: the form just opens the app. Real sign-in comes with the API.
export default function SignIn() {
  const navigate = useNavigate();

  return (
    <div className="signin">
      <section className="signin-art">
        <span className="mark"><Logo />CashSync</span>
        <div className="signin-demo">
          <blockquote className="bubble">bro yo kalo hoodie L size euta, Chabahil ma deliver garnu. esewa ma pay garchu</blockquote>
          <div className="signin-read">
            <b>Order #1052</b>
            <span>Hoodie · Black · L · Chabahil · eSewa</span>
          </div>
        </div>
        <p className="signin-line">Orders from chat, <em>read for you.</em></p>
      </section>

      <form className="signin-form" onSubmit={(e) => { e.preventDefault(); navigate('/'); }}>
        <div>
          <h1>Sign in</h1>
          <p className="muted">to your shop on CashSync</p>
        </div>
        <label className="field">
          Email
          <input type="email" autoComplete="email" placeholder="you@yourshop.com" />
        </label>
        <label className="field">
          Password
          <input type="password" autoComplete="current-password" />
        </label>
        <button className="btn accent block" type="submit">Sign in</button>
        <p className="muted small">
          New shop? <a className="tlink" href="/landing/index.html#join">Join the pilot</a>
        </p>
      </form>
    </div>
  );
}
