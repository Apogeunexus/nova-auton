'use client';

import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { H2_EASE } from '@/components/home2/motion';

interface WizardStepContainerProps {
  stepKey: string;
  children: ReactNode;
}

export function WizardStepContainer({ stepKey, children }: WizardStepContainerProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.section
        key={stepKey}
        className="nc2-step"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.3, ease: H2_EASE }}
      >
        {children}
      </motion.section>
    </AnimatePresence>
  );
}
