import { useState, useRef, useCallback, useEffect } from 'react';

const GLYPHS = '01/X#-_<>+=';

export function useTextScramble(targetText, durationMs = 160) {
  const [display, setDisplay] = useState(targetText);
  const rafRef = useRef(null);

  const trigger = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const start = performance.now();
    const text = String(targetText);
    const len = text.length;

    const frame = (now) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const lockedCount = Math.floor(progress * len);
      let out = '';
      for (let i = 0; i < len; i += 1) {
        if (text[i] === ' ' || i < lockedCount) {
          out += text[i];
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      setDisplay(out);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        setDisplay(text);
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(frame);
  }, [targetText, durationMs]);

  useEffect(() => {
    setDisplay(targetText);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [targetText]);

  return { display, trigger };
}
