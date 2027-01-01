// The numbers on the Today screen, for the signed-in user's business only.
const Customer = require('../models/customer.model');
const Order = require('../models/order.model');
const Product = require('../models/product.model');

const LOW_STOCK = 2;

async function show(req, res) {
  const business = req.user.business?._id;
  if (!business) return res.status(403).json({ error: 'This account has no business' });

  const [ready, needDetail, customers, products, orders, lowStock] = await Promise.all([
    Order.countDocuments({ business, status: 'pending', issues: { $size: 0 } }),
    Order.countDocuments({ business, status: 'pending', 'issues.0': { $exists: true } }),
    Customer.countDocuments({ business }),
    Product.countDocuments({ business, active: true }),
    Order.find({ business, status: 'pending' }).sort({ createdAt: -1 }).limit(5)
      .populate('customer', 'name').populate('message', 'text'),
    Product.find({ business, active: true, stock: { $lte: LOW_STOCK } }).sort({ stock: 1 }).limit(6),
  ]);

  res.json({
    counts: { ready, needDetail, customers, products },
    messengerConnected: Boolean(req.user.business.channels?.messengerPageId),
    orders: orders.map((o) => ({
      id: o._id,
      customer: o.customer?.name ?? 'New customer',
      message: o.message?.text ?? '',
      items: o.items.map((i) => ({ name: i.name, quantity: i.quantity ?? null, unit: i.unit ?? '' })),
      issues: o.issues,
    })),
    lowStock: lowStock.map((p) => ({ id: p._id, name: p.name, stock: p.stock })),
  });
}

module.exports = { show };
