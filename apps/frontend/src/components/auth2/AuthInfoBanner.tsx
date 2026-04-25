'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Info, AlertTriangle, CheckCircle2 } from 'lucide-react';

export type AuthBannerVariant = 'info' | 'warning' | 'success';

interface Props {
  variant?: AuthBannerVariant;
  children: ReactNode;
}

const ICONS: Record<AuthBannerVariant, typeof Info> = {
  info: Info,
  warning: AlertTriangle,
  success: CheckCircle2,
};

export function AuthInfoBanner({ variant = 'info', children }: Props) {
  const Icon = ICONS[variant];
  return (
    <motion.div
      role="status"
      aria-live="polite"
      className={`lg2-banner lg2-banner--${variant}`}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <span className="lg2-banner__icon"><Icon size={16} /></span>
      <span>{children}</span>
    </motion.div>
  );
}

export default AuthInfoBanner;
