'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

interface Props {
  message?: string | null;
}

export function AuthErrorBanner({ message }: Props) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="alert"
          aria-live="assertive"
          className="lg2-banner lg2-banner--danger"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          <span className="lg2-banner__icon"><AlertCircle size={16} /></span>
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default AuthErrorBanner;
