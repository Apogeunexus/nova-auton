'use client';

import { motion } from 'framer-motion';
import { ExternalLink, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { fadeUp } from '@/components/home2/motion';
import { StatusBadge } from '../ui/StatusBadge';
import type { IntegrationStatus } from '@/hooks/useIntegrationStatus';

export type IntegrationBrand = 'whatsapp' | 'gcal' | 'community';

interface IntegrationCardProps {
  brand: IntegrationBrand;
  icon: ReactNode;
  title: string;
  description: string;
  identifier?: string;
  status: IntegrationStatus;
  loading?: boolean;
  onConnect?: () => void;
  onDisconnect?: () => void;
  externalManageUrl?: string;
  externalManageLabel?: string;
  custom?: number;
}

export function IntegrationCard({
  brand,
  icon,
  title,
  description,
  identifier,
  status,
  loading,
  onConnect,
  onDisconnect,
  externalManageUrl,
  externalManageLabel,
  custom = 0,
}: IntegrationCardProps) {
  return (
    <motion.div
      className={`cfg2-integration-card cfg2-integration-card--${brand}`}
      variants={fadeUp}
      custom={custom}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22 }}
    >
      <div className="cfg2-integration-card__head">
        <div className="cfg2-integration-card__brand">
          <span className="cfg2-integration-card__icon" aria-hidden>
            {icon}
          </span>
          <div className="cfg2-integration-card__title-group">
            <span className="cfg2-integration-card__title">{title}</span>
            <StatusBadge status={status} />
          </div>
        </div>
      </div>

      <p className="cfg2-integration-card__desc">{description}</p>

      {identifier && status === 'connected' && (
        <div className="cfg2-integration-card__meta">
          Conectado como <strong style={{ color: 'var(--h2-text)' }}>{identifier}</strong>
        </div>
      )}

      <div className="cfg2-integration-card__foot">
        {externalManageUrl && status === 'connected' && (
          <a href={externalManageUrl} className="cfg2-btn cfg2-btn--ghost cfg2-btn--sm">
            <ExternalLink size={12} />
            {externalManageLabel || 'Gerenciar'}
          </a>
        )}
        {status === 'connected' ? (
          <button
            type="button"
            className="cfg2-btn cfg2-btn--danger cfg2-btn--sm"
            onClick={onDisconnect}
            disabled={loading}
          >
            {loading ? <Loader2 size={12} style={{ animation: 'h2-rotate 1s linear infinite' }} /> : null}
            Desconectar
          </button>
        ) : (
          <button
            type="button"
            className="cfg2-btn cfg2-btn--primary cfg2-btn--sm"
            onClick={onConnect}
            disabled={loading}
            style={{ marginLeft: 'auto' }}
          >
            {loading ? <Loader2 size={12} style={{ animation: 'h2-rotate 1s linear infinite' }} /> : null}
            Conectar
          </button>
        )}
      </div>
    </motion.div>
  );
}
