'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useShell } from './ShellContext';
import { NAV_ITEMS, PRIMARY_ACTION } from '@/lib/nav/routes';

function isEditableTarget(e: KeyboardEvent): boolean {
  const t = e.target as HTMLElement | null;
  if (!t) return false;
  const tag = t.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    (t as HTMLElement).isContentEditable
  );
}

export function useKeyboardShortcuts() {
  const router = useRouter();
  const { openPalette, togglePin, paletteOpen } = useShell();

  useEffect(() => {
    let gPressed = false;
    let gTimer: ReturnType<typeof setTimeout> | null = null;

    function resetG() {
      gPressed = false;
      if (gTimer) {
        clearTimeout(gTimer);
        gTimer = null;
      }
    }

    function handleKey(e: KeyboardEvent) {
      // Palette shortcut even when focus is in inputs
      const mod = e.metaKey || e.ctrlKey;
      if (mod && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        openPalette();
        return;
      }

      // `/` opens palette unless focus is on an input
      if (e.key === '/' && !mod && !isEditableTarget(e)) {
        e.preventDefault();
        openPalette();
        return;
      }

      if (paletteOpen) return;
      if (isEditableTarget(e)) return;
      if (mod || e.altKey) return;

      // N — Nova consulta
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        router.push(PRIMARY_ACTION.href);
        return;
      }

      // [ / ] toggle rail pin
      if (e.key === '[' || e.key === ']') {
        e.preventDefault();
        togglePin();
        return;
      }

      // G + letter combos
      if (e.key === 'g' || e.key === 'G') {
        gPressed = true;
        gTimer = setTimeout(resetG, 1200);
        return;
      }

      if (gPressed) {
        const letter = e.key.toLowerCase();
        const match = NAV_ITEMS.find((i) => i.shortcut === `g ${letter}`);
        if (match) {
          e.preventDefault();
          router.push(match.href);
        }
        resetG();
      }
    }

    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      resetG();
    };
  }, [router, openPalette, togglePin, paletteOpen]);
}
