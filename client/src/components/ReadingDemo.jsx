import { useEffect, useRef, useState } from 'react';
import { calm, wait } from '../motion.js';

// [words in the message, the field they fill, the value]; plain text fills nothing
const PARTS = ['bro yo ', ['kalo hoodie', 'Product', 'Hoodie, black'], ' ', ['L size', 'Size', 'L'], ' ', ['euta', 'Quantity', '1'], ', ',
  ['Chabahil', 'Deliver to', 'Chabahil'], ' ma deliver garnu. ', ['esewa', 'Payment', 'eSewa'], ' ma pay garchu'];
const WORDS = PARTS.filter(Array.isArray);

// The example beside the sign-in form: words lift out of a message and fill in the order
export default function ReadingDemo() {
  const box = useRef(null);
  const [read, setRead] = useState(0); // words marked in the message
  const [filled, setFilled] = useState(0); // fields filled in the order

  useEffect(() => {
    let alive = true;
    (async () => {
      await wait(900);
      for (let i = 0; i < WORDS.length && alive; i += 1) {
        setRead(i + 1);
        fly(i).then(() => alive && setFilled((n) => Math.max(n, i + 1)));
        await wait(210);
      }
    })();
    return () => { alive = false; };
  }, []);

  async function fly(i) {
    const a = box.current?.querySelectorAll('.word')[i].getBoundingClientRect();
    const b = box.current?.querySelectorAll('dd')[i].getBoundingClientRect();
    if (calm || !a?.width) return;
    const chip = Object.assign(document.createElement('span'), { className: 'chip-fly', textContent: WORDS[i][0] });
    chip.style.left = `${a.left}px`;
    chip.style.top = `${a.top}px`;
    document.body.append(chip);
    const x = b.left - a.left;
    const y = b.top - a.top;
    await chip.animate([
      { transform: 'none' },
      { transform: `translate(${x * 0.3}px, ${y * 0.35 - 22}px) scale(1.14)`, offset: 0.4 },
      { transform: `translate(${x}px, ${y}px)` },
    ], { duration: 520, easing: 'cubic-bezier(.5,0,.2,1)' }).finished;
    chip.remove();
  }

  return (
    <div className="signin-demo" ref={box}>
      <blockquote className="bubble">
        {PARTS.map((p, i) => (Array.isArray(p)
          ? <span key={i} className={`word ${WORDS.indexOf(p) < read ? 'read' : ''}`}>{p[0]}</span>
          : p))}
      </blockquote>
      <div className="signin-read">
        <b>Order #1052</b>
        <dl>
          {WORDS.map(([, field, value], i) => (
            <div key={field}><dt>{field}</dt><dd className={i < filled ? 'landed' : ''}>{i < filled ? value : ''}</dd></div>
          ))}
        </dl>
      </div>
    </div>
  );
}
