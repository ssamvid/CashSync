import { useEffect, useRef, useState } from 'react';
import { calm } from '../motion.js';

// A number that counts to its new value when it changes
export default function Count({ value, format = (n) => n }) {
  const [shown, setShown] = useState(calm ? value : 0);
  const now = useRef(shown);

  useEffect(() => {
    const from = now.current;
    const start = performance.now();
    let frame;
    const tick = (t) => {
      const k = calm ? 1 : Math.min(1, Math.max(0, (t - start) / 600));
      now.current = Math.round(from + (value - from) * (1 - (1 - k) ** 3));
      setShown(now.current);
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return format(shown);
}
