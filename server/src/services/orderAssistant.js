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

// A word matches a product name when it is at least this similar (allows spelling mistakes)
const MATCH_THRESHOLD = 0.75;

// Step 1: split a message into lowercase words. Punctuation becomes "." so it can separate items.
function toWords(text) {
  return text
    .toLowerCase()
    .replace(/[०-९]/g, (d) => '०१२३४५६७८९'.indexOf(d)) // Nepali digits: ३ -> 3
    .replace(/(\d+)([a-z]+)/g, '$1 $2') // "2ota" -> "2 ota"
    .replace(/[,.!?;\n।]+/g, ' . ')
    .split(/[^a-z0-9\u0900-\u097f.]+/)
    .filter(Boolean);
}

// A word as a quantity: "2" -> 2, "euta" -> 1. Longer numbers are phone numbers or prices, not quantities.
function toQuantity(word) {
  if (/^\d{1,3}$/.test(word)) return Number(word) || null;
  return NUMBER_WORDS[word] ?? null;
}

// How alike two words are, from 0 (different) to 1 (same), using edit distance:
// the fewest letters to add, remove or change to turn one word into the other
function similarity(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const change = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + change);
    }
    previous = current;
  }
  return 1 - previous[b.length] / Math.max(a.length, b.length);
}

// How well a product's name matches the message at position i (score 0 = no match), and how many words it uses
function matchAt(words, i, product) {
  const nameWords = toWords(product.name);
  // Word by word: "jeans pant" matches "Jeans Pant"
  const score = Math.min(...nameWords.map((w, k) => (words[i + k] ? similarity(w, words[i + k]) : 0)));
  if (score >= MATCH_THRESHOLD) return { score, length: nameWords.length };
  // Written as one word: "tshirt" matches "T-shirt"
  const joined = similarity(nameWords.join(''), words[i]);
  if (nameWords.length > 1 && joined >= MATCH_THRESHOLD) return { score: joined, length: 1 };
  return { score: 0 };
}

// Step 2: find the products in the message. At each word the closest product wins,
// so "kurti" goes to Kurti and not Kurta. Each product is counted once.
function findProducts(words, products) {
  const found = [];
  for (let i = 0; i < words.length; i += 1) {
    let best = { score: 0 };
    for (const product of products) {
      if (found.some((f) => f.product === product)) continue;
      const match = matchAt(words, i, product);
      if (match.score > best.score) best = { ...match, product };
    }
    if (best.product) {
      found.push({ product: best.product, start: i, end: i + best.length - 1 });
      i += best.length - 1; // skip the rest of a multi-word name
    }
  }
  return found;
}

// Step 3: find a product's quantity: up to 3 words before it, then up to 3 words after.
// It stops at punctuation, so in "jacket chaiyo, 1 topi" the 1 is not given to the jacket.
function findQuantity(words, start, end, used) {
  const search = (from, step) => {
    for (let i = from, n = 0; n < 3 && i >= 0 && i < words.length && words[i] !== '.'; i += step, n += 1) {
      const quantity = toQuantity(words[i]);
      if (quantity && !used.has(i)) return { index: i, quantity, unit: UNIT_WORDS[words[i + 1]] };
    }
    return null;
  };
  return search(start - 1, -1) ?? search(end + 1, +1);
}

/**
 * Reads an order from a customer's message.
 * @param {string} text the customer's message
 * @param {Array<{_id, name, unit, active}>} products the business catalogue
 * @returns {{ items: Array<{product, name, quantity, unit}>, issues: string[] }}
 */
function extractOrder(text, products) {
  const words = toWords(text);
  const used = new Set(); // positions of words already used for a product or a quantity
  const items = [];
  const issues = [];

  for (const { product, start, end } of findProducts(words, products)) {
    for (let i = start; i <= end; i += 1) used.add(i);
    const hit = findQuantity(words, start, end, used);
    if (hit) {
      used.add(hit.index);
      if (hit.unit) used.add(hit.index + 1);
    } else {
      issues.push(`Missing quantity for ${product.name}`);
    }
    if (product.active === false) issues.push(`${product.name} is not available (inactive)`);
    items.push({ product: product._id, name: product.name, quantity: hit?.quantity, unit: hit?.unit ?? product.unit });
  }

  // Step 4: a quantity left over means a product that is not in the catalogue, e.g. "1 kalo topi"
  words.forEach((word, i) => {
    const quantity = toQuantity(word);
    if (!quantity || used.has(i)) return;
    const unit = UNIT_WORDS[words[i + 1]];
    const nameWords = [];
    for (let j = unit ? i + 2 : i + 1; nameWords.length < 2 && j < words.length; j += 1) {
      if (SKIP_WORDS.has(words[j]) || toQuantity(words[j])) break;
      nameWords.push(words[j]);
    }
    if (nameWords.length === 0) return;
    const name = nameWords.join(' ');
    items.push({ name, quantity, unit });
    issues.push(`Product not recognised: ${name}`);
  });

  return { items, issues };
}

module.exports = { extractOrder };
