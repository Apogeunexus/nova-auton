'use client';

import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { ChartOptions, ChartPeriodType } from './types';

interface GranularityPickerProps {
  options: ChartOptions;
  onChange: (opts: Partial<ChartOptions>) => void;
}

const TYPES: Array<{ key: ChartPeriodType; label: string }> = [
  { key: 'day', label: 'Dia' },
  { key: 'range', label: 'Intervalo' },
  { key: 'month', label: 'Mês' },
];

export function GranularityPicker({ options, onChange }: GranularityPickerProps) {
  const { periodType, date, rangeFrom, rangeTo, year } = options;
  const currentYear = new Date().getFullYear();

  return (
    <div className="h2-granularity" role="group" aria-label="Granularidade do gráfico">
      <LayoutGroup id="h2-granularity-pills">
        <div className="h2-granularity__segments" role="tablist" aria-label="Tipo de período">
          {TYPES.map((t) => {
            const active = t.key === periodType;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                className={`h2-granularity__segment ${active ? 'is-active' : ''}`}
                onClick={() => onChange({ periodType: t.key })}
              >
                {active && (
                  <motion.span
                    layoutId="h2-granularity-pill"
                    className="h2-granularity__pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="h2-granularity__label">{t.label}</span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      <AnimatePresence mode="wait">
        <motion.div
          key={periodType}
          className="h2-granularity__inputs"
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -4 }}
          transition={{ duration: 0.2 }}
        >
          {periodType === 'day' && (
            <input
              type="date"
              aria-label="Selecionar dia"
              className="h2-input"
              value={date}
              onChange={(e) => onChange({ date: e.target.value })}
            />
          )}
          {periodType === 'range' && (
            <>
              <input
                type="date"
                aria-label="Data inicial"
                className="h2-input"
                value={rangeFrom}
                onChange={(e) => onChange({ rangeFrom: e.target.value })}
              />
              <span className="h2-granularity__sep">até</span>
              <input
                type="date"
                aria-label="Data final"
                className="h2-input"
                value={rangeTo}
                onChange={(e) => onChange({ rangeTo: e.target.value })}
              />
            </>
          )}
          {periodType === 'month' && (
            <select
              aria-label="Selecionar ano"
              className="h2-input"
              value={year}
              onChange={(e) => onChange({ year: Number(e.target.value) })}
            >
              <option value={currentYear}>{currentYear}</option>
              <option value={currentYear - 1}>{currentYear - 1}</option>
              <option value={currentYear - 2}>{currentYear - 2}</option>
            </select>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
