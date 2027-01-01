// Approving orders, on a separate test database. Needs MongoDB: docker compose up -d
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const app = require('../src/app');
const Order = require('../src/models/order.model');
const Product = require('../src/models/product.model');
const User = require('../src/models/user.model');

let server;
let base;
let shopA;
let shopB;
let kurta;
let socks;

async function call(method, path, cookie, body) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(cookie && { cookie }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json(), cookie: res.headers.get('set-cookie')?.split(';')[0] };
}
const register = (email) => call('POST', '/api/auth/register', null, { businessName: 'Shop', name: 'Owner', email, password: 'test-password' });
const pending = (items, issues = []) => Order.create({ business: shopA.data.business.id, source: 'manual', items, issues });
const approve = (order, body, cookie = shopA.cookie) => call('POST', `/api/orders/${order._id}/approve`, cookie, body);
const stockOf = async (product) => (await Product.findById(product._id)).stock;

before(async () => {
  await mongoose.connect('mongodb://localhost:27017/cashsync_order_test', { serverSelectionTimeoutMS: 3000 });
  await mongoose.connection.dropDatabase();
  server = app.listen(0);
  base = `http://localhost:${server.address().port}`;
  shopA = await register('a@example.com');
  shopB = await register('b@example.com');
  const business = shopA.data.business.id;
  kurta = await Product.create({ business, name: 'Kurta', price: 2000, stock: 10 });
  socks = await Product.create({ business, name: 'Socks', price: 100, stock: 30 });
});

after(async () => {
  server?.close();
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('approving takes the stock once and adds to today\'s numbers', async () => {
  const order = await pending([{ product: kurta._id, name: 'Kurta', quantity: 2, unit: 'pcs' }, { product: socks._id, name: 'Socks', quantity: 1, unit: 'dozen' }]);
  assert.equal((await call('GET', '/api/dashboard', shopA.cookie)).data.waitingValue, 5200);

  const both = await Promise.all([approve(order), approve(order)]);
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 409]);
  assert.deepEqual([await stockOf(kurta), await stockOf(socks)], [8, 18]);

  const saved = await Order.findById(order._id);
  assert.equal(saved.status, 'confirmed');
  assert.ok(saved.decidedBy && saved.decidedAt);
  const { data } = await call('GET', '/api/dashboard', shopA.cookie);
  assert.deepEqual([data.approvedToday, data.waitingValue, data.orders.length], [{ count: 1, value: 5200 }, 0, 0]);
});

test('not enough stock changes nothing', async () => {
  const order = await pending([{ product: kurta._id, name: 'Kurta', quantity: 1 }, { product: socks._id, name: 'Socks', quantity: 500 }]);
  const res = await approve(order);
  assert.deepEqual([res.status, res.data.error], [409, 'Not enough Socks in stock']);
  assert.deepEqual([await stockOf(kurta), await stockOf(socks)], [8, 18]);
  const saved = await Order.findById(order._id);
  assert.deepEqual([saved.status, saved.decidedBy, saved.items.length], ['pending', undefined, 2]);
});

test('a missing quantity must be filled in first', async () => {
  const order = await pending([{ product: kurta._id, name: 'Kurta' }], ['Missing quantity for Kurta']);
  assert.equal((await approve(order)).status, 400);
  for (const bad of [0, -3, 1.5, '2', 1000]) assert.equal((await approve(order, { quantities: { [kurta._id]: bad } })).status, 400);
  assert.equal((await approve(order, { quantities: { [kurta._id]: 3 } })).status, 200);
  assert.equal(await stockOf(kurta), 5);
  const saved = await Order.findById(order._id);
  assert.deepEqual([saved.items[0].quantity, saved.issues.length], [3, 0]);
});

test('refuses unknown products, other stores, visitors and customers', async () => {
  assert.equal((await approve(await pending([{ name: 'topi', quantity: 1 }]))).status, 409);
  const order = await pending([{ product: kurta._id, name: 'Kurta', quantity: 1 }]);
  assert.equal((await approve(order, undefined, shopB.cookie)).status, 404);
  assert.equal((await approve(order, undefined, null)).status, 401);
  assert.equal((await call('POST', '/api/orders/not-an-id/approve', shopA.cookie)).status, 404);
  await User.updateOne({ email: 'a@example.com' }, { role: 'customer' });
  assert.equal((await approve(order)).status, 403);
  assert.equal(await stockOf(kurta), 5);
});
