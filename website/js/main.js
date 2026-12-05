/* reveal once */
(() => {
  const t = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window)) { t.forEach(e => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
  t.forEach(e => { const r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) e.classList.add('is-in'); else io.observe(e); });
  addEventListener('load', () => setTimeout(() => t.forEach(e => { const r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) e.classList.add('is-in'); }), 2500));
})();

/* hero approve */
(() => {
  const b = document.getElementById('hero-approve'), s = document.getElementById('hero-status');
  b.addEventListener('click', () => {
    const on = b.textContent === 'Approve';
    b.textContent = on ? 'Approved' : 'Approve';
    b.setAttribute('aria-pressed', on);
    s.innerHTML = on ? 'Stock: Kurta set M <b>14 → 12</b>' : 'Includes Rs 100 delivery';
  });
})();

/* outcome toggles and auto-approve switch */
document.querySelectorAll('#outcome button').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
(() => {
  const sw = document.getElementById('auto-sw'), n = document.getElementById('auto-note');
  sw.addEventListener('click', () => {
    const on = sw.getAttribute('aria-checked') !== 'true';
    sw.setAttribute('aria-checked', on);
    n.textContent = on ? '9 of 18 orders approved themselves today' : 'Every order waits for you';
  });
})();

/* the reader: a small rule-based demo of what CashSync does */
(() => {
  const products = [
    { k: ['kurta set', 'kurta', 'kurtha'], name: 'Kurta set', price: 2450 },
    { k: ['hoodie', 'hudi'], name: 'Hoodie', price: 1850 },
    { k: ['linen shirt', 'shirt', 'sart'], name: 'Linen shirt', price: 1650 },
    { k: ['denim jacket', 'jacket', 'jyaket'], name: 'Denim jacket', price: 3200 },
    { k: ['shawl', 'pashmina'], name: 'Shawl', price: 2900 },
  ];
  const colours = { kalo: 'black', black: 'black', seto: 'white', white: 'white', rato: 'red', red: 'red', maroon: 'maroon', nilo: 'blue', blue: 'blue', hariyo: 'green', green: 'green', khairo: 'brown', grey: 'grey', khaire: 'grey' };
  const numbers = { euta: 1, ek: 1, one: 1, duita: 2, dui: 2, two: 2, tinta: 3, tin: 3, three: 3, charta: 4, char: 4, four: 4, pachta: 5, five: 5 };
  const places = { baneshwor: ['Baneshwor', 'Kathmandu', 100], chabahil: ['Chabahil', 'Kathmandu', 100], kalanki: ['Kalanki', 'Kathmandu', 100], jhamsikhel: ['Jhamsikhel', 'Lalitpur', 100], lalitpur: ['Lalitpur', 'Lalitpur', 100], patan: ['Patan', 'Lalitpur', 100], bhaktapur: ['Bhaktapur', 'Bhaktapur', 100], koteshwor: ['Koteshwor', 'Kathmandu', 100], thamel: ['Thamel', 'Kathmandu', 100], pokhara: ['Pokhara', 'Pokhara', 150], lakeside: ['Lakeside', 'Pokhara', 150], chitwan: ['Chitwan', 'Chitwan', 150], butwal: ['Butwal', 'Butwal', 150], dharan: ['Dharan', 'Dharan', 150] };
  const pays = { cod: 'Cash on delivery', 'cash': 'Cash on delivery', esewa: 'eSewa, before dispatch', khalti: 'Khalti, before dispatch' };
  const sizes = ['xs', 's', 'm', 'l', 'xl', 'xxl'];
  const sizeWords = { small: 'S', medium: 'M', large: 'L' };
  const rs = n => 'Rs ' + n.toLocaleString('en-IN');
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function read(msg) {
    const low = ' ' + msg.toLowerCase().replace(/[.,!?]/g, ' ') + ' ';
    const o = { tags: {} };
    for (const p of products) { const hit = p.k.find(k => low.includes(' ' + k + ' ') || low.includes(' ' + k)); if (hit) { o.product = p; hit.split(' ').forEach(w => o.tags[w] = 'product'); break; } }
    const words = msg.split(/(\s+)/);
    for (const raw of words) {
      const w = raw.toLowerCase().replace(/[.,!?]/g, '');
      if (!w.trim()) continue;
      if (colours[w] && !o.colour) { o.colour = colours[w]; o.tags[w] = 'colour ' + colours[w]; }
      else if (numbers[w] && !o.qty) { o.qty = numbers[w]; o.tags[w] = 'quantity ' + numbers[w]; }
      else if (/^\d$/.test(w) && !o.qty) { o.qty = +w; o.tags[w] = 'quantity'; }
      else if (sizes.includes(w) && raw.trim() === raw.trim().toUpperCase() && !o.size) { o.size = w.toUpperCase(); o.tags[w] = 'size'; }
      else if (sizeWords[w] && !o.size) { o.size = sizeWords[w]; o.tags[w] = 'size'; }
      else if (places[w]) { if (!o.place || places[w][0] !== o.place[1]) o.place = places[w]; o.tags[w] = 'place'; }
      else if (pays[w] && !o.pay) { o.pay = pays[w]; o.tags[w] = 'payment'; }
      else if (/^9[78]\d{8}$/.test(w)) { o.phone = w; o.tags[w] = 'phone'; }
      else if (/^(price|kati|rate|kitna)$/.test(w)) { o.question = true; o.tags[w] = 'a question'; }
    }
    if (/\bta\b|\bwota\b|\bpcs\b|\bpiece/.test(low)) { const m = low.match(/(\d+)\s*(ta|wota|pcs|piece)/); if (m) { o.qty = +m[1]; o.tags[m[1]] = 'quantity ' + m[1]; o.tags[m[2]] = 'quantity'; } }
    // a second place word names the area inside a town (Pokhara Lakeside)
    const pw = Object.keys(o.tags).filter(k => o.tags[k] === 'place');
    if (pw.length > 1) { const a = places[pw[0]], b = places[pw[1]]; o.place = a[0] === a[1] ? [b[0], a[1], b[2]] : a; }
    o.words = words;
    return o;
  }

  function render(msg) {
    const o = read(msg), ans = document.getElementById('answer'), tok = document.getElementById('tokens');
    const missing = [];
    const row = (label, val, ask) => { if (!val) missing.push(label); return `<dt>${label}</dt><dd>${val ? esc(val) : `<span class="check">${ask}</span>`}</dd>`; };
    const qty = o.qty || (o.product ? 1 : 0);
    const productLine = o.product ? o.product.name + (o.colour ? ', ' + o.colour : '') : '';
    const fee = o.place ? o.place[2] : 0;
    const total = o.product ? o.product.price * qty + fee : 0;
    let rows = row('Product', productLine, 'Not found in the message');
    rows += row('Size', o.size, 'Ask for a size');
    rows += row('Quantity', o.product ? qty + ' × ' + rs(o.product.price) : '', 'Ask how many');
    rows += row('Deliver to', o.place ? o.place[0] + (o.place[0] === o.place[1] ? '' : ', ' + o.place[1]) : '', 'Ask for the address');
    rows += row('Payment', o.pay, 'Ask how they will pay');
    rows += row('Phone', o.phone ? o.phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3') : '', 'Ask the customer');
    let pill = missing.length ? `<span class="pill warn">${missing.length} to check</span>` : '<span class="pill ok">All read</span>';
    let title = 'Order, read by CashSync';
    if (o.question && !o.qty) { pill = '<span class="pill">Question</span>'; title = 'A question, not an order yet'; }
    const foot = total ? `<span class="total num">${rs(total)}</span><span class="result-line">${fee ? 'Includes ' + rs(fee) + ' delivery' : 'Delivery not set'}</span>` : `<span class="result-line">${o.question ? 'Suggested reply: price and delivery for ' + esc(productLine || 'this item') : 'No order to total yet'}</span>`;
    ans.innerHTML = `<div class="order"><div class="order-title"><b>${title}</b>${pill}</div><dl class="fields">${rows}</dl></div><div class="order-foot">${foot}</div>`;
    tok.innerHTML = o.words.filter(w => w.trim()).map(raw => {
      const w = raw.toLowerCase().replace(/[.,!?]/g, '');
      const t = o.tags[w];
      return t ? `<span class="tok hit">${esc(raw.replace(/[,]$/, ''))}<small>${t}</small></span>` : `<span class="tok plain">${esc(raw)}</span>`;
    }).join('');
  }
  const input = document.getElementById('msg');
  input.addEventListener('input', () => render(input.value));
  document.querySelectorAll('[data-ex]').forEach(b => b.addEventListener('click', () => { input.value = b.dataset.ex; render(input.value); input.focus(); }));
  render(input.value);
})();

/* the owner's cash flow dashboard: sample data, every total summed from its parts */
(() => {
  const P = {
    oct: {
      label: '1–19 October', short: '1–19 Oct', vs: 'sep', orders: 312,
      sales: 412500,
      costs: [['Stock cost', 206250], ['Facebook ads', 24000], ['Delivery', 18600], ['Returns lost', 9850], ['Packaging', 6300]],
      products: [['Kurta set', 52400], ['Hoodie', 41300], ['Denim jacket', 24600], ['Linen shirt', 18900], ['Shawl', 10300]],
      returns: [['Customer not reachable', 9], ['Wrong size', 8], ['Changed mind', 6]],
      tip: '<b>8 of 23 returns were the wrong size.</b> Send the size chart with every kurta reply.',
      seed: 7,
    },
    sep: {
      label: '1–19 September', short: '1–19 Sep', vs: null, orders: 287,
      sales: 368200,
      costs: [['Stock cost', 184100], ['Facebook ads', 21000], ['Delivery', 17200], ['Returns lost', 16700], ['Packaging', 5600]],
      products: [['Kurta set', 44800], ['Hoodie', 30100], ['Denim jacket', 22900], ['Linen shirt', 16400], ['Shawl', 9400]],
      returns: [['Customer not reachable', 17], ['Wrong size', 12], ['Changed mind', 9]],
      tip: '<b>17 of 38 returns were customers who could not be reached.</b> Call before sending COD parcels.',
      seed: 3,
    },
  };
  // daily figures: shaped by a fixed pattern (Saturdays busiest), scaled so the days sum to the period's totals exactly
  const days = (total, seed, n = 19) => {
    let x = seed; const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280;
    const w = Array.from({ length: n }, (_, i) => (i % 7 === 3 ? 1.7 : 1) * (0.7 + rnd() * 0.6));
    const sum = w.reduce((a, b) => a + b, 0);
    const v = w.map((k) => Math.round((total * k) / sum / 50) * 50);
    v[n - 1] += total - v.reduce((a, b) => a + b, 0);
    return v;
  };
  for (const d of Object.values(P)) {
    d.out = d.costs.reduce((a, c) => a + c[1], 0);
    d.profit = d.sales - d.out;
    d.margin = Math.round((d.profit / d.sales) * 1000) / 10;
    d.inDays = days(d.sales, d.seed);
    d.outDays = days(d.out, d.seed + 11);
    if (d.products.reduce((a, c) => a + c[1], 0) !== d.profit) console.warn('product profit does not add up');
  }

  const nf = new Intl.NumberFormat('en-IN');
  const rs = (n) => 'Rs ' + nf.format(Math.round(n));
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (parent) parent.appendChild(n); return n; };
  const txt = (parent, str, attrs) => { const t = el('text', attrs, parent); t.textContent = str; return t; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 'oct', seen = false;

  /* where the sales money went: one stream per cost, profit last and in the brand hue */
  function drawFlow(d) {
    const svg = document.getElementById('flow-svg');
    const W = Math.max(300, svg.parentElement.clientWidth - 40), narrow = W < 520;
    const top = 28, usable = narrow ? 220 : 250;
    svg.innerHTML = '';
    const items = [...d.costs, ['Profit', d.profit]];
    const k = usable / d.sales, srcX = 0, srcW = 12, dstW = 10;
    const labelW = narrow ? 158 : 170, dstX = W - labelW - dstW - 8;
    const extent = items.reduce((a, [, v]) => a + Math.max(v * k, 30) + 6, 0) - 6;
    const H = Math.ceil(top + extent + 4);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    // source bar, centred on the targets
    const sy0 = top + (extent - usable) / 2;
    el('rect', { x: srcX, y: sy0, width: srcW, height: usable, fill: '#1a1a1a', rx: 2 }, svg);
    txt(svg, 'Sales ' + rs(d.sales), { x: 0, y: 14, 'font-size': 13, 'font-weight': 600, fill: '#1a1a1a' });
    // targets: stacked with room for a one-line label each
    let ty = top, sy = sy0;
    items.forEach(([name, v], i) => {
      const h = Math.max(2, v * k), slot = Math.max(h, 30);
      const tY = ty + (slot - h) / 2;
      const isProfit = name === 'Profit', isLoss = name === 'Returns lost';
      const fill = isProfit ? '#ff6b4a' : isLoss ? '#e9a99d' : '#ddd5d1';
      const coin = isProfit ? '#a63d24' : isLoss ? '#c4242a' : '#8f837e';
      const x0 = srcX + srcW, x1 = dstX, mid = (x0 + x1) / 2;
      const ya = sy + h / 2, yb = tY + h / 2;
      const dPath = `M${x0},${ya} C${mid},${ya} ${mid},${yb} ${x1},${yb}`;
      const stream = el('path', { d: dPath, fill: 'none', stroke: fill, 'stroke-width': h, class: 'stream' }, svg);
      const len = Math.ceil(stream.getTotalLength ? stream.getTotalLength() : 600);
      const delay = i * 120;
      stream.style.setProperty('--len', len); stream.style.setProperty('--delay', delay + 'ms');
      // the cash itself: small marks travelling along the stream, faster where more money moves
      if (h >= 3) {
        const c = el('path', { d: dPath, fill: 'none', stroke: coin, 'stroke-width': Math.min(4, Math.max(2, h * 0.18)), 'stroke-linecap': 'round', 'stroke-dasharray': '1 29', class: 'coins' }, svg);
        c.style.setProperty('--dur', (3.2 - Math.min(1.6, (v / d.sales) * 4)).toFixed(2) + 's');
        c.style.setProperty('--delay', delay + 'ms');
      }
      el('rect', { x: dstX, y: tY, width: dstW, height: h, fill: isProfit ? '#ff6b4a' : isLoss ? '#c4242a' : '#8f837e', rx: 1.5 }, svg);
      const ly = ty + slot / 2 + 4.5;
      txt(svg, name, { x: dstX + dstW + 10, y: ly, 'font-size': 13, fill: isProfit ? '#1a1a1a' : '#463c38', 'font-weight': isProfit ? 600 : 400 });
      txt(svg, rs(v), { x: W, y: ly, 'font-size': 13, 'text-anchor': 'end', fill: '#1a1a1a', 'font-weight': isProfit ? 600 : 500, 'font-variant-numeric': 'tabular-nums' });
      sy += h; ty += slot + 6;
    });
    if (seen || reduce) requestAnimationFrame(() => document.getElementById('d-flow').classList.add('run'));
  }

  /* daily in (up, brand hue) and out (down, grey), one scale, round ticks */
  function drawDaily(d) {
    const svg = document.getElementById('daily-svg'), tip = document.getElementById('daily-tip');
    const W = Math.max(300, svg.parentElement.clientWidth - 40), H = W < 520 ? 230 : 300;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H); svg.innerHTML = '';
    const maxV = Math.max(...d.inDays, ...d.outDays);
    const step = maxV > 30000 ? 20000 : 10000, top = Math.ceil(maxV / step) * step;
    const padL = 52, padB = 22, plotH = H - padB - 8, mid = 8 + plotH / 2;
    const y = (v) => (v / top) * (plotH / 2);
    const fmtK = (v) => (v === 0 ? '0' : nf.format(v / 1000) + 'k');
    [-top, -top / 2, 0, top / 2, top].forEach((t) => {
      const yy = mid - y(t);
      el('line', { x1: padL, x2: W, y1: yy, y2: yy, stroke: t === 0 ? '#bdb3ae' : '#f1eeec', 'stroke-width': 1 }, svg);
      txt(svg, (t < 0 ? '−' : '') + fmtK(Math.abs(t)), { x: padL - 10, y: yy + 4, 'font-size': 12, 'text-anchor': 'end', fill: '#574b46' });
    });
    const n = d.inDays.length, band = (W - padL) / n, bw = Math.max(4, band * 0.58);
    for (let i = 0; i < n; i++) {
      const cx = padL + band * i + band / 2;
      const a = el('rect', { x: cx - bw / 2, y: mid - y(d.inDays[i]), width: bw, height: y(d.inDays[i]), fill: '#ff6b4a', class: 'bar-in' }, svg);
      const b = el('rect', { x: cx - bw / 2, y: mid + 1, width: bw, height: y(d.outDays[i]), fill: '#b8aca7', class: 'bar-out' }, svg);
      a.style.setProperty('--k', i); b.style.setProperty('--k', i);
      if (i % 3 === 0 || i === n - 1) txt(svg, String(i + 1), { x: cx, y: H - 4, 'font-size': 12, 'text-anchor': 'middle', fill: '#574b46' });
      const hit = el('rect', { x: cx - band / 2, y: 0, width: band, height: H - padB, fill: 'transparent' }, svg);
      const show = () => { tip.innerHTML = `${i + 1} ${d.short.slice(-3)} · in ${rs(d.inDays[i])} · out ${rs(d.outDays[i])}`; tip.style.left = (cx / W) * 100 + '%'; tip.style.top = (mid - y(d.inDays[i]) + 48) + 'px'; tip.style.opacity = 1; };
      hit.addEventListener('mouseenter', show); hit.addEventListener('mouseleave', () => (tip.style.opacity = 0));
      hit.addEventListener('touchstart', show, { passive: true });
    }
    const best = d.inDays.indexOf(Math.max(...d.inDays));
    const avg = Math.round(d.sales / n);
    const down = d.inDays.filter((v, i) => v < d.outDays[i]).length;
    document.getElementById('d-dsum').innerHTML = `<div><span>Best day</span><b>${best + 1} ${d.short.slice(-3)} · ${rs(d.inDays[best])}</b></div><div><span>Money in per day</span><b>${rs(avg)}</b></div><div><span>Days with more out than in</span><b>${down}</b></div>`;
    if (seen || reduce) requestAnimationFrame(() => document.getElementById('d-daily').classList.add('run'));
  }

  function countTo(node, to, fmt) {
    if (reduce || !seen) { node.textContent = fmt(to); return; }
    const from = node._v ?? to * 0.6, t0 = performance.now(), dur = 900;
    const tick = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); node.textContent = fmt(from + (to - from) * e); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick); node._v = to;
  }

  function render(key) {
    const d = P[key], o = d.vs ? P[d.vs] : null;
    document.getElementById('d-sum').innerHTML = `You kept <b>${rs(d.profit)}</b> of ${rs(d.sales)} in sales, ${d.label}.`;
    document.getElementById('d-orders').textContent = d.orders + ' orders';
    const k = (name) => document.querySelector(`[data-k="${name}"]`), dl = (name) => document.querySelector(`[data-d="${name}"]`);
    countTo(k('profit'), d.profit, rs); countTo(k('sales'), d.sales, rs); countTo(k('out'), d.out, rs);
    countTo(k('margin'), d.margin, (v) => 'Rs ' + v.toFixed(1));
    if (o) {
      const pct = (a, b) => ((a - b) / b * 100).toFixed(1) + '%';
      dl('profit').innerHTML = `<span class="good">+${rs(d.profit - o.profit)}</span> vs ${o.short}`;
      dl('sales').innerHTML = `<span class="good">+${pct(d.sales, o.sales)}</span> vs ${o.short}`;
      dl('out').innerHTML = `+${pct(d.out, o.out)} vs ${o.short}`;
      dl('margin').innerHTML = `<span class="good">+${(d.margin - o.margin).toFixed(1)}</span> vs ${o.short}`;
    } else ['profit', 'sales', 'out', 'margin'].forEach((n) => (dl(n).textContent = 'No earlier month to compare'));
    const max = Math.max(...d.products.map((p) => p[1]));
    document.getElementById('d-products').innerHTML = d.products.map(([n, v]) => `<li><span>${n}</span><span class="v">${rs(v)}</span><span class="b"><i style="width:${(v / max) * 100}%"></i></span></li>`).join('') + `<li class="sum"><span>All products</span><span class="v">${rs(d.profit)}</span></li>`;
    const ret = d.returns.reduce((a, r) => a + r[1], 0);
    document.getElementById('d-retcost').textContent = rs(d.costs.find((c) => c[0] === 'Returns lost')[1]) + ' · ' + ret + ' parcels';
    document.getElementById('d-returns').innerHTML = d.returns.map(([n, v]) => `<div class="loss-row"><span>${n}</span><span class="v">${v}</span></div>`).join('');
    document.getElementById('d-tip').innerHTML = d.tip;
    document.getElementById('d-flow').classList.remove('run'); document.getElementById('d-daily').classList.remove('run');
    drawFlow(d); drawDaily(d);
  }

  document.querySelectorAll('[data-period]').forEach((b) => b.addEventListener('click', () => {
    cur = b.dataset.period;
    document.querySelectorAll('[data-period]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    render(cur);
  }));
  render(cur);
  // start the streams and bars when the dashboard comes into view
  const dash = document.getElementById('dash');
  const go = () => { if (seen) return; seen = true; render(cur); };
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { go(); io.disconnect(); } }, { threshold: 0.2 }); io.observe(dash); } else go();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { drawFlow(P[cur]); drawDaily(P[cur]); }, 150); });
})();

