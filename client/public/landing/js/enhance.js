/* Landing page motion. Nothing moves for visitors who ask for reduced motion. */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
const rupees = (n) => 'Rs ' + Math.round(n).toLocaleString('en-IN');

function onceSeen(el, fn, threshold = 0.4) {
  new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); fn(); } }, { threshold }).observe(el);
}

function countUp(el, from, to, format = rupees, ms = 900) {
  const t0 = performance.now(), id = (el._count = (el._count || 0) + 1);
  const tick = (t) => {
    if (el._count !== id) return;
    const k = calm ? 1 : Math.min(1, Math.max(0, (t - t0) / ms));
    el.textContent = format(from + (to - from) * (1 - (1 - k) ** 3));
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- hero: each message appears, then the words that matter are marked ---------- */
(() => {
  const messages = [
    { who: 'Sita Gurung', item: 'Kurta set, maroon', line: 'Size M, 2 pieces, Baneshwor, cash on delivery', total: 5000,
      words: ['dai', 'yo', ['maroon kurta set', 'product'], 'ko', ['M size', 'size'], ['2 ta', 'quantity'], 'chahiyo,', ['Baneshwor', 'place'], 'ma', 'pathaidinu', 'na.', ['COD', 'payment'], 'hai'] },
    { who: 'Bibek KC', item: 'Hoodie, black', line: 'Size L, 1 piece, Chabahil, eSewa', total: 1950,
      words: ['bro', 'yo', ['kalo hoodie', 'product'], ['L size', 'size'], ['euta,', 'quantity 1'], ['Chabahil', 'place'], 'ma', 'deliver', 'garnu.', ['esewa', 'payment'], 'ma', 'pay', 'garchu'] },
    { who: 'Anisha Rai', item: 'Linen shirt, white', line: 'Size M, 2 pieces, Patan, Khalti', total: 3400,
      words: [['seto linen shirt', 'product'], ['duita', 'quantity 2'], ['M size,', 'size'], ['Patan', 'place'], 'ma', 'chahiyo.', ['khalti', 'payment'], 'garchu', 'hai'] },
  ];
  const say = document.getElementById('say'), slip = document.getElementById('slip'), total = slip.querySelector('strong');
  let at = 0, run = 0;
  async function show() {
    const m = messages[at], mine = ++run;
    document.getElementById('say-who').textContent = `${m.who}, on Messenger`;
    slip.classList.add('blank');
    say.replaceChildren(...m.words.flatMap((w) => {
      const s = document.createElement('span'), hit = Array.isArray(w);
      s.textContent = hit ? w[0] : w;
      if (hit) { s.className = 'hit'; s.append(Object.assign(document.createElement('small'), { textContent: w[1] })); }
      return [s, ' '];
    }));
    await wait(900);
    for (const s of say.querySelectorAll('.hit')) { if (mine !== run) return; s.classList.add('found'); await wait(330); }
    if (mine !== run) return;
    slip.querySelector('b').textContent = m.item; slip.querySelector('span').textContent = m.line;
    slip.classList.remove('blank');
    countUp(total, 0, m.total, rupees, 700);
  }
  document.getElementById('say-next').addEventListener('click', () => { at = (at + 1) % messages.length; show(); });
  show();
})();

/* ---------- how it works: the line, and each step acting itself out ---------- */
const thread = (() => {
  const col = document.querySelector('.how-col'), steps = [...col.querySelectorAll('.exchange')];
  const line = document.createElement('div');
  line.className = 'thread'; line.setAttribute('aria-hidden', 'true'); line.innerHTML = '<i></i>' + '<b></b>'.repeat(steps.length);
  col.append(line);
  const dots = [...line.querySelectorAll('b')];
  const place = () => {
    const top = steps[0].offsetTop + 8, last = steps.at(-1);
    line.style.top = `${top}px`; line.style.height = `${last.offsetTop + last.offsetHeight - top}px`;
    dots.forEach((d, i) => { d.style.top = `${steps[i].offsetTop + 8 - top}px`; });
  };
  place(); addEventListener('resize', place);
  return () => {
    const r = line.getBoundingClientRect(), reach = innerHeight * 0.6 - r.top;
    line.style.setProperty('--k', Math.min(1, Math.max(0, reach / r.height)));
    dots.forEach((d) => d.classList.toggle('on', reach >= d.offsetTop));
  };
})();
if (!calm) {
  const [one, two, three] = document.querySelectorAll('.exchange');

  const paste = one.querySelector('.paste'), message = paste.value, rows = [...one.querySelectorAll('.fields > *')], read = one.querySelector('.pill');
  paste.style.height = `${paste.offsetHeight}px`; paste.value = ''; rows.forEach((r) => r.classList.add('hide')); read.textContent = 'Reading'; read.classList.remove('ok');
  onceSeen(one.querySelector('.call'), async () => {
    await wait(350);
    for (let i = 1; i <= message.length; i++) { paste.value = message.slice(0, i); await wait(17); }
    for (let i = 0; i < rows.length; i += 2) { rows[i].classList.remove('hide'); rows[i + 1].classList.remove('hide'); await wait(150); }
    read.textContent = 'All read'; read.classList.add('ok');
  });

  const ok = two.querySelector('.ui-btn.primary'), cells = two.querySelectorAll('tr.hl td');
  ok.textContent = 'Approve'; ok.setAttribute('aria-pressed', 'false'); cells[2].textContent = '0'; cells[3].innerHTML = '<b>14</b>';
  onceSeen(two.querySelector('.response'), async () => {
    await wait(700);
    ok.classList.add('press'); ok.textContent = 'Approved'; ok.setAttribute('aria-pressed', 'true');
    for (const n of [1, 2]) { await wait(420); cells[2].textContent = n; cells[3].innerHTML = `<b>${14 - n}</b>`; }
    cells.forEach((c) => c.classList.add('flash'));
  });

  const [delivered, , paid] = three.querySelectorAll('#outcome button'), row = three.querySelector('tr.hl'), pill = row.querySelector('.pill'), sum = three.querySelector('tfoot .r');
  [delivered, paid].forEach((b) => b.setAttribute('aria-pressed', 'false')); pill.textContent = 'Dispatched'; pill.classList.remove('ok'); sum.textContent = '6,450';
  onceSeen(three.querySelector('.response'), async () => {
    for (const b of [delivered, paid]) { await wait(600); b.classList.add('press'); b.setAttribute('aria-pressed', 'true'); }
    pill.textContent = 'Paid'; pill.classList.add('ok'); row.querySelectorAll('td').forEach((c) => c.classList.add('flash'));
    countUp(sum, 6450, 11450, (n) => Math.round(n).toLocaleString('en-IN'));
  });
}

/* ---------- type a message: words pop as they are understood, and it types itself once ---------- */
(() => {
  const box = document.getElementById('tokens'), input = document.getElementById('msg'), answer = document.getElementById('answer');
  let known = new Set();
  new MutationObserver(() => {
    const now = new Set();
    box.querySelectorAll('.tok.hit').forEach((t) => { now.add(t.textContent); if (!known.has(t.textContent)) t.classList.add('pop'); });
    known = now;
  }).observe(box, { childList: true });
  if (calm) return;
  const full = input.value;
  let typing = true;
  const show = (v) => { input.value = v; input.dispatchEvent(new Event('input')); };
  const stop = () => { if (typing) { typing = false; answer.setAttribute('aria-live', 'polite'); } };
  input.addEventListener('focus', () => { if (typing) { stop(); show(full); } });
  document.querySelector('.examples').addEventListener('click', stop, true);
  answer.style.minHeight = `${answer.offsetHeight}px`;
  answer.setAttribute('aria-live', 'off');
  show('');
  onceSeen(input, async () => {
    for (let i = 1; i <= full.length; i++) { await wait(58); if (!typing) return; show(full.slice(0, i)); }
    stop();
  }, 0.9);
})();

/* ---------- feature cards fill in when they arrive ---------- */
if (!calm) document.querySelectorAll('.cell').forEach((c) => {
  c.classList.add('cold');
  c.querySelectorAll('.bar i, tr').forEach((x, i) => x.style.setProperty('--n', i));
  onceSeen(c, () => c.classList.remove('cold'));
});

/* ---------- everything tied to the scroll position ---------- */
(() => {
  const bar = document.querySelector('.follow'), hero = document.querySelector('.hero'), dash = document.querySelector('.dash'), cta = document.querySelector('.cta');
  const near = (el, from, to) => Math.min(1, Math.max(0, (innerHeight * from - el.getBoundingClientRect().top) / (innerHeight * (from - to))));
  let due = false;
  const draw = () => {
    due = false;
    bar.classList.toggle('on', scrollY > hero.offsetHeight - 120);
    bar.style.setProperty('--read', scrollY / (document.documentElement.scrollHeight - innerHeight));
    thread();
    if (calm) return;
    dash.style.setProperty('--grow', 0.9 + 0.1 * near(dash, 1, 0.35));
    cta.style.setProperty('--cut', `${(1 - near(cta, 1, 0.25)) * Math.min(90, innerWidth * 0.07)}px`);
  };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw();
})();
