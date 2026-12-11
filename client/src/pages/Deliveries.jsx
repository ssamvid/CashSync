import { PageHead, Stat, Pill } from '../components/ui.jsx';
import { parcels, rs } from '../data/sample.js';

// "Which parcels are out, late or back?"
export default function Deliveries() {
  const onRoad = parcels.filter((p) => p.state === 'Out' || p.state === 'Late');
  const count = (state) => parcels.filter((p) => p.state === state).length;
  const codDue = onRoad.reduce((sum, p) => sum + p.cod, 0);

  return (
    <>
      <PageHead title="Deliveries" sub="Parcels with couriers and riders" />

      <div className="stats">
        <Stat label="Out now" value={onRoad.length} />
        <Stat label="Running late" value={count('Late')} note="Out 4+ days" />
        <Stat label="Returned this week" value={count('Returned')} />
        <Stat lead label="Cash to collect" value={rs(codDue)} note="Cash on delivery" />
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order</th><th>Customer</th><th>Courier</th><th>Place</th>
              <th className="num">Days out</th><th className="num">COD</th><th>State</th><th />
            </tr>
          </thead>
          <tbody>
            {parcels.map((p) => (
              <tr key={p.orderId}>
                <td><b>#{p.orderId}</b></td>
                <td>{p.customer}</td>
                <td>{p.courier}</td>
                <td>{p.place}</td>
                <td className="num">{p.daysOut}</td>
                <td className="num">{p.cod ? rs(p.cod) : 'Paid'}</td>
                <td><Pill>{p.state}</Pill></td>
                <td className="num">
                  {(p.state === 'Out' || p.state === 'Late') && (
                    <span className="row-actions">
                      <button className="btn ghost sm" type="button">Delivered</button>
                      <button className="btn ghost sm" type="button">Returned</button>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
