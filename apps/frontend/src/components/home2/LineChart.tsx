'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useMemo, useState } from 'react';

export interface LineChartSeries {
  name: string;
  color: string;
  values: number[];
}

interface LineChartProps {
  labels: string[];
  series: LineChartSeries[];
  height?: number;
  emptyMessage?: string;
}

/** Round a max value up to a "nice" number for the Y axis (close to the data, min 4). */
function niceCeil(max: number): number {
  if (max <= 0) return 4;
  // Mínimo de 4 para garantir eixo Y com pelo menos 5 ticks (0, 1, 2, 3, 4),
  // evitando visual raso quando o pico de consultas é 1 ou 2.
  if (max <= 4) return 4;
  if (max <= 5) return 5;
  if (max <= 6) return 6;
  if (max <= 8) return 8;
  if (max <= 10) return 10;
  const exp = Math.floor(Math.log10(max));
  const magnitude = Math.pow(10, exp);
  const n = max / magnitude;
  let niceN: number;
  if (n <= 1.2) niceN = 1.2;
  else if (n <= 1.5) niceN = 1.5;
  else if (n <= 2) niceN = 2;
  else if (n <= 2.5) niceN = 2.5;
  else if (n <= 3) niceN = 3;
  else if (n <= 4) niceN = 4;
  else if (n <= 5) niceN = 5;
  else if (n <= 6) niceN = 6;
  else if (n <= 8) niceN = 8;
  else niceN = 10;
  return Math.ceil(niceN * magnitude);
}

/** Gera ticks do eixo Y com steps inteiros "limpos" baseados em niceMax. */
function generateYTicks(niceMax: number): number[] {
  // Escala pequena: um tick por unidade inteira
  if (niceMax <= 5) {
    return Array.from({ length: niceMax + 1 }, (_, i) => i);
  }
  if (niceMax <= 10) {
    const step = niceMax % 2 === 0 ? 2 : 1;
    const out: number[] = [];
    for (let v = 0; v <= niceMax; v += step) out.push(v);
    return out;
  }
  // Escala grande: ~5 divisões com step "limpo"
  const rough = niceMax / 5;
  const exp = Math.floor(Math.log10(rough));
  const magnitude = Math.pow(10, exp);
  const n = rough / magnitude;
  let step: number;
  if (n <= 1) step = magnitude;
  else if (n <= 2) step = 2 * magnitude;
  else if (n <= 2.5) step = 2.5 * magnitude;
  else if (n <= 5) step = 5 * magnitude;
  else step = 10 * magnitude;
  const out: number[] = [];
  for (let v = 0; v <= niceMax + 0.001; v += step) out.push(Math.round(v));
  if (out[out.length - 1] !== niceMax) out.push(Math.round(niceMax));
  return out;
}

/** Decide quantas labels de X exibir sem sobrepor (amostragem uniforme). */
function pickXIndexes(total: number, maxLabels: number): Set<number> {
  if (total <= maxLabels) {
    return new Set(Array.from({ length: total }, (_, i) => i));
  }
  const step = (total - 1) / (maxLabels - 1);
  const out = new Set<number>();
  for (let i = 0; i < maxLabels; i++) {
    out.add(Math.round(i * step));
  }
  out.add(total - 1);
  return out;
}

