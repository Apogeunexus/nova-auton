'use client';

import { animate, useMotionValue, useTransform, motion } from 'framer-motion';
import { useEffect } from 'react';
import { usePrefersReducedMotion } from './motion';

interface CountUpProps {
  value: number;
  duration?: number;
  format?: (n: number) => string;
  className?: string;
}

export function CountUp({ value, duration = 0.8, format, className }: CountUpProps) {
  const reduced = usePrefersReducedMotion();
  const mv = useMotionValue(reduced ? value : 0);
  const display = useTransform(mv, (latest) => {
    const rounded = Math.round(latest);
    return format ? format(rounded) : rounded.toLocaleString('pt-BR');
  });

  useEffect(() => {
    if (reduced) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, { duration, ease: [0.2, 0.8, 0.2, 1] });
    return () => controls.stop();
  }, [value, duration, mv, reduced]);

  return <motion.span className={className}>{display}</motion.span>;
}
