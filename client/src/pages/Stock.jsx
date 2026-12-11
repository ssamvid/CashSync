import { PageHead, Stat } from '../components/ui.jsx';
import { products, SIZES, LOW, rs, piecesOf, lowSizes } from '../data/sample.js';

const sizeClass = (n) => (n === 0 ? 'size out' : n <= LOW ? 'size low' : 'size');

// "Which sizes are running out?"
export default function Stock() {
  const pieces = products.reduce((sum, p) => sum + piecesOf(p), 0);
  const value = products.reduce((sum, p) => sum + piecesOf(p) * p.cost, 0);

  return (
    <>
      <PageHead title="Products & stock" sub="Stock by size for every product">
        <button className="btn" type="button">Add product</button>
      </PageHead>

      <div className="stats">
        <Stat label="Products" value={products.length} />
        <Stat label="Pieces in stock" value={pieces} />
        <Stat label="Stock value at cost" value={rs(value)} />
        <Stat lead label="Sizes running low" value={lowSizes().length} note={`${LOW} or fewer left`} />
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product</th><th className="num">Price</th><th className="num">Cost</th>
              {SIZES.map((s) => <th key={s} className="center">{s}</th>)}
              <th className="num">In stock</th><th />
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td><b>{p.name}</b><small>{p.colour}</small></td>
                <td className="num">{rs(p.price)}</td>
                <td className="num">{rs(p.cost)}</td>
                {SIZES.map((s) => (
                  <td key={s} className="center"><span className={sizeClass(p.stock[s])}>{p.stock[s]}</span></td>
                ))}
                <td className="num">{piecesOf(p)}</td>
                <td className="num"><button className="btn ghost sm" type="button">Restock</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="legend">
        <span className="size low">2</span> running low <span className="size out">0</span> sold out
      </p>
    </>
  );
}
