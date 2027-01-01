// The numbers on the Today screen, for the signed-in user's business only.
const Customer = require('../models/customer.model');
const Order = require('../models/order.model');
const Product = require('../models/product.model');
const { orderValue, perUnit } = require('../services/order');

const LOW_STOCK = 2;

async function show(req, res) {
  const business = req.user.business?._id;
  if (!business) return res.status(403).json({ error: 'This account has no business' });

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const [customers, products, pending, approved] = await Promise.all([
    Customer.countDocuments({ business }),
    Product.find({ business }).sort({ stock: 1, name: 1 }),
    Order.find({ business, status: 'pending' }).sort({ createdAt: -1 })
      .populate('customer', 'name').populate('message', 'text'),
    Order.find({ business, status: 'confirmed', decidedAt: { $gte: startOfDay } }),
  ]);

  const byId = new Map(products.map((p) => [String(p._id), p]));
  const active = products.filter((p) => p.active);
  const value = (orders) => orders.reduce((sum, o) => sum + orderValue(o, byId), 0);
  const needDetail = pending.filter((o) => o.issues.length > 0).length;

  res.json({
    counts: { ready: pending.length - needDetail, needDetail, customers, products: active.length },
    waitingValue: value(pending),
    approvedToday: { count: approved.length, value: value(approved) },
    messengerConnected: Boolean(req.user.business.channels?.messengerPageId),
    orders: pending.slice(0, 20).map((o) => ({
      id: o._id,
      customer: o.customer?.name ?? 'New customer',
      message: o.message?.text ?? '',
      items: o.items.map((i) => {
        const product = byId.get(String(i.product));
        return {
          product: product?.active ? product._id : null,
          name: i.name,
          quantity: i.quantity ?? null,
          unit: i.unit ?? '',
          price: product?.price == null ? null : product.price * perUnit(i, product),
        };
      }),
      issues: o.issues,
    })),
    stock: active.slice(0, 6).map((p) => ({ id: p._id, name: p.name, stock: p.stock, low: p.stock <= LOW_STOCK })),
  });
}

module.exports = { show };
