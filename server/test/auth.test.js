// Runs the real app on a separate test database. Needs MongoDB: docker compose up -d
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const app = require('../src/app');
const apiDoc = require('../openapi.json');
const Business = require('../src/models/business.model');
const Order = require('../src/models/order.model');
const Product = require('../src/models/product.model');
const Session = require('../src/models/session.model');
const User = require('../src/models/user.model');

let server;
let base;

before(async () => {
  await mongoose.connect('mongodb://localhost:27017/cashsync_auth_test', { serverSelectionTimeoutMS: 3000 });
  await mongoose.connection.dropDatabase();
  await Promise.all([User.init(), Session.init()]);
  server = app.listen(0);
  base = `http://localhost:${server.address().port}`;
});

after(async () => {
  server?.close();
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

async function call(method, path, { body, cookie } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(cookie && { cookie }) },
    body: body && JSON.stringify(body),
  });
  const reply = await res.text();
  return {
    status: res.status,
    data: reply.startsWith('{') ? JSON.parse(reply) : reply,
    setCookie: res.headers.get('set-cookie') ?? '',
    cookie: res.headers.get('set-cookie')?.split(';')[0],
  };
}

const shop = (email, businessName = 'Test Shop') => ({ businessName, name: 'Test Owner', email, password: 'test-password' });

test('registers a store, signs the owner in and hides the password', async () => {
  const res = await call('POST', '/api/auth/register', { body: shop('One@Example.com') });
  assert.equal(res.status, 201);
  assert.equal(res.data.role, 'owner');
  assert.equal(res.data.business.name, 'Test Shop');
  assert.ok(!JSON.stringify(res.data).includes('password'));
  assert.match(res.setCookie, /HttpOnly/);
  assert.match(res.setCookie, /SameSite=Lax/);

  const user = await User.findOne({ email: 'one@example.com' });
  assert.ok(!user.passwordHash.includes('test-password'));
  assert.equal((await call('GET', '/api/auth/me', { cookie: res.cookie })).status, 200);
});

test('refuses a used email and bad details without leaving a business behind', async () => {
  const count = await Business.countDocuments();
  assert.equal((await call('POST', '/api/auth/register', { body: shop('one@example.com') })).status, 409);
  assert.equal((await call('POST', '/api/auth/register', { body: { ...shop('new@example.com'), password: 'short' } })).status, 400);
  assert.equal((await call('POST', '/api/auth/register', { body: { ...shop('new@example.com'), businessName: ' ' } })).status, 400);
  assert.equal(await Business.countDocuments(), count);
});

test('two registrations at once with one email make one account', async () => {
  const both = await Promise.all([1, 2].map(() => call('POST', '/api/auth/register', { body: shop('same@example.com', 'Twice') })));
  assert.deepEqual(both.map((r) => r.status).sort(), [201, 409]);
  assert.equal(await Business.countDocuments({ name: 'Twice' }), 1);
});

test('a visitor cannot choose their own role', async () => {
  const res = await call('POST', '/api/auth/register', { body: { ...shop('role@example.com'), role: 'super_admin' } });
  assert.equal(res.data.role, 'owner');
});

test('signs in, and signing out ends the session', async () => {
  const body = { email: 'one@example.com', password: 'test-password' };
  const { status, cookie } = await call('POST', '/api/auth/login', { body });
  assert.equal(status, 200);
  assert.equal((await call('POST', '/api/auth/logout', { cookie })).status, 204);
  assert.equal((await call('GET', '/api/auth/me', { cookie })).status, 401);
});

test('refuses wrong passwords, query tricks and too many tries', async () => {
  assert.equal((await call('POST', '/api/auth/login', { body: { email: { $gt: '' }, password: 'x' } })).status, 400);
  const body = { email: 'role@example.com', password: 'wrong-password' };
  for (let i = 0; i < 5; i += 1) assert.equal((await call('POST', '/api/auth/login', { body })).status, 401);
  assert.equal((await call('POST', '/api/auth/login', { body: { ...body, password: 'test-password' } })).status, 429);
});

test('a switched-off business is signed out', async () => {
  const { cookie, data } = await call('POST', '/api/auth/register', { body: shop('off@example.com') });
  await Business.updateOne({ _id: data.business.id }, { active: false });
  assert.equal((await call('GET', '/api/auth/me', { cookie })).status, 401);
});

test('the dashboard needs a sign-in and shows only the user\'s own store', async () => {
  assert.equal((await call('GET', '/api/dashboard')).status, 401);
  const a = await call('POST', '/api/auth/register', { body: shop('a@example.com', 'Shop A') });
  const b = await call('POST', '/api/auth/register', { body: shop('b@example.com', 'Shop B') });
  const business = a.data.business.id;
  await Product.create({ business, name: 'Kurta', stock: 1 });
  await Order.create({ business, items: [{ name: 'Kurta', quantity: 1 }], source: 'manual' });
  await Order.create({ business, items: [{ name: 'Kurta' }], issues: ['Quantity missing'], source: 'manual' });

  const own = (await call('GET', '/api/dashboard', { cookie: a.cookie })).data;
  assert.deepEqual(own.counts, { ready: 1, needDetail: 1, customers: 0, products: 1 });
  assert.equal(own.orders.length, 2);
  assert.deepEqual([own.stock[0].name, own.stock[0].low], ['Kurta', true]);

  const other = (await call('GET', '/api/dashboard', { cookie: b.cookie })).data;
  assert.deepEqual(other.counts, { ready: 0, needDetail: 0, customers: 0, products: 0 });
  assert.equal(other.orders.length + other.stock.length, 0);
});

test('bad JSON gets a short error, and every documented address exists', async () => {
  const bad = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' });
  assert.equal(bad.status, 400);
  assert.deepEqual(await bad.json(), { error: 'The request is not valid' });
  assert.equal((await call('GET', '/api-docs/')).status, 200);
  for (const [path, methods] of Object.entries(apiDoc.paths)) {
    for (const method of Object.keys(methods)) {
      assert.notEqual((await call(method.toUpperCase(), path)).status, 404, `${method} ${path}`);
    }
  }
});
