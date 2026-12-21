// Rule-based order assistant: finds product names, quantities and units in a
// Romanised Nepali, Nepali or English message and matches them to the business
// catalogue (FR-11). It is also the rule-based baseline for the later LLM version.

const NUMBER_WORDS = {
  ek: 1, euta: 1, eauta: 1, auta: 1, yauta: 1, one: 1,
  dui: 2, duita: 2, two: 2,
  tin: 3, tinta: 3, three: 3,
  char: 4, charta: 4, four: 4,
  panch: 5, panchta: 5, five: 5,
  chha: 6, chhata: 6, six: 6,
  saat: 7, satta: 7, seven: 7,
  aath: 8, aathta: 8, eight: 8,
  nau: 9, nauta: 9, nine: 9,
  das: 10, dasta: 10, ten: 10,
};

const UNIT_WORDS = {
  ota: 'pcs', wota: 'pcs', wata: 'pcs', ta: 'pcs', pcs: 'pcs', pc: 'pcs', piece: 'pcs', pieces: 'pcs',
  kg: 'kg', kilo: 'kg',
  pair: 'pair', jor: 'pair', jodi: 'pair',
  packet: 'packet', pkt: 'packet', poka: 'packet',
  dozen: 'dozen', darjan: 'dozen',
};

// Words that are never part of an unknown product's name
const SKIP_WORDS = new Set(['.', 'size', 'ko', 'ma', 'ra', 'and', 'chaiyo', 'chahiyo', 'deu', 'dinus',
  'pathaunus', 'pathau', 'please', 'plz', 'hajur', 'ni', 'la', 'want', 'need', 's', 'm', 'l', 'xl', 'xxl']);

const DEVANAGARI_DIGITS = '०१२३४५६७८९';

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[०-९]/g, (d) => String(DEVANAGARI_DIGITS.indexOf(d)))
    .replace(/(\d+)([a-z]+)/g, '$1 $2') // "2ota" -> "2 ota"
    .replace(/[,.!?;\n\u0964]+/g, ' . ') // punctuation is kept as a "." token that separates items
    .split(/[^a-z0-9\u0900-\u097f.]+/)
    .filter(Boolean);
}

// Quantities are small whole numbers; longer numbers are phone numbers or prices
function toQuantity(token) {
  if (/^\d{1,3}$/.test(token)) return Number(token) || null;
  return NUMBER_WORDS[token] ?? null;
}

// How alike two words are, from 0 to 1 (based on edit distance), so spelling variants still match
function similarity(a, b) {
  if (a === b) return 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j += 1) d[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return 1 - d[a.length][b.length] / Math.max(a.length, b.length);
}

const MATCH_THRESHOLD = 0.75;

// Finds where each catalogue product is mentioned: [{ product, start, end }]
function findProducts(tokens, products) {
  // Every possible match, with how close it is
  const candidates = [];
  for (const product of products) {
    const words = tokenize(product.name);
    const joined = words.join('');
    for (let i = 0; i < tokens.length; i += 1) {
      const window = tokens.slice(i, i + words.length);
      if (window.length === words.length) {
        const scores = words.map((w, k) => similarity(w, window[k]));
        if (scores.every((s) => s >= MATCH_THRESHOLD)) {
          const score = scores.reduce((a, b) => a + b, 0) / scores.length;
          candidates.push({ product, start: i, end: i + words.length - 1, score, size: words.length });
        }
      }
      // "tshirt" in a message should match "T-shirt" in the catalogue
      if (words.length > 1) {
        const score = similarity(joined, tokens[i]);
        if (score >= MATCH_THRESHOLD) candidates.push({ product, start: i, end: i, score, size: words.length });
      }
    }
  }

  // Closest matches win, so "kurti" goes to Kurti and not Kurta, and "tshirt" to T-shirt and not Shirt.
  // Each word belongs to one product, and each product is taken once.
  candidates.sort((a, b) => b.score - a.score || b.size - a.size);
  const taken = new Set();
  const found = [];
  for (const c of candidates) {
    const positions = Array.from({ length: c.end - c.start + 1 }, (_, k) => c.start + k);
    if (found.some((f) => f.product === c.product) || positions.some((p) => taken.has(p))) continue;
    positions.forEach((p) => taken.add(p));
    found.push(c);
  }
  return found.sort((a, b) => a.start - b.start);
}

// Looks for a quantity (and unit) near a product: first just before it, then just after
function findQuantity(tokens, from, to, used) {
  const look = (i) => {
    if (i < 0 || i >= tokens.length || used.has(i)) return null;
    const quantity = toQuantity(tokens[i]);
    if (!quantity) return null;
    const unitToken = tokens[i + 1];
    return { index: i, quantity, unit: UNIT_WORDS[unitToken] };
  };
  // The search stops at punctuation, so "jacket chaiyo, 1 topi" does not give the 1 to the jacket
  for (let i = from - 1; i >= Math.max(0, from - 3) && tokens[i] !== '.'; i -= 1) {
    const hit = look(i);
    if (hit) return hit;
  }
  for (let i = to + 1; i <= Math.min(tokens.length - 1, to + 3) && tokens[i] !== '.'; i += 1) {
    const hit = look(i);
    if (hit) return hit;
  }
  return null;
}

/**
 * Extracts order items from a message.
 * @param {string} text the customer's message
 * @param {Array<{_id, name, unit, active}>} products the business catalogue
 * @returns {{ items: Array<{product, name, quantity, unit}>, issues: string[] }}
 */
function extractOrder(text, products) {
  const tokens = tokenize(text);
  const used = new Set(); // token positions already used for a product or quantity
  const items = [];
  const issues = [];

  for (const { product, start, end } of findProducts(tokens, products)) {
    for (let i = start; i <= end; i += 1) used.add(i);
    const hit = findQuantity(tokens, start, end, used);
    if (hit) {
      used.add(hit.index);
      if (hit.unit) used.add(hit.index + 1);
    } else {
      issues.push(`Missing quantity for ${product.name}`);
    }
    if (product.active === false) issues.push(`${product.name} is not available (inactive)`);
    items.push({ product: product._id, name: product.name, quantity: hit?.quantity, unit: hit?.unit ?? product.unit });
  }

  // A quantity that belongs to no catalogue product points to an unrecognised product
  tokens.forEach((token, i) => {
    const quantity = toQuantity(token);
    if (!quantity || used.has(i)) return;
    let j = i + 1;
    const unit = UNIT_WORDS[tokens[j]];
    if (unit) j += 1;
    const nameWords = [];
    while (j < tokens.length && nameWords.length < 2 && !SKIP_WORDS.has(tokens[j]) && !toQuantity(tokens[j])) {
      nameWords.push(tokens[j]);
      j += 1;
    }
    if (nameWords.length === 0) return;
    const name = nameWords.join(' ');
    items.push({ name, quantity, unit });
    issues.push(`Product not recognised: ${name}`);
  });

  return { items, issues };
}

module.exports = { extractOrder, tokenize, similarity };
