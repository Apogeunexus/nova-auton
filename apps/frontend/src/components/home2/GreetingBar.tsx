'use client';

import { motion } from 'framer-motion';
import { PeriodFilter } from './PeriodFilter';
import { wordsSlideUp } from './motion';
import { PeriodKey } from './types';

interface GreetingBarProps {
  medicoName?: string;
  specialty?: string;
  crm?: string;
  subscriptionType?: string;
  period: PeriodKey;
  onPeriodChange: (p: PeriodKey) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Bom dia';
  if (hour >= 12 && hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

export function GreetingBar({
  medicoName,
  specialty,
  crm,
  subscriptionType,
  period,
  onPeriodChange,
}: GreetingBarProps) {
  const greeting = getGreeting();
  // Remove prefixo "Dr." / "Dra." do nome se já vier no payload, para evitar "Dr(a) Dra. Mock".
  const cleanName = (medicoName || '').replace(/^\s*dr[a\.]*\s*/i, '').trim() || 'Carregando...';
  const words = `${greeting}, Dr(a) ${cleanName}`.split(' ');

  const metaParts = [specialty, crm ? `CRM ${crm}` : null].filter(Boolean);

  return (
    <section className="h2-greeting-bar" aria-labelledby="h2-greeting-title">
      <div className="h2-greeting-bar__text">
        <h1 id="h2-greeting-title" className="h2-greeting-bar__title">
          <span className="sr-only">{words.join(' ')}</span>
          <span aria-hidden="true" className="h2-greeting-bar__title-inner">
            {words.map((word, i) => (
              <span key={`${word}-${i}`} className="h2-greeting-bar__word-mask">
                <motion.span
                  custom={i}
                  initial="hidden"
                  animate="show"
                  variants={wordsSlideUp}
                  className="h2-greeting-bar__word"
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </span>
        </h1>
        {(metaParts.length > 0 || subscriptionType) && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            className="h2-greeting-bar__meta"
          >
            {metaParts.join(' · ')}
            {subscriptionType && (
              <span
                className={`h2-pill h2-pill--${
                  subscriptionType.toLowerCase() === 'pro' ? 'primary' : 'muted'
                }`}
              >
                {subscriptionType.toUpperCase()}
              </span>
            )}
          </motion.div>
        )}
      </div>
      <motion.div
        className="h2-greeting-bar__period"
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, duration: 0.45 }}
      >
        <span className="h2-greeting-bar__period-label">Período</span>
        <PeriodFilter value={period} onChange={onPeriodChange} />
      </motion.div>
    </section>
  );
}
