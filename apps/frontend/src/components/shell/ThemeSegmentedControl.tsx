'use client';

import { useTheme } from 'next-themes';
import { motion, LayoutGroup } from 'framer-motion';
import { Moon, Sun, Monitor } from 'lucide-react';
import { useEffect, useState } from 'react';

const OPTIONS: Array<{ key: string; label: string; Icon: typeof Sun }> = [
  { key: 'light', label: 'Claro', Icon: Sun },
  { key: 'dark', label: 'Escuro', Icon: Moon },
  { key: 'system', label: 'Auto', Icon: Monitor },
];

export function ThemeSegmentedControl() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const current = mounted ? (theme ?? 'system') : 'system';

  return (
    <div className="h2-theme-control">
      <span className="h2-theme-control__label">Tema</span>
      <LayoutGroup id="h2-theme-ctl">
        <div role="radiogroup" aria-label="Tema" className="h2-theme-control__segments">
          {OPTIONS.map((opt) => {
            const active = current === opt.key;
            const { Icon } = opt;
            return (
              <button
                key={opt.key}
                type="button"
                role="radio"
                aria-checked={active}
                className={`h2-theme-control__segment ${active ? 'is-active' : ''}`}
                onClick={() => setTheme(opt.key)}
              >
                {active && (
                  <motion.span
                    layoutId="h2-theme-pill"
                    className="h2-theme-control__pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                  />
                )}
                <Icon size={14} aria-hidden />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
  );
}
