'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from 'react';
import { useRoleFlags } from '@/hooks/useRoleFlags';

interface ShellContextValue {
  railPinned: boolean;
  setRailPinned: (v: boolean) => void;
  togglePin: () => void;

  paletteOpen: boolean;
  openPalette: () => void;
  closePalette: () => void;

  isAdmin: boolean;
  isClinicAdmin: boolean;
  rolesLoading: boolean;

  isMobile: boolean;
}

const ShellContext = createContext<ShellContextValue | null>(null);

const STORAGE_KEY = 'auton.shell.railPinned';

export function ShellProvider({ children }: { children: ReactNode }) {
  const { isAdmin, isClinicAdmin, loading: rolesLoading } = useRoleFlags();
  const [railPinned, setRailPinnedState] = useState<boolean>(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Hydrate from localStorage (client only)
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'true') setRailPinnedState(true);
    } catch {
      /* ignore */
    }
  }, []);

  // Responsive
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 768px)');
    const handler = () => setIsMobile(mq.matches);
    handler();
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  const setRailPinned = useCallback((v: boolean) => {
    setRailPinnedState(v);
    try {
      localStorage.setItem(STORAGE_KEY, String(v));
    } catch {
      /* ignore */
    }
  }, []);

  const togglePin = useCallback(() => {
    setRailPinned(!railPinned);
  }, [railPinned, setRailPinned]);

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  const value = useMemo<ShellContextValue>(
    () => ({
      railPinned,
      setRailPinned,
      togglePin,
      paletteOpen,
      openPalette,
      closePalette,
      isAdmin,
      isClinicAdmin,
      rolesLoading,
      isMobile,
    }),
    [railPinned, setRailPinned, togglePin, paletteOpen, openPalette, closePalette, isAdmin, isClinicAdmin, rolesLoading, isMobile],
  );

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}

export function useShell(): ShellContextValue {
  const ctx = useContext(ShellContext);
  if (!ctx) {
    throw new Error('useShell must be used inside <ShellProvider>');
  }
  return ctx;
}
