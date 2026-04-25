'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { InlineSearch } from './InlineSearch';
import { NovaConsultaButton } from './NovaConsultaButton';
import { NotificationsBell } from './NotificationsBell';
import { HelpMenu } from './HelpMenu';
import { UserMenu } from './UserMenu';

export function TopBar() {
  // Portal para document.body — evita que transform/filter de páginas filhas
  // quebrem o position: fixed.
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setPortalTarget(typeof document !== 'undefined' ? document.body : null);
  }, []);

  const content = (
    <header className="h2-topbar" role="banner">
      {process.env.NEXT_PUBLIC_ENV === 'homolog' && (
        <>
          <span className="h2-topbar__homolog-border" aria-hidden />
          <span className="h2-topbar__homolog-chip">HOMOLOG</span>
        </>
      )}
      <div className="h2-topbar__left" />
      <div className="h2-topbar__center">
        <InlineSearch />
      </div>
      <div className="h2-topbar__right">
        <NovaConsultaButton />
        <NotificationsBell />
        <HelpMenu />
        <UserMenu />
      </div>
    </header>
  );

  return portalTarget ? createPortal(content, portalTarget) : null;
}
