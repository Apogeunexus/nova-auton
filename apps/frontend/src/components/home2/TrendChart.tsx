'use client';

import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';
import { useMemo } from 'react';
import { fadeUp } from './motion';
import { GranularityPicker } from './GranularityPicker';
import { LineChart, LineChartSeries } from './LineChart';
import { ChartOptions, ConsultaItem, DailyPoint } from './types';

interface TrendChartProps {
  data: DailyPoint[];
  /** Consultas do dia selecionado (modo "Dia") — usado para histograma por hora. */
  dayActivities?: ConsultaItem[];
  options: ChartOptions;
  onOptionsChange: (opts: Partial<ChartOptions>) => void;
  index?: number;
}

/** Horas visíveis no eixo X do modo "Dia" (horário comercial típico). */
const DAY_HOUR_START = 7;
const DAY_HOUR_END = 20;

const MONTH_LABELS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

function formatDayLabel(iso: string): string {
  const [yyyy, mm, dd] = iso.split('-').map(Number);
  const date = new Date(yyyy, (mm || 1) - 1, dd || 1);
  const day = String(date.getDate()).padStart(2, '0');
  const month = date
    .toLocaleDateString('pt-BR', { month: 'short' })
    .replace('.', '');
  return `${day} ${month}`;
}

/** Agrega pontos diários em 12 totais mensais do ano informado. */
function aggregateByMonth(data: DailyPoint[], year: number) {
  const presencial = new Array(12).fill(0);
  const telemedicina = new Array(12).fill(0);

  data.forEach((d) => {
    const [yyyy, mm] = d.date.split('-').map(Number);
    if (yyyy !== year) return;
    const idx = Math.max(0, Math.min(11, (mm || 1) - 1));
    presencial[idx] += d.presencial;
    telemedicina[idx] += d.telemedicina;
  });

  return { presencial, telemedicina, labels: MONTH_LABELS };
}

/** Gera todas as datas ISO (YYYY-MM-DD) entre from e to inclusivos, mesclando com dados existentes. */
function fillDateRange(data: DailyPoint[], from: string, to: string): DailyPoint[] {
  if (!from || !to) return [];
  const start = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return [];

  const byDate = new Map(data.map((d) => [d.date, d]));
  const out: DailyPoint[] = [];
  const cur = new Date(start);
  // Cap em 90 pontos para evitar gráfico ilegível com intervalos absurdos
  let safety = 0;
  while (cur <= end && safety < 90) {
    const y = cur.getFullYear();
    const m = String(cur.getMonth() + 1).padStart(2, '0');
    const d = String(cur.getDate()).padStart(2, '0');
    const iso = `${y}-${m}-${d}`;
    const hit = byDate.get(iso);
    out.push(
      hit ?? { date: iso, total: 0, presencial: 0, telemedicina: 0, concluidas: 0 },
    );
    cur.setDate(cur.getDate() + 1);
    safety++;
  }
  return out;
}

export function TrendChart({
  data,
  dayActivities = [],
  options,
  onOptionsChange,
  index = 0,
}: TrendChartProps) {
  const { labels, presencial, telemedicina, isEmpty } = useMemo(() => {
    // ── Mês: agrega por mês do ano ──
    if (options.periodType === 'month') {
      const agg = aggregateByMonth(data, options.year);
      const empty = agg.presencial.every((v) => v === 0) && agg.telemedicina.every((v) => v === 0);
      return {
        labels: agg.labels,
        presencial: agg.presencial,
        telemedicina: agg.telemedicina,
        isEmpty: empty,
      };
    }

    // ── Dia: histograma por hora das consultas do dia selecionado ──
    if (options.periodType === 'day') {
      const presencialByHour = new Array(24).fill(0);
      const telemedicinaByHour = new Array(24).fill(0);

      dayActivities.forEach((c) => {
        const iso = c.consulta_inicio || c.created_at;
        if (!iso) return;
        const dt = new Date(iso);
        if (Number.isNaN(dt.getTime())) return;
        const h = dt.getHours();
        if (c.consultation_type === 'TELEMEDICINA') telemedicinaByHour[h] += 1;
        else presencialByHour[h] += 1;
      });

      const hours: number[] = [];
      for (let h = DAY_HOUR_START; h <= DAY_HOUR_END; h++) hours.push(h);
      const hourlyPresencial = hours.map((h) => presencialByHour[h]);
      const hourlyTelemedicina = hours.map((h) => telemedicinaByHour[h]);
      const hourlyLabels = hours.map((h) => `${String(h).padStart(2, '0')}h`);

      const hasAnyConsulta = dayActivities.length > 0;
      return {
        labels: hourlyLabels,
        presencial: hourlyPresencial,
        telemedicina: hourlyTelemedicina,
        isEmpty: !hasAnyConsulta,
      };
    }

    // ── Intervalo: somente datas entre rangeFrom e rangeTo (preenche buracos com 0) ──
    const filled = fillDateRange(data, options.rangeFrom, options.rangeTo);
    if (!filled.length) {
      return { labels: [], presencial: [], telemedicina: [], isEmpty: true };
    }
    // Sempre renderiza o chart quando há um intervalo válido, mesmo com valores zerados.
    return {
      labels: filled.map((d) => formatDayLabel(d.date)),
      presencial: filled.map((d) => d.presencial),
      telemedicina: filled.map((d) => d.telemedicina),
      isEmpty: false,
    };
  }, [data, dayActivities, options.periodType, options.year, options.date, options.rangeFrom, options.rangeTo]);

  const series: LineChartSeries[] = [
    { name: 'Presencial', color: 'var(--h2-series-presencial)', values: presencial },
    { name: 'Telemedicina', color: 'var(--h2-series-telemedicina)', values: telemedicina },
  ];

  return (
    <motion.article
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="h2-card h2-trend"
      aria-labelledby="h2-trend-title"
    >
      <header className="h2-card__header h2-card__header--column">
        <div className="h2-card__title-group">
          <span className="h2-icon-chip h2-icon-chip--blue" aria-hidden>
            <Activity size={20} />
          </span>
          <span className="h2-card__title" id="h2-trend-title">
            Presencial vs Telemedicina
          </span>
        </div>
        <GranularityPicker options={options} onChange={onOptionsChange} />
      </header>

      <div className="h2-trend__legend" aria-hidden>
        <span className="h2-trend__legend-item">
          <span className="h2-trend__legend-line" style={{ background: 'var(--h2-series-presencial)' }} />
          Presencial
        </span>
        <span className="h2-trend__legend-item">
          <span className="h2-trend__legend-line" style={{ background: 'var(--h2-series-telemedicina)' }} />
          Telemedicina
        </span>
      </div>

      <div className="h2-trend__body">
        {isEmpty ? (
          <div className="h2-trend__empty">
            <div className="h2-trend__empty-icon" aria-hidden>
              <Activity size={28} />
            </div>
            <p className="h2-trend__empty-title">Sem consultas no período selecionado</p>
            <button
              type="button"
              className="h2-btn h2-btn--ghost"
              onClick={() => onOptionsChange({ periodType: 'month' })}
            >
              Ver ano inteiro
            </button>
          </div>
        ) : (
          <LineChart labels={labels} series={series} height={340} />
        )}
      </div>
    </motion.article>
  );
}
