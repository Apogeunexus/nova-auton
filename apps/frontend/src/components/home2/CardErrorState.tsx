'use client';

import { motion } from 'framer-motion';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface CardErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}

export function CardErrorState({
  title = 'Não foi possível carregar',
  description = 'Algo deu errado ao buscar as informações deste card.',
  onRetry,
  className = '',
}: CardErrorStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`h2-card h2-error ${className}`}
      role="alert"
    >
      <AlertCircle size={28} className="h2-error__icon" aria-hidden />
      <div className="h2-error__title">{title}</div>
      <div className="h2-error__description">{description}</div>
      {onRetry && (
        <button type="button" className="h2-btn h2-btn--ghost" onClick={onRetry}>
          <RefreshCw size={14} /> Tentar novamente
        </button>
      )}
    </motion.div>
  );
}
