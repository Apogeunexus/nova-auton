'use client';

import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

export function AuthLayout({ children }: Props) {
  return (
    <main className="lg2-root" role="main">
      <span className="lg2-root__glow lg2-root__glow--a" aria-hidden />
      <span className="lg2-root__glow lg2-root__glow--b" aria-hidden />
      <div className="lg2-root__content">{children}</div>
    </main>
  );
}

export default AuthLayout;
