'use client';

import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { fadeUp } from './motion';

interface DurationKpiTileProps {
  duracaoSegundos: number;
  duracaoPresencialSeg?: number;
  duracaoTelemedicinaSeg?: number;
  index?: number;
}

function formatDuracao(seconds: number): string {
  if (seconds === 0) return 'Sem consultas';
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (minutes > 0) return `${minutes}:${String(secs).padStart(2, '0')} min`;
  return `${secs} seg`;
}

export function DurationKpiTile({
  duracaoSegundos,
  duracaoPresencialSeg,
  duracaoTelemedicinaSeg,
  index = 0,
}: DurationKpiTileProps) {
  const presMin = Math.round((duracaoPresencialSeg || 0) / 60);
  const teleMin = Math.round((duracaoTelemedicinaSeg || 0) / 60);
  const hasBars = presMin > 0 || teleMin > 0;
  const maxMin = Math.max(presMin, teleMin, 1);

  return (
    <motion.article
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="h2-card h2-kpi h2-duration"
    >
      <header className="h2-kpi__header">
        <span className="h2-icon-chip h2-icon-chip--violet" aria-hidden>
          <Clock size={20} />
        </span>
        <span className="h2-kpi__label">Tempo médio de consulta</span>
      </header>

      <div className="h2-kpi__value h2-kpi__value--sm">
        {formatDuracao(duracaoSegundos)}
      </div>

      {hasBars ? (
        <div className="h2-duration__bars">
          <DurationBar
            label="Telemedicina"
            minutes={teleMin}
            maxMin={maxMin}
            color="var(--h2-series-telemedicina)"
            delay={0.2}
          />
          <DurationBar
            label="Presencial"
            minutes={presMin}
            maxMin={maxMin}
            color="var(--h2-series-presencial)"
            delay={0.3}
          />
        </div>
      ) : (
        <p className="h2-kpi__empty-hint">Sem dados disponíveis</p>
      )}
    </motion.article>
  );
}

function DurationBar({
  label,
  minutes,
  maxMin,
  color,
  delay,
}: {
  label: string;
  minutes: number;
  maxMin: number;
  color: string;
  delay: number;
}) {
  const pct = Math.min(Math.max((minutes / maxMin) * 100, 4), 100);
  return (
    <div className="h2-duration__row">
      <div className="h2-duration__track">
        <motion.span
          className="h2-duration__fill"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, delay, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </div>
      <div className="h2-duration__meta">
        <span className="h2-duration__label">{label}</span>
        <span className="h2-duration__value">{minutes} min</span>
      </div>
    </div>
  );
}
