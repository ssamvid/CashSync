import { PageHead } from '../components/ui.jsx';
import { shop } from '../data/sample.js';

// Shop details, order reading, staff and language. Design only: nothing is saved yet.
export default function Settings() {
  return (
    <>
      <PageHead title="Settings">
        <button className="btn" type="button">Save changes</button>
      </PageHead>

      <div className="settings">
        <section className="card">
          <h2>Shop</h2>
          <div className="form-grid">
            <label className="field">Shop name<input defaultValue={shop.name} /></label>
            <label className="field">Phone<input type="tel" defaultValue="98XXXXXXXX" /></label>
            <label className="field">City<input defaultValue="Kathmandu" /></label>
            <label className="field">Delivery fee (Rs)<input type="number" defaultValue="100" /></label>
          </div>
        </section>

        <section className="card">
          <h2>Reading orders</h2>
          <label className="switch-row">
            <span>Approve orders by itself<small>Only when every detail was read and the size is in stock</small></span>
            <input className="switch" type="checkbox" />
          </label>
          <label className="switch-row">
            <span>Ask customers for missing details<small>Sends a short reply in the same chat</small></span>
            <input className="switch" type="checkbox" defaultChecked />
          </label>
          <label className="switch-row">
            <span>Channels<small>Messenger connected. Paste other chats in Add messages</small></span>
            <button className="btn ghost sm" type="button">Manage</button>
          </label>
        </section>

        <section className="card">
          <h2>Staff</h2>
          <ul className="list">
            {shop.staff.map((s) => (
              <li key={s.name}>
                <span><b>{s.name}</b> <span className="muted">· {s.role}</span></span>
                <span className="muted">{s.access}</span>
              </li>
            ))}
          </ul>
          <button className="btn ghost sm more" type="button">Add staff</button>
        </section>

        <section className="card">
          <h2>Language</h2>
          <label className="field narrow-field">
            App language
            <select defaultValue="en">
              <option value="en">English</option>
              <option value="ne">नेपाली</option>
            </select>
          </label>
        </section>
      </div>
    </>
  );
}
