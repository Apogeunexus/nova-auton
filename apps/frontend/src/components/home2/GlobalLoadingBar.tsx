'use client';

import { AnimatePresence, motion } from 'framer-motion';

interface GlobalLoadingBarProps {
  visible: boolean;
}

export function GlobalLoadingBar({ visible }: GlobalLoadingBarProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="h2-gbar"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="h2-global-loading"
          role="status"
          aria-live="polite"
          aria-label="Atualizando dados"
        >
          <motion.span
            className="h2-global-loading__sweep"
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
