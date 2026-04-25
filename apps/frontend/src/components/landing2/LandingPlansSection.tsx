'use client';

import { useState } from 'react';
import { motion, LayoutGroup } from 'framer-motion';
import { CheckCircle2, Gift, ArrowRight } from 'lucide-react';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import LandingSection from './LandingSection';

type Period = 'monthly' | 'annual';

interface Plan {
  name: string;
  monthly: string;
  annual: string;
  bonusAnnual?: string;
  badge?: string;
  ctaLabel: string;
  ctaHref: string;
  featured?: boolean;
  groups: { header?: string; items: string[] }[];
}

const PLANS: Plan[] = [
  {
    name: 'Starter',
    monthly: 'R$ 997',
    annual: 'R$ 797',
    ctaLabel: 'Escolher Starter',
    ctaHref: '#planos',
    groups: [
      {
        items: [
          'Dashboard de casos',
          'Agenda',
          'Teleconsulta',
          'Prontuário eletrônico automático',
          'Leitura de exames',
          'AI ADS (motor do método)',
          'Protocolo personalizado',
          'Módulo Solução (Livro da Vida, Alimentação, Suplementação, Atividade Física)',
          'App do paciente (Soluções, Check-in diário, Relatório antes/depois)',
          'Comunidade fechada',
          'Onboarding concierge',
        ],
      },
    ],
  },
  {
    name: 'Pro',
    monthly: 'R$ 1.497',
    annual: 'R$ 1.197',
    bonusAnnual: 'Bônus anual exclusivo',
    badge: 'Mais escolhido',
    ctaLabel: 'Escolher Pro',
    ctaHref: '#planos',
    featured: true,
    groups: [
      {
        header: 'Tudo do Starter, mais:',
        items: [
          'Chat IA contextual',
          'Rede de apoio multidisciplinar',
          'Encaminhamentos entre colegas',
        ],
      },
    ],
  },
  {
    name: 'Enterprise',
    monthly: 'R$ 4.997',
    annual: 'R$ 3.997',
    ctaLabel: 'Falar com o time',
    ctaHref: '#planos',
    groups: [
      {
        header: 'Tudo do Pro, mais:',
        items: [
          'Múltiplos usuários',
          'Diagnóstico de implantação',
          'Onboarding dedicado',
          'SLA de suporte',
        ],
      },
    ],
  },
];

export default function LandingPlansSection() {
  const [period, setPeriod] = useState<Period>('annual');

  return (
    <LandingSection
      id="planos"
      eyebrow="Planos"
      title="Selecione o seu plano Auton."
      subtitle="Escolha o plano que acompanha o momento da sua prática clínica."
      centered
    >
      <span
        id="checkout"
        aria-hidden
        style={{ display: 'block', position: 'relative', top: '-80px' }}
      />

      {/* Toggle */}
      <LayoutGroup id="land2-plans-toggle">
        <div
          className="land2-plans__toggle-wrap"
          style={{ display: 'flex', justifyContent: 'center', marginBottom: '3rem' }}
        >
          <div
            className="land2-plans__toggle"
            role="radiogroup"
            aria-label="Período de cobrança"
          >
          <button
            type="button"
            role="radio"
            aria-checked={period === 'monthly'}
            className={`land2-plans__toggle-btn${period === 'monthly' ? ' is-active' : ''}`}
            onClick={() => setPeriod('monthly')}
          >
            {period === 'monthly' && (
              <motion.span
                layoutId="land2-plans-toggle-pill"
                className="land2-plans__toggle-indicator"
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                style={{ left: 0, right: 0 }}
              />
            )}
            <span style={{ position: 'relative', zIndex: 1 }}>Mensal</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={period === 'annual'}
            className={`land2-plans__toggle-btn${period === 'annual' ? ' is-active' : ''}`}
            onClick={() => setPeriod('annual')}
          >
            {period === 'annual' && (
              <motion.span
                layoutId="land2-plans-toggle-pill"
                className="land2-plans__toggle-indicator"
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                style={{ left: 0, right: 0 }}
              />
            )}
            <span style={{ position: 'relative', zIndex: 1 }}>
              Anual
              <span className="land2-plans__toggle-badge">Economize 20%</span>
            </span>
          </button>
          </div>
        </div>
      </LayoutGroup>

      {/* Cards */}
      <motion.div
        className="land2-plans__grid"
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
      >
        {PLANS.map((p, i) => {
          const price = period === 'annual' ? p.annual : p.monthly;
          return (
            <motion.article
              key={p.name}
              variants={fadeUp}
              custom={i}
              className={`land2-plan${p.featured ? ' land2-plan--featured' : ''}`}
            >
              {p.badge && <span className="land2-plan__badge">{p.badge}</span>}

              <h3 className="land2-plan__name">{p.name}</h3>

              <div className="land2-plan__price">
                <motion.span
                  key={price}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="land2-plan__price-value"
                >
                  {price}
                </motion.span>
                <span className="land2-plan__price-period">/mês</span>
              </div>

              {period === 'annual' && p.bonusAnnual && (
                <span className="land2-plan__bonus">
                  <Gift size={14} aria-hidden /> {p.bonusAnnual}
                </span>
              )}

              <div className="land2-plan__divider" />

              <ul className="land2-plan__features">
                {p.groups.flatMap((g, gi) => [
                  g.header && (
                    <li
                      key={`h-${gi}`}
                      className="land2-plan__feature land2-plan__feature--header"
                    >
                      {g.header}
                    </li>
                  ),
                  ...g.items.map((f) => (
                    <li key={`${gi}-${f}`} className="land2-plan__feature">
                      <CheckCircle2
                        size={15}
                        className="land2-plan__feature-icon"
                        aria-hidden
                      />
                      <span>{f}</span>
                    </li>
                  )),
                ])}
              </ul>

              <a
                href={p.ctaHref}
                className={`land2-btn ${p.featured ? 'land2-btn--primary' : 'land2-btn--ghost'} land2-btn--block`}
                style={{ marginTop: '0.5rem' }}
              >
                {p.ctaLabel} <ArrowRight size={14} />
              </a>
            </motion.article>
          );
        })}
      </motion.div>
    </LandingSection>
  );
}
