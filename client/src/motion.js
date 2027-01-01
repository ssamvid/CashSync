// Small motion helpers. Everything jumps to its end state for people who ask for reduced motion.
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));

// After signing in: the dark panel closes, the logo draws itself, the screen changes, the panel lifts
export async function curtain(change) {
  if (calm) return change();
  const el = document.createElement('div');
  el.className = 'curtain';
  el.innerHTML = '<svg viewBox="4 6 20 16" aria-hidden="true"><path pathLength="1" d="M7 10.5h9.5a3.5 3.5 0 0 1 0 7H11" fill="none" stroke="#ff6b4a" stroke-width="3" stroke-linecap="round"/><circle cx="8.5" cy="17.5" r="1.9" fill="#ff6b4a"/></svg>';
  document.body.append(el);
  const play = (node, to, duration) => node.animate(to, { duration, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' }).finished;
  try {
    await play(el, { clipPath: 'inset(0 0 0 0)' }, 520);
    await play(el.querySelector('path'), { strokeDashoffset: 0 }, 520);
    await play(el.querySelector('circle'), { transform: 'scale(1)' }, 180);
    change();
    await wait(200);
    await play(el, { transform: 'translateY(-100%)' }, 620);
  } finally {
    el.remove();
  }
}
