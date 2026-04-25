'use client';

import { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { ShellProvider, useShell } from './ShellContext';
import { Rail } from './Rail';
import { TopBar } from './TopBar';
import { CommandPalette } from './CommandPalette';
import { MobileBottomBar } from './MobileBottomBar';
import { SkipToContentLink } from './SkipToContentLink';
import { useKeyboardShortcuts } from './useKeyboardShortcuts';
import { useAppearancePreferences } from '@/hooks/useAppearancePreferences';
import './tokens.css';
import './shell.css';

function AppShellInner({ children, minimal }: { children: ReactNode; minimal?: boolean }) {
  const { railPinned, isMobile } = useShell();

  // Enable keyboard shortcuts globally once the shell is mounted.
  useKeyboardShortcuts();

  // Hidrata density + reduced motion em todas as rotas autenticadas.
  // Aplica classes `.is-compact` / `.is-reduced-motion` em <html>.
  const { reducedMotion } = useAppearancePreferences();

  const shellContent = minimal ? (
    <div className="h2-shell h2-shell--minimal">
      <SkipToContentLink />
      <main id="main-content" tabIndex={-1} className="h2-shell__content h2-shell__content--minimal">
        {children}
      </main>
      <CommandPalette />
    </div>
  ) : (
    <div
      className={`h2-shell ${railPinned ? 'is-rail-pinned' : 'is-rail-collapsed'} ${isMobile ? 'is-mobile' : ''}`}
    >
      <SkipToContentLink />
      {!isMobile && <Rail />}
      <div className="h2-shell__main">
        <TopBar />
        <main id="main-content" tabIndex={-1} className="h2-shell__content">
          {children}
        </main>
      </div>
      {isMobile && <MobileBottomBar />}
      <CommandPalette />
    </div>
  );

  // MotionConfig.reducedMotion:
  //   'always' → força todos os componentes motion.* a pular animações
  //   'user'   → respeita o prefers-reduced-motion do SO (comportamento default)
  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      {shellContent}
    </MotionConfig>
  );
}

export function AppShell({ children, minimal }: { children: ReactNode; minimal?: boolean }) {
  return (
    <ShellProvider>
      <AppShellInner minimal={minimal}>{children}</AppShellInner>
    </ShellProvider>
  );
}
