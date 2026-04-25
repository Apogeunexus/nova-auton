'use client';

import { motion } from 'framer-motion';
import { BookOpen, CheckCircle2, Clock, Layers, LucideIcon, PlayCircle } from 'lucide-react';
import { CountUp } from '@/components/home2/CountUp';
import { fadeUp, staggerContainer } from '@/components/home2/motion';

interface TrainingKpiStripProps {
  total: number;
  concluidas: number;
  categorias: number;        // número efetivo de categorias (sem "Todos")
  tempoTotalMin: number;     // minutos estimados de conteúdo
  proxima?: { id: string; title: string } | null;
  onOpenProxima?: () => void;
}

function formatDuracao(mins: number): string {
  if (mins <= 0) return '—';
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

// ─── StripCell ───────────────────────────────────────────────────────────────

interface StripCellProps {
  index: number;
  label: string;
  Icon: LucideIcon;
  iconColor: 'blue' | 'violet' | 'orange' | 'mint';
  value: React.ReactNode;
  sub?: React.ReactNode;
  progress?: number;
}

function StripCell({ index, label, Icon, iconColor, value, sub, progress }: StripCellProps) {
  return (
    <motion.section
      className="h2-kpi-strip__cell"
      custom={index}
      variants={fadeUp}
      aria-label={label}
    >
      <div className="h2-kpi-strip__cell-top">
        <span className={`h2-kpi-strip__icon h2-kpi-strip__icon--${iconColor}`} aria-hidden>
          <Icon size={16} />
        </span>
        <span className="h2-kpi-strip__label">{label}</span>
      </div>
      <div className="h2-kpi-strip__cell-value">
        <span className="h2-kpi-strip__value">{value}</span>
      </div>
      <div className="h2-kpi-strip__cell-foot">
        {typeof progress === 'number' && progress > 0 && (
          <span className="h2-kpi-strip__progress" aria-hidden>
            <motion.span
              className="h2-kpi-strip__progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1.1, delay: 0.35, ease: [0.4, 0, 0.2, 1] }}
            />
          </span>
        )}
        {sub && <span className="h2-kpi-strip__sub">{sub}</span>}
      </div>
    </motion.section>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export function TrainingKpiStrip({
  total,
  concluidas,
  categorias,
  tempoTotalMin,
  proxima,
  onOpenProxima,
}: TrainingKpiStripProps) {
  const pct = total > 0 ? Math.round((concluidas / total) * 100) : 0;
  const restantes = Math.max(total - concluidas, 0);

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="h2-card h2-kpi-strip"
      aria-label="Resumo do treinamento"
    >
      {/* Célula 1 — Progresso geral (hero navy) */}
      <motion.section
        className="h2-kpi-strip__cell h2-kpi-strip__cell--hero"
        custom={0}
        variants={fadeUp}
        aria-label="Progresso geral"
      >
        <span className="h2-kpi-strip__glow" aria-hidden />
        <div className="h2-kpi-strip__cell-top">
          <span className="h2-kpi-strip__label h2-kpi-strip__label--on-dark">Seu progresso</span>
          <span className="h2-kpi-strip__pill-dark">
            {pct}%
          </span>
        </div>
        <div className="h2-kpi-strip__cell-value">
          <span className="h2-kpi-strip__value h2-kpi-strip__value--on-dark">
            <CountUp value={concluidas} />
          </span>
          <span className="h2-kpi-strip__unit h2-kpi-strip__unit--on-dark">
            / {total} {total === 1 ? 'aula' : 'aulas'}
          </span>
        </div>
        <div className="h2-kpi-strip__cell-foot">
          <span
            className="h2-kpi-strip__progress"
            aria-hidden
            style={{ background: 'rgba(255,255,255,0.15)' }}
          >
            <motion.span
              className="h2-kpi-strip__progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1.1, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
              style={{ background: 'var(--h2-accent)' }}
            />
          </span>
          <span className="h2-kpi-strip__sub h2-kpi-strip__sub--on-dark">
            {concluidas === 0
              ? 'Comece pela primeira aula'
              : restantes === 0
                ? '🎉 Todas as aulas concluídas!'
                : `${restantes} ${restantes === 1 ? 'aula' : 'aulas'} restantes`}
          </span>
        </div>
      </motion.section>

      {/* Célula 2 — Categorias */}
      <StripCell
        index={1}
        label="Categorias"
        Icon={Layers}
        iconColor="blue"
        value={<CountUp value={categorias} />}
        sub="áreas de conteúdo"
      />

      {/* Célula 3 — Tempo total */}
      <StripCell
        index={2}
        label="Tempo estimado"
        Icon={Clock}
        iconColor="violet"
        value={formatDuracao(tempoTotalMin)}
        sub={`em ${total} ${total === 1 ? 'aula' : 'aulas'}`}
      />

      {/* Célula 4 — Próxima aula */}
      <motion.section
        className="h2-kpi-strip__cell"
        custom={3}
        variants={fadeUp}
        style={proxima && onOpenProxima ? { cursor: 'pointer' } : undefined}
        onClick={proxima && onOpenProxima ? onOpenProxima : undefined}
        role={proxima && onOpenProxima ? 'button' : undefined}
        tabIndex={proxima && onOpenProxima ? 0 : undefined}
        onKeyDown={(e) => {
          if (!proxima || !onOpenProxima) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenProxima();
          }
        }}
        aria-label="Próxima aula sugerida"
      >
        <div className="h2-kpi-strip__cell-top">
          <span className="h2-kpi-strip__icon h2-kpi-strip__icon--orange" aria-hidden>
            <PlayCircle size={16} />
          </span>
          <span className="h2-kpi-strip__label">Próxima aula</span>
        </div>
        <div className="h2-kpi-strip__cell-value">
          <span
            className="h2-kpi-strip__value"
            style={{
              fontSize: '0.9375rem',
              lineHeight: 1.3,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              fontWeight: 700,
            }}
          >
            {proxima ? proxima.title : '—'}
          </span>
        </div>
        <div className="h2-kpi-strip__cell-foot">
          <span className="h2-kpi-strip__sub">
            {proxima ? (
              <>
                <BookOpen size={11} aria-hidden style={{ marginRight: 4 }} />
                Clique para começar
              </>
            ) : (
              'Todas as aulas concluídas 🎉'
            )}
          </span>
        </div>
      </motion.section>
    </motion.div>
  );
}
