'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUp, CheckCircle2, Clock, LucideIcon, Users } from 'lucide-react';
import { CountUp } from './CountUp';
import { fadeUp, staggerContainer } from './motion';

interface KpiStripProps {
  consultasHoje: number;
  concluidasHoje: number;
  totalPacientes: number;
  variacaoPacientes?: number;
  duracaoMediaSegundos: number;
  duracaoMediaPresencialSegundos?: number;
  duracaoMediaTelemedicinaSegundos?: number;
  taxaSucesso: number;
  variacaoConsultas?: number;
  proximaConsulta?: { time: string; name: string } | null;
  /** Rótulo do kicker da célula 1 (ex: "Hoje" ou "15 abr"). Default: "Hoje". */
  heroLabel?: string;
  /** Unidade após o número (ex: "consultas", "consultas no dia"). Default: "consultas". */
  heroUnitSingular?: string;
  heroUnitPlural?: string;
}

function formatDuracao(seconds: number): string {
  if (seconds === 0) return '—';
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (minutes > 0) return `${minutes}:${String(secs).padStart(2, '0')} min`;
  return `${secs}s`;
}

function minutesOrDash(seconds?: number): string {
  if (!seconds) return '—';
  return `${Math.round(seconds / 60)} min`;
}

export function KpiStrip({
  consultasHoje,
  concluidasHoje,
  totalPacientes,
  variacaoPacientes,
  duracaoMediaSegundos,
  duracaoMediaPresencialSegundos,
  duracaoMediaTelemedicinaSegundos,
  taxaSucesso,
  variacaoConsultas,
  proximaConsulta,
  heroLabel = 'Hoje',
  heroUnitSingular = 'consulta',
  heroUnitPlural = 'consultas',
}: KpiStripProps) {
  const aVirHoje = Math.max(consultasHoje - concluidasHoje, 0);
  const finalizacaoPct = Math.max(0, Math.min(100, taxaSucesso));

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="h2-card h2-kpi-strip"
      aria-label="Indicadores principais"
    >
      {/* Célula 1 — HOJE (destaque navy) */}
      <motion.section
        className="h2-kpi-strip__cell h2-kpi-strip__cell--hero"
        custom={0}
        variants={fadeUp}
      >
        <span className="h2-kpi-strip__glow" aria-hidden />
        <div className="h2-kpi-strip__cell-top">
          <span className="h2-kpi-strip__label h2-kpi-strip__label--on-dark">{heroLabel}</span>
          {proximaConsulta && (
            <span className="h2-kpi-strip__pill-dark">
              <ArrowRight size={11} />
              {proximaConsulta.time} · {proximaConsulta.name}
            </span>
          )}
        </div>
        <div className="h2-kpi-strip__cell-value">
          <span className="h2-kpi-strip__value h2-kpi-strip__value--on-dark">
            <CountUp value={consultasHoje} />
          </span>
          <span className="h2-kpi-strip__unit h2-kpi-strip__unit--on-dark">
            {consultasHoje === 1 ? heroUnitSingular : heroUnitPlural}
          </span>
        </div>
        <div className="h2-kpi-strip__cell-foot">
          {consultasHoje === 0 ? (
            <Link href="/consulta-2/nova" className="h2-kpi-strip__cta">
              + Nova consulta
            </Link>
          ) : (
            <span className="h2-kpi-strip__sub h2-kpi-strip__sub--on-dark">
              <strong>{concluidasHoje}</strong> concluídas
              <span className="h2-kpi-strip__dot-sep" aria-hidden>·</span>
              <strong>{aVirHoje}</strong> a vir
            </span>
          )}
        </div>
      </motion.section>

      {/* Célula 2 — Pacientes */}
      <StripCell
        index={1}
        label="Pacientes cadastrados"
        Icon={Users}
        iconColor="blue"
        value={<CountUp value={totalPacientes} />}
        delta={variacaoPacientes}
        sub={totalPacientes === 0 ? 'Cadastre seu primeiro paciente' : 'na sua base'}
      />

      {/* Célula 3 — Tempo médio */}
      <StripCell
        index={2}
        label="Tempo médio de consulta"
        Icon={Clock}
        iconColor="violet"
        value={formatDuracao(duracaoMediaSegundos)}
        sub={
          duracaoMediaSegundos === 0
            ? 'Sem dados disponíveis'
            : `Pres ${minutesOrDash(duracaoMediaPresencialSegundos)} · Tele ${minutesOrDash(duracaoMediaTelemedicinaSegundos)}`
        }
      />

      {/* Célula 4 — Taxa de finalização */}
      <StripCell
        index={3}
        label="Taxa de finalização"
        Icon={CheckCircle2}
        iconColor="orange"
        value={
          finalizacaoPct === 0 ? (
            '—'
          ) : (
            <>
              {finalizacaoPct.toFixed(0)}
              <span className="h2-kpi-strip__pct">%</span>
            </>
          )
        }
        delta={variacaoConsultas}
        sub={
          finalizacaoPct === 0 && (variacaoConsultas ?? 0) === 0
            ? 'Aguardando primeiras consultas'
            : 'vs período anterior'
        }
        progress={finalizacaoPct}
      />
    </motion.div>
  );
}

function StripCell({
  index = 0,
  label,
  Icon,
  iconColor,
  value,
  delta,
  sub,
  progress,
}: {
  index?: number;
  label: string;
  Icon: LucideIcon;
  iconColor: 'blue' | 'violet' | 'orange';
  value: React.ReactNode;
  delta?: number;
  sub?: string;
  progress?: number;
}) {
  const hasDelta = typeof delta === 'number' && !Number.isNaN(delta) && delta !== 0;
  const positive = hasDelta && delta! >= 0;

  return (
    <motion.section
      className="h2-kpi-strip__cell"
      custom={index}
      variants={fadeUp}
    >
      <div className="h2-kpi-strip__cell-top">
        <span className={`h2-kpi-strip__icon h2-kpi-strip__icon--${iconColor}`} aria-hidden>
          <Icon size={16} />
        </span>
        <span className="h2-kpi-strip__label">{label}</span>
      </div>
      <div className="h2-kpi-strip__cell-value">
        <span className="h2-kpi-strip__value">{value}</span>
        {hasDelta && (
          <span className={`h2-kpi-strip__delta ${positive ? 'is-pos' : 'is-neg'}`}>
            {positive ? <ArrowUp size={11} /> : <ArrowDown size={11} />}
            {Math.abs(delta!).toFixed(0)}%
          </span>
        )}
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
