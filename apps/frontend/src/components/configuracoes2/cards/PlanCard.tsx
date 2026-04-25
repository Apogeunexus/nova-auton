'use client';

import { motion } from 'framer-motion';
import { Check, Sparkles, ArrowUpRight } from 'lucide-react';
import { heroScaleIn } from '@/components/home2/motion';

type PlanTier = 'FREE' | 'PRO' | 'ENTERPRISE';

interface PlanCardProps {
  tier: PlanTier;
  renewalDate?: string;
  priceLabel?: string;
  features?: string[];
  onManage?: () => void;
}

const TIER_META: Record<PlanTier, { name: string; defaultFeatures: string[] }> = {
  FREE: {
    name: 'Plano Gratuito',
    defaultFeatures: ['5 consultas/mês', 'Transcrição básica', 'Suporte por email'],
  },
  PRO: {
    name: 'Plano Profissional',
    defaultFeatures: ['Consultas ilimitadas', 'Transcrição IA avançada', 'Integração Google Calendar', 'WhatsApp incluso'],
  },
  ENTERPRISE: {
    name: 'Plano Empresarial',
    defaultFeatures: ['Tudo do PRO', 'Gestão multi-médicos', 'API dedicada', 'Suporte prioritário 24/7'],
  },
};

export function PlanCard({ tier, renewalDate, priceLabel, features, onManage }: PlanCardProps) {
  const meta = TIER_META[tier];
  const featuresToShow = features || meta.defaultFeatures;

  return (
    <motion.div
      className="cfg2-plan-card"
      variants={heroScaleIn}
      initial="hidden"
      animate="show"
    >
      <div className="cfg2-plan-card__left">
        <span className="cfg2-plan-card__chip">
          <Sparkles size={12} />
          {tier}
        </span>
        <h2 className="cfg2-plan-card__title">{meta.name}</h2>
        {(renewalDate || priceLabel) && (
          <p className="cfg2-plan-card__meta">
            {priceLabel || '—'}
            {priceLabel && renewalDate && ' · '}
            {renewalDate && `Renova em ${renewalDate}`}
          </p>
        )}
      </div>
      <ul className="cfg2-plan-card__features">
        {featuresToShow.map((f, i) => (
          <li key={i}>
            <span className="cfg2-plan-card__features-icon" aria-hidden>
              <Check size={11} strokeWidth={3} />
            </span>
            {f}
          </li>
        ))}
      </ul>
      <button type="button" className="cfg2-plan-card__cta" onClick={onManage}>
        {tier === 'FREE' ? 'Fazer upgrade' : 'Gerenciar assinatura'}
        <ArrowUpRight size={14} />
      </button>
    </motion.div>
  );
}
