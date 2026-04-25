'use client';

import { useCallback, useEffect, useState } from 'react';

export type Density = 'comfortable' | 'compact';

const DENSITY_KEY = 'auton:cfg2:density:v1';
const REDUCED_MOTION_KEY = 'auton:cfg2:reduced-motion:v1';

function applyDensity(d: Density) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('is-compact', d === 'compact');
}

function applyReducedMotion(rm: boolean) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('is-reduced-motion', rm);
}

export interface AppearancePrefs {
  density: Density;
  reducedMotion: boolean;
  setDensity: (d: Density) => void;
  setReducedMotion: (rm: boolean) => void;
  hydrated: boolean;
}

/**
 * Fonte única de verdade para as preferências visuais:
 * - Densidade (Confortável / Compacta)
 * - Reduzir animações
 *
 * Hidrata do localStorage no mount e aplica classes no <html>.
 * Use em AppShell para hidratar globalmente em todas as rotas.
 */
export function useAppearancePreferences(): AppearancePrefs {
  const [density, setDensityState] = useState<Density>('comfortable');
  const [reducedMotion, setReducedMotionState] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedDensity =
        (localStorage.getItem(DENSITY_KEY) as Density) || 'comfortable';
      const savedReduced = localStorage.getItem(REDUCED_MOTION_KEY) === '1';
      setDensityState(savedDensity);
      setReducedMotionState(savedReduced);
      applyDensity(savedDensity);
      applyReducedMotion(savedReduced);
    } catch {
      /* storage indisponível — ignora */
    }
    setHydrated(true);
  }, []);

  const setDensity = useCallback((d: Density) => {
    setDensityState(d);
    try {
      localStorage.setItem(DENSITY_KEY, d);
    } catch { /* noop */ }
    applyDensity(d);
  }, []);

  const setReducedMotion = useCallback((rm: boolean) => {
    setReducedMotionState(rm);
    try {
      localStorage.setItem(REDUCED_MOTION_KEY, rm ? '1' : '0');
    } catch { /* noop */ }
    applyReducedMotion(rm);
  }, []);

  return { density, reducedMotion, setDensity, setReducedMotion, hydrated };
}