/* FAQ: index with one answer */
(() => {
  const qa = [
    ['Does it understand Romanised Nepali?', 'Yes. It reads chats the way customers type them, Nepali and English mixed: “duita”, “kalo”, “pathaidinu”, “COD hai”. A word it cannot place is left for you to fill in, never guessed.'],
    ['What if it reads an order wrong?', 'Nothing changes until the order is approved. Any field CashSync is unsure of is marked, and you can correct every field before you approve.'],
    ['When does an order approve itself?', 'Only when you switch auto-approval on, only for customers who have ordered before, and only when every field was read with full confidence. Everything else waits for you.'],
    ['Which chats can it read?', 'Any chat you paste in, and exported chat files you upload. Direct links to Messenger and Telegram are being built, so new messages can arrive by themselves.'],
    ['Is it only for clothing?', 'It is built and tested for clothing first: sizes, colours, sets. Other kinds of products start from a template that you adjust.'],
    ['Can my staff use it?', 'Yes. The owner sees everything. Staff accounts can be limited to reading orders and marking deliveries.'],
    ['Does it reply to my customers?', 'No. CashSync reads chats and keeps your records. What you say to your customers stays with you.'],
  ];
  const list = document.querySelector('.faq-list'), pq = document.getElementById('pane-q'), pa = document.getElementById('pane-a');
  const btns = qa.map(([q, a], i) => {
    const b = document.createElement('button');
    b.className = 'q'; b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = q; b.dataset.reveal = ''; b.style.setProperty('--i', i + 1);
    const inl = document.createElement('p'); inl.className = 'a-inline'; inl.textContent = a; inl.hidden = i !== 0;
    list.append(b, inl);
    return [b, inl];
  });
  function pick(i) {
    btns.forEach(([b, inl], k) => { b.setAttribute('aria-selected', k === i); inl.hidden = k !== i; });
    pa.classList.add('fading');
    setTimeout(() => { pq.textContent = qa[i][0]; pa.textContent = qa[i][1]; pa.classList.remove('fading'); }, 150);
  }
  btns.forEach(([b], i) => { b.addEventListener('click', () => pick(i)); b.addEventListener('focus', () => pick(i)); if (matchMedia('(hover: hover)').matches) b.addEventListener('mouseenter', () => pick(i)); });
  pq.textContent = qa[0][0]; pa.textContent = qa[0][1];
  btns.forEach(([b], k) => b.setAttribute('aria-selected', k === 0));
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } })); btns.forEach(([b]) => io.observe(b)); } else btns.forEach(([b]) => b.classList.add('is-in'));
})();

/* join: open an email with the address filled in */
document.getElementById('join-form').addEventListener('submit', e => {
  e.preventDefault();
  const v = document.getElementById('email').value;
  document.getElementById('join-after').textContent = 'Sign-up is not connected yet. Write to hello@cashsync.app from ' + v + ' with your shop’s name and we will add you.';
});
