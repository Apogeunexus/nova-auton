'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUp } from 'lucide-react';

export default function BackToTop() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const handleClick = () => {
    // Try .c2d-page first
    const page = document.querySelector('.c2d-page') as HTMLElement | null;
    if (page && page.scrollTop > 0) {
      page.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    // Try main-content
    const main = document.querySelector('.main-content') as HTMLElement | null;
    if (main && main.scrollTop > 0) {
      main.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    // Fallback: window
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!mounted) return null;

  return createPortal(
    <button
      onClick={handleClick}
      aria-label="Voltar ao topo"
      className="c2d-back-to-top"
    >
      <ArrowUp size={12} />
      Voltar ao topo
    </button>,
    document.body
  );
}
