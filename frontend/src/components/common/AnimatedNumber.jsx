import React, { useEffect, useRef, useState } from 'react';

const AnimatedNumber = ({
  value = 0,
  duration = 650,
  formatter = (v) => Math.round(v).toLocaleString('en-IN')
}) => {
  const numericTarget = Number(value);
  const safeTarget = Number.isFinite(numericTarget) ? numericTarget : 0;

  const [displayVal, setDisplayVal] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return safeTarget;
    }
    return 0;
  });

  const currentRef = useRef(displayVal);
  const rafRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || duration <= 0) {
      currentRef.current = safeTarget;
      setDisplayVal(safeTarget);
      return undefined;
    }

    const startVal = currentRef.current;
    if (startVal === safeTarget) {
      setDisplayVal(safeTarget);
      return undefined;
    }

    let startTime = null;

    const step = (timestamp) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Smooth cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = progress >= 1 ? safeTarget : startVal + (safeTarget - startVal) * eased;

      currentRef.current = next;
      setDisplayVal(next);

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [safeTarget, duration]);

  return <span style={{ fontVariantNumeric: 'tabular-nums' }}>{formatter(displayVal)}</span>;
};

export default AnimatedNumber;
