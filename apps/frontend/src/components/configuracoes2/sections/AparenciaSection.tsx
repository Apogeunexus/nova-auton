'use client';

import { useEffect, useState } from 'react';
import { Palette, Sun, Moon, Monitor, Languages, Layers } from 'lucide-react';
import { SettingCard } from '../ui/SettingCard';
import { SettingRow } from '../ui/SettingRow';
import { RadioCard } from '../ui/RadioCard';
import { Toggle } from '../ui/Toggle';
import { Toast, type ToastMessage } from '../ui/Toast';
import { useAppearancePreferences, type Density } from '@/hooks/useAppearancePreferences';

type Theme = 'light' | 'dark' | 'system';

const THEME_KEY = 'auton:cfg2:theme:v1';

// Hook leve para tema (não depende de next-themes para funcionar em mock)
function useLocalTheme(): [Theme, (t: Theme) => void] {
  const [theme, setTheme] = useState<Theme>('system');
  useEffect(() => {
    try {
      const saved = (localStorage.getItem(THEME_KEY) as Theme) || 'system';
      setTheme(saved);
    } catch { /* noop */ }
  }, []);
  const apply = (t: Theme) => {
    setTheme(t);
    try { localStorage.setItem(THEME_KEY, t); } catch { /* noop */ }
    // Aplica classe .dark no <html>
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (t === 'dark') root.classList.add('dark');
      else if (t === 'light') root.classList.remove('dark');
      else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        root.classList.toggle('dark', prefersDark);
      }
    }
  };
  return [theme, apply];
}

export function AparenciaSection() {
  const [theme, setTheme] = useLocalTheme();
  const { density, reducedMotion, setDensity, setReducedMotion } = useAppearancePreferences();
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const handleThemeChange = (next: Theme) => {
    setTheme(next);
    setToast({ kind: 'success', text: `Tema alterado para ${next === 'light' ? 'claro' : next === 'dark' ? 'escuro' : 'automático'}.` });
  };

  const handleDensityChange = (next: Density) => {
    setDensity(next);
    setToast({ kind: 'success', text: `Densidade alterada para ${next === 'compact' ? 'compacta' : 'confortável'}.` });
  };

  const handleReducedMotionChange = (next: boolean) => {
    setReducedMotion(next);
    setToast({ kind: 'success', text: next ? 'Animações reduzidas.' : 'Animações normais.' });
  };

  return (
    <>
      <SettingCard
        icon={Palette}
        title="Tema"
        description="Escolha o estilo visual da interface. A opção automática segue as preferências do seu sistema operacional"
        accent="aparencia"
        custom={0}
      >
        <div className="cfg2-radio-group" role="radiogroup" aria-label="Tema">
          <RadioCard
            label="Claro"
            icon={<Sun size={14} />}
            previewVariant="light"
            selected={theme === 'light'}
            onSelect={() => handleThemeChange('light')}
          />
          <RadioCard
            label="Escuro"
            icon={<Moon size={14} />}
            previewVariant="dark"
            selected={theme === 'dark'}
            onSelect={() => handleThemeChange('dark')}
          />
          <RadioCard
            label="Sistema"
            icon={<Monitor size={14} />}
            previewVariant="system"
            selected={theme === 'system'}
            onSelect={() => handleThemeChange('system')}
          />
        </div>
      </SettingCard>

      <div className="cfg2-grid-2">
        <SettingCard
          icon={Languages}
          title="Idioma"
          description="Define o idioma da interface"
          accent="aparencia"
          custom={1}
        >
          <SettingRow
            label="Idioma da interface"
            hint="Outros idiomas em breve"
            stacked
          >
            <select className="cad2-input" defaultValue="pt-BR" style={{ maxWidth: 240 }}>
              <option value="pt-BR">Português (Brasil)</option>
              <option value="en" disabled>English — em breve</option>
              <option value="es" disabled>Español — próximamente</option>
            </select>
          </SettingRow>
        </SettingCard>

        <SettingCard
          icon={Layers}
          title="Densidade"
          description="Ajuste de espaçamento da interface"
          accent="aparencia"
          custom={2}
        >
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className={`cfg2-btn ${density === 'comfortable' ? 'cfg2-btn--primary' : 'cfg2-btn--ghost'}`}
              onClick={() => handleDensityChange('comfortable')}
              style={{ flex: 1 }}
            >
              Confortável
            </button>
            <button
              type="button"
              className={`cfg2-btn ${density === 'compact' ? 'cfg2-btn--primary' : 'cfg2-btn--ghost'}`}
              onClick={() => handleDensityChange('compact')}
              style={{ flex: 1 }}
            >
              Compacta
            </button>
          </div>
        </SettingCard>
      </div>

      <SettingCard
        title="Acessibilidade"
        description="Ajustes adicionais de experiência visual"
        accent="aparencia"
        custom={3}
      >
        <SettingRow
          label="Reduzir animações"
          hint="Diminui efeitos de transição para quem prefere uma interface mais estática"
          control={
            <Toggle
              checked={reducedMotion}
              onChange={handleReducedMotionChange}
              ariaLabel="Reduzir animações"
            />
          }
        />
      </SettingCard>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
