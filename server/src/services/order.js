// Counting, pricing and approving orders (FR-03, FR-07).
const Order = require('../models/order.model');
const Product = require('../models/product.model');

// A dozen of a product that is counted in pieces takes 12 from the stock
const perUnit = (item, product) => (item.unit === 'dozen' && product.unit === 'pcs' ? 12 : 1);

// What an order is worth at today's prices. Items without a price or a quantity count as 0
function orderValue(order, productsById) {
  return order.items.reduce((sum, item) => {
    const product = productsById.get(String(item.product));
    return sum + (product?.price ?? 0) * (item.quantity ?? 0) * (product ? perUnit(item, product) : 1);
  }, 0);
}

const refuse = (status, error) => ({ status, error });

/**
 * Confirms a pending order and takes its items out of the stock.
 * @param {object} user the signed-in owner or staff member
 * @param {string} id the order
 * @param {object} quantities amounts for items the customer gave none for, by product ID
 * @returns {{ status: number, error?: string }}
 */
async function approveOrder(user, id, quantities = {}) {
  const business = user.business._id;
  const order = await Order.findOne({ _id: id, business });
  if (!order) return refuse(404, 'This order was not found');
  if (order.status !== 'pending') return refuse(409, 'This order was already decided');

  const products = await Product.find({ business, _id: { $in: order.items.map((i) => i.product).filter(Boolean) } });
  const byId = new Map(products.map((p) => [String(p._id), p]));
  const items = [];
  for (const item of order.items.map((i) => i.toObject())) {
    const product = byId.get(String(item.product));
    if (!product) return refuse(409, `${item.name} is not in your products`);
    if (!product.active) return refuse(409, `${product.name} is not on sale`);
    const quantity = item.quantity ?? quantities[String(item.product)];
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) return refuse(400, `Enter how many ${product.name}`);
    items.push({ ...item, quantity });
  }

  // Only one request can change the order from pending, so the stock is taken once
  const claimed = await Order.findOneAndUpdate(
    { _id: id, business, status: 'pending' },
    { status: 'confirmed', items, issues: [], decidedBy: user._id, decidedAt: new Date() },
  );
  if (!claimed) return refuse(409, 'This order was already decided');

  // shortcut: a server crash during this loop leaves the stock half taken, use a transaction when MongoDB runs as a replica set
  const taken = [];
  for (const item of items) {
    const product = byId.get(String(item.product));
    const pieces = item.quantity * perUnit(item, product);
    const done = await Product.updateOne({ _id: product._id, stock: { $gte: pieces } }, { $inc: { stock: -pieces } });
    if (!done.modifiedCount) {
      for (const t of taken) await Product.updateOne({ _id: t.id }, { $inc: { stock: t.pieces } });
      await Order.updateOne({ _id: id }, { status: 'pending', items: order.items, issues: order.issues, $unset: { decidedBy: 1, decidedAt: 1 } });
      return refuse(409, `Not enough ${product.name} in stock`);
    }
    taken.push({ id: product._id, pieces });
  }
  return { status: 200 };
}

module.exports = { approveOrder, orderValue, perUnit };
