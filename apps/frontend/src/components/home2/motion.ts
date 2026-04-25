'use client';

import type { Variants } from 'framer-motion';

export const H2_EASE = [0.4, 0, 0.2, 1] as const;
export const H2_EASE_OUT_SOFT = [0.2, 0.9, 0.3, 1.2] as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.08, ease: H2_EASE },
  }),
};

export const staggerContainer: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.08,
    },
  },
};

export const cardHover = {
  rest: { y: 0, boxShadow: 'var(--h2-shadow-sm)' },
  hover: {
    y: -3,
    boxShadow: 'var(--h2-shadow-lg)',
    transition: { duration: 0.2, ease: H2_EASE },
  },
};

export const heroScaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.55, ease: H2_EASE },
  },
};

export const drawIn: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: (i: number = 0) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      duration: 1,
      delay: 0.2 + i * 0.15,
      ease: 'easeOut',
    },
  }),
};

export const barGrow: Variants = {
  hidden: { scaleY: 0, opacity: 0 },
  show: (i: number = 0) => ({
    scaleY: 1,
    opacity: 1,
    transition: {
      type: 'spring',
      damping: 10,
      stiffness: 130,
      delay: 0.15 + i * 0.08,
    },
  }),
};

export const wordsSlideUp: Variants = {
  hidden: { opacity: 0, y: '100%' },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay: i * 0.06,
      ease: H2_EASE_OUT_SOFT,
    },
  }),
};

export const rowFadeIn: Variants = {
  hidden: { opacity: 0, x: -8 },
  show: (i: number = 0) => ({
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.3,
      delay: i * 0.05,
      ease: H2_EASE,
    },
  }),
};

export function usePrefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
