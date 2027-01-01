import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../components/ui.jsx';
import { api } from '../api.js';

// Sign in, or register a new shop when `register` is set
export default function SignIn({ register = false }) {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const body = Object.fromEntries(new FormData(e.currentTarget));
      await api(register ? '/auth/register' : '/auth/login', { method: 'POST', body });
      sessionStorage.removeItem('joinEmail');
      navigate('/');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="signin">
      <section className="signin-art">
        <a className="mark" href="/landing/index.html"><Logo />CashSync</a>
        <div className="signin-demo">
          <blockquote className="bubble">bro yo kalo hoodie L size euta, Chabahil ma deliver garnu. esewa ma pay garchu</blockquote>
          <div className="signin-read">
            <b>Order #1052</b>
            <span>Hoodie · Black · L · Chabahil · eSewa</span>
          </div>
        </div>
        <p className="signin-line">Orders from chat, <em>read for you.</em></p>
      </section>

      <form className="signin-form" onSubmit={submit}>
        <div>
          <h1>{register ? 'Register your shop' : 'Sign in'}</h1>
          <p className="muted">{register ? 'and go straight to your dashboard' : 'to your shop on CashSync'}</p>
        </div>
        {register && (
          <>
            <label className="field">
              Shop name
              <input name="businessName" autoComplete="organization" maxLength={100} required />
            </label>
            <label className="field">
              Your name
              <input name="name" autoComplete="name" maxLength={100} required />
            </label>
          </>
        )}
        <label className="field">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@yourshop.com"
            defaultValue={register ? sessionStorage.getItem('joinEmail') ?? '' : ''}
            required
          />
        </label>
        <label className="field">
          Password
          <input
            name="password"
            type="password"
            autoComplete={register ? 'new-password' : 'current-password'}
            minLength={register ? 8 : undefined}
            maxLength={128}
            required
          />
          {register && <small className="muted">At least 8 characters</small>}
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn accent block" type="submit" disabled={busy}>
          {register ? 'Register shop' : 'Sign in'}
        </button>
        <p className="muted small">
          {register
            ? <>Already registered? <Link className="tlink" to="/signin">Sign in</Link></>
            : <>New shop? <Link className="tlink" to="/register">Register your shop</Link></>}
        </p>
      </form>
    </div>
  );
}
