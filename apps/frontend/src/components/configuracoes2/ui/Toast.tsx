'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';

export type ToastKind = 'success' | 'error' | 'info';

export interface ToastMessage {
  kind: ToastKind;
  text: string;
}

interface ToastProps {
  message: ToastMessage | null;
  onDismiss: () => void;
  autoDismissMs?: number;
}

export function Toast({ message, onDismiss, autoDismissMs = 3800 }: ToastProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDismiss, autoDismissMs);
    return () => clearTimeout(t);
  }, [message, autoDismissMs, onDismiss]);

  if (!mounted || typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {message && (
        <motion.div
          className={`cfg2-toast cfg2-toast--${message.kind}`}
          role={message.kind === 'error' ? 'alert' : 'status'}
          aria-live={message.kind === 'error' ? 'assertive' : 'polite'}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        >
          <span className="cfg2-toast__icon" aria-hidden>
            {message.kind === 'success' ? <CheckCircle2 size={18} /> : message.kind === 'error' ? <AlertTriangle size={18} /> : <Info size={18} />}
          </span>
          <span>{message.text}</span>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