export function LineChart({
  labels,
  series,
  height = 300,
  emptyMessage = 'Sem dados no período selecionado',
}: LineChartProps) {
  const [hover, setHover] = useState<number | null>(null);

  const nPoints = labels.length;
  // Só esconde o chart se literalmente não há pontos no eixo X.
  // Valores todos em 0 são renderizados como linha reta em 0 (mostra eixos/grid).
  const hasData = nPoints > 0;

  // Layout em coordenadas do viewBox (1000 x height)
  const VB_W = 1000;
  const VB_H = height;
  const pad = { top: 10, right: 16, bottom: 36, left: 36 };
  const plotW = VB_W - pad.left - pad.right;
  const plotH = VB_H - pad.top - pad.bottom;

  const maxRaw = Math.max(1, ...series.flatMap((s) => s.values));
  const niceMax = niceCeil(maxRaw);

  const xStep = nPoints > 1 ? plotW / (nPoints - 1) : 0;
  const xOf = (i: number) => pad.left + i * xStep;
  const yOf = (v: number) => pad.top + plotH - (v / niceMax) * plotH;

  const yTicks = useMemo(() => generateYTicks(niceMax), [niceMax]);

  const labelDisplayIdx = useMemo(() => pickXIndexes(nPoints, 12), [nPoints]);

  // Build line path (segmentos retos, strokeLinejoin round p/ suavidade)
  const buildLinePath = (values: number[]) => {
    if (!values.length) return '';
    return values.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(2)} ${yOf(v).toFixed(2)}`).join(' ');
  };

  const buildAreaPath = (values: number[]) => {
    if (values.length < 2) return '';
    const line = buildLinePath(values);
    const lastX = xOf(values.length - 1).toFixed(2);
    const firstX = xOf(0).toFixed(2);
    const baseY = (pad.top + plotH).toFixed(2);
    return `${line} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
  };

  const gradIdBase = useMemo(
    () => `h2lc-${Math.random().toString(36).slice(2, 8)}`,
    [],
  );

  if (!hasData) {
    return (
      <div className="h2-linechart h2-linechart--empty" style={{ height }}>
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" aria-hidden>
          {yTicks.map((t, i) => (
            <line
              key={`ge-${i}`}
              x1={pad.left}
              x2={VB_W - pad.right}
              y1={yOf(t)}
              y2={yOf(t)}
              stroke="var(--h2-border-subtle)"
              strokeDasharray="3 4"
            />
          ))}
        </svg>
        <div className="h2-linechart__empty-msg">{emptyMessage}</div>
      </div>
    );
  }

  return (
    <div className="h2-linechart" style={{ height }}>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="none"
        className="h2-linechart__svg"
        role="img"
        aria-label="Gráfico de linhas"
      >
        <defs>
          {series.map((s, idx) => (
            <linearGradient
              key={`${gradIdBase}-${idx}`}
              id={`${gradIdBase}-${idx}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor={s.color} stopOpacity="0.22" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        {/* Grid horizontal pontilhado */}
        {yTicks.map((t) => (
          <line
            key={`grid-${t}`}
            x1={pad.left}
            x2={VB_W - pad.right}
            y1={yOf(t)}
            y2={yOf(t)}
            stroke="var(--h2-border)"
            strokeDasharray="3 4"
            className="h2-linechart__grid"
          />
        ))}

        {/* Y labels */}
        {yTicks.map((t) => (
          <text
            key={`yl-${t}`}
            x={pad.left - 10}
            y={yOf(t) + 4}
            textAnchor="end"
            className="h2-linechart__axis-label"
          >
            {t}
          </text>
        ))}

        {/* X labels (amostrados) */}
        {labels.map((l, i) =>
          labelDisplayIdx.has(i) ? (
            <text
              key={`xl-${i}`}
              x={xOf(i)}
              y={pad.top + plotH + 22}
              textAnchor="middle"
              className="h2-linechart__axis-label"
            >
              {l}
            </text>
          ) : null,
        )}

        {/* Áreas sob as linhas */}
        {series.map((s, idx) => (
          <motion.path
            key={`area-${s.name}`}
            d={buildAreaPath(s.values)}
            fill={`url(#${gradIdBase}-${idx})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 + idx * 0.12 }}
          />
        ))}

        {/* Linhas */}
        {series.map((s, idx) => {
          const d = buildLinePath(s.values);
          return (
            <motion.path
              key={`line-${s.name}`}
              d={d}
              stroke={s.color}
              strokeWidth={2.25}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: { duration: 1, delay: 0.15 + idx * 0.12, ease: [0.4, 0, 0.2, 1] },
                opacity: { duration: 0.3, delay: 0.15 + idx * 0.12 },
              }}
            />
          );
        })}

        {/* Marcadores (circles) */}
        {series.map((s, idx) =>
          s.values.map((v, i) => (
            <motion.circle
              key={`${s.name}-m-${i}`}
              cx={xOf(i)}
              cy={yOf(v)}
              r={hover === i ? 5 : 3.5}
              fill="var(--h2-surface)"
              stroke={s.color}
              strokeWidth={2}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                delay: 0.4 + idx * 0.12 + i * 0.02,
                duration: 0.25,
                ease: [0.4, 0, 0.2, 1],
              }}
              style={{ transition: 'r 0.18s ease' }}
            />
          )),
        )}

        {/* Indicador vertical no hover */}
        {hover !== null && (
          <line
            x1={xOf(hover)}
            x2={xOf(hover)}
            y1={pad.top}
            y2={pad.top + plotH}
            stroke="var(--h2-action)"
            strokeWidth={1}
            strokeDasharray="3 3"
            opacity={0.5}
          />
        )}

        {/* Hover-zones transparentes */}
        {labels.map((_, i) => (
          <rect
            key={`hz-${i}`}
            x={xOf(i) - xStep / 2}
            y={pad.top}
            width={xStep || plotW}
            height={plotH}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          />
        ))}
      </svg>

      {/* Tooltip */}
      <AnimatePresence>
        {hover !== null && (() => {
          const leftPct = (xOf(hover) / VB_W) * 100;
          const translateX = leftPct < 20 ? '0%' : leftPct > 80 ? '-100%' : '-50%';
          return (
          <motion.div
            className="h2-linechart__tooltip"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.12 }}
            style={{
              left: `${leftPct}%`,
              transform: `translateX(${translateX})`,
            }}
          >
            <div className="h2-linechart__tooltip-label">{labels[hover]}</div>
            {series.map((s) => (
              <div key={`tt-${s.name}`} className="h2-linechart__tooltip-row">
                <span
                  className="h2-linechart__tooltip-dot"
                  style={{ background: s.color }}
                  aria-hidden
                />
                <span className="h2-linechart__tooltip-name">{s.name}</span>
                <span className="h2-linechart__tooltip-value">{s.values[hover]}</span>
              </div>
            ))}
          </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
