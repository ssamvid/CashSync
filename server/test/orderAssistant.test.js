const { test } = require('node:test');
const assert = require('node:assert/strict');
const { extractOrder } = require('../src/services/orderAssistant');

// Sample catalogue (synthetic)
const catalogue = [
  { _id: 'kurta', name: 'Kurta', unit: 'pcs' },
  { _id: 'hoodie', name: 'Hoodie', unit: 'pcs' },
  { _id: 'jeans', name: 'Jeans Pant', unit: 'pcs' },
  { _id: 'tshirt', name: 'T-shirt', unit: 'pcs' },
  { _id: 'saree', name: 'Saree', unit: 'pcs', active: false },
];

// Shorter view of the result: "product:quantity:unit"
const summary = (text) => {
  const { items, issues } = extractOrder(text, catalogue);
  return { items: items.map((i) => `${i.product ?? i.name}:${i.quantity ?? '?'}:${i.unit ?? '?'}`), issues };
};

test('Romanised Nepali with "ota"', () => {
  assert.deepEqual(summary('2 ota kurta chaiyo'), { items: ['kurta:2:pcs'], issues: [] });
});

test('number word after the product', () => {
  assert.deepEqual(summary('kalo hoodie L size euta, Chabahil ma deliver garnu').items, ['hoodie:1:pcs']);
});

test('spelling variants and two products', () => {
  assert.deepEqual(summary('kurtaa 3 ta ra hoodi 1').items, ['kurta:3:pcs', 'hoodie:1:pcs']);
});

test('English with a two-word product and "tshirt"', () => {
  assert.deepEqual(summary('I want 2 jeans pant and one tshirt').items, ['jeans:2:pcs', 'tshirt:1:pcs']);
});

test('Devanagari digits', () => {
  assert.deepEqual(summary('३ ota kurta').items, ['kurta:3:pcs']);
});

test('number joined to the unit', () => {
  assert.deepEqual(summary('2ota kurta pathaunus').items, ['kurta:2:pcs']);
});

test('missing quantity is flagged', () => {
  assert.deepEqual(summary('kurta chaiyo'), { items: ['kurta:?:pcs'], issues: ['Missing quantity for Kurta'] });
});

test('unknown product is flagged, not matched', () => {
  assert.deepEqual(summary('2 ota kalo topi pathaunus'), {
    items: ['kalo topi:2:pcs'], issues: ['Product not recognised: kalo topi'],
  });
});

test('inactive product is flagged', () => {
  assert.deepEqual(summary('1 saree').issues, ['Saree is not available (inactive)']);
});

test('a question is not an order', () => {
  assert.deepEqual(summary('hi, price kati ho?'), { items: [], issues: [] });
});

test('similar names go to the closest product', () => {
  const shop = ['Kurta', 'Kurti', 'Shirt', 'T-shirt'].map((n) => ({ _id: n, name: n, unit: 'pcs' }));
  const names = (text) => extractOrder(text, shop).items.map((i) => `${i.name}:${i.quantity}`);
  assert.deepEqual(names('2 ota kurti chaiyo'), ['Kurti:2']);
  assert.deepEqual(names('1 kurta ra 1 kurti'), ['Kurta:1', 'Kurti:1']);
  assert.deepEqual(names('2 shirt'), ['Shirt:2']);
  assert.deepEqual(names('ek tshirt'), ['T-shirt:1']);
});

test('punctuation separates items', () => {
  assert.deepEqual(summary('jacket chaiyo, 1 kalo topi pani').items, ['kalo topi:1:?']);
  assert.deepEqual(summary('kurta chaiyo, 1 kalo topi pani'), {
    items: ['kurta:?:pcs', 'kalo topi:1:?'],
    issues: ['Missing quantity for Kurta', 'Product not recognised: kalo topi'],
  });
});

test('a phone number is not a quantity', () => {
  assert.deepEqual(summary('kurta 1, number 9841234567'), { items: ['kurta:1:pcs'], issues: [] });
});
