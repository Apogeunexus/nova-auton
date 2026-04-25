'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';

const NAV_LINKS = [
  { id: 'para-quem', label: 'Para quem' },
  { id: 'solucoes', label: 'Soluções' },
  { id: 'metodo', label: 'Método' },
  { id: 'planos', label: 'Planos' },
  { id: 'garantia', label: 'Garantia' },
];

export default function LandingNav() {
  const [hidden, setHidden] = useState(false);
  const [activeId, setActiveId] = useState<string>('top');
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Hide on scroll-down, show on scroll-up
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 200 && y > lastY);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-spy via IntersectionObserver
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
    );
    NAV_LINKS.concat([{ id: 'top', label: '' }]).forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Close drawer on resize to desktop
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setDrawerOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <>
      <header className={`land2-nav${hidden ? ' is-hidden' : ''}`}>
        <div className="land2-container land2-nav__inner">
          <Link href="#top" className="land2-nav__brand" aria-label="Auton Health — voltar ao topo">
            <Image
              src="/auton-isologo.png"
              alt=""
              width={28}
              height={28}
              className="land2-nav__brand-logo"
              priority
              unoptimized
              aria-hidden
            />
            <span className="land2-nav__brand-text">Auton Health</span>
          </Link>

          <nav className="land2-nav__links" aria-label="Navegação principal">
            {NAV_LINKS.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                className={`land2-nav__link${activeId === l.id ? ' is-active' : ''}`}
              >
                {l.label}
              </a>
            ))}
          </nav>

          <a
            href="/auth-2/signin"
            className="land2-nav__cta land2-btn--slide"
            style={{ marginLeft: 'auto' }}
          >
            <span className="land2-btn__label">Entrar</span>
            <ArrowRight size={14} className="land2-btn__icon" />
          </a>

          <button
            type="button"
            className="land2-nav__hamburger"
            aria-expanded={drawerOpen}
            aria-controls="land2-nav-drawer"
            aria-label={drawerOpen ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setDrawerOpen((v) => !v)}
          >
            {drawerOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {drawerOpen && (
        <div id="land2-nav-drawer" className="land2-nav__drawer" role="dialog" aria-modal="true">
          {NAV_LINKS.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              className="land2-nav__drawer-link"
              onClick={() => setDrawerOpen(false)}
            >
              {l.label}
            </a>
          ))}
          <a
            href="/auth-2/signin"
            className="land2-btn land2-btn--primary land2-btn--block"
            onClick={() => setDrawerOpen(false)}
            style={{ marginTop: '1.5rem' }}
          >
            Entrar <ArrowRight size={16} />
          </a>
        </div>
      )}
    </>
  );
}
