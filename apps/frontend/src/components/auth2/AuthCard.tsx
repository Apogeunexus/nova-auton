'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { heroScaleIn } from '@/components/home2/motion';

interface Props {
  children: ReactNode;
  error?: boolean;
  tight?: boolean;
  as?: 'section' | 'div';
}

export function AuthCard({ children, error, tight, as = 'section' }: Props) {
  const className = `lg2-card${tight ? ' lg2-card--tight' : ''}${error ? ' is-error' : ''}`;
  const Component = as === 'div' ? motion.div : motion.section;
  return (
    <Component
      className={className}
      variants={heroScaleIn}
      initial="hidden"
      animate="show"
    >
      {children}
    </Component>
  );
}

export default AuthCard;
