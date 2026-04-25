'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname, useRouter } from 'next/navigation';
import { motion, LayoutGroup } from 'framer-motion';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Eye, EyeOff, LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { NAV_ITEMS } from '@/lib/nav/routes';
import { useShell } from './ShellContext';
import { RailItem } from './RailItem';
import { AdminDisclosure } from './AdminDisclosure';

const LEGACY_STORAGE_KEY = 'auton:rail:showV1';

export function Rail() {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();
  const { railPinned, togglePin, isAdmin, isClinicAdmin } = useShell();

  const isAllowed = (item: typeof NAV_ITEMS[number]) => {
    if (!item.roles || item.roles.length === 0) return true;
    if (item.roles.includes('admin') && isAdmin) return true;
    if (item.roles.includes('clinica_admin') && isClinicAdmin) return true;
    return false;
  };
  const primaryV1 = NAV_ITEMS.filter(
    (i) => i.section === 'primary' && i.generation !== 'v2' && isAllowed(i),
  );
  const primaryV2 = NAV_ITEMS.filter(
    (i) => i.section === 'primary' && i.generation === 'v2' && isAllowed(i),
  );
  const collapsed = !railPinned;

  // Visibilidade das telas v1 — ocultas por padrão. Persiste em localStorage.
  const [showV1, setShowV1] = useState(false);
  useEffect(() => {
    try {
      setShowV1(window.localStorage.getItem(LEGACY_STORAGE_KEY) === '1');
    } catch {
      /* SSR / storage indisponível */
    }
  }, []);
  const toggleV1 = () => {
    setShowV1((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(LEGACY_STORAGE_KEY, next ? '1' : '0');
      } catch {
        /* noop */
      }
      return next;
    });
  };

  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut();
      router.push('/auth-2/signin');
    } catch (e) {
      console.error('Erro ao fazer logout', e);
      setLoggingOut(false);
    }
  };

  useEffect(() => {
    if (!logoutConfirmOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loggingOut) setLogoutConfirmOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [logoutConfirmOpen, loggingOut]);

  // Portal: renderiza a Rail direto em document.body — garante que nenhum
  // ancestral com transform/filter/contain quebre o position: fixed.
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setPortalTarget(typeof document !== 'undefined' ? document.body : null);
  }, []);

  const content = (
    <aside
      className={`h2-rail ${collapsed ? 'is-collapsed' : 'is-expanded'}`}
      aria-label="Navegação principal"
    >
      <div className="h2-rail__logo-wrap">
        <div className="h2-rail__logo" aria-label="AUTON Health">
          <Image src="/auton-isologo.png" alt="Auton" width={32} height={32} priority />
          {!collapsed && (
            <span className="h2-rail__wordmark">
              <strong>Auton</strong> Health
            </span>
          )}
          {!collapsed ? (
            <button
              type="button"
              onClick={toggleV1}
              className="h2-rail__legacy-toggle"
              aria-label={showV1 ? 'Ocultar telas originais' : 'Mostrar telas originais'}
              aria-pressed={showV1}
              title={showV1 ? 'Ocultar telas originais' : 'Mostrar telas originais'}
            >
              {showV1 ? <EyeOff size={12} /> : <Eye size={12} />}
            </button>
          ) : null}
        </div>
      </div>

      <button
        type="button"
        className={`h2-rail__peek ${collapsed ? 'is-expand' : 'is-collapse'}`}
        onClick={togglePin}
        aria-label={collapsed ? 'Expandir navegação' : 'Recolher navegação'}
        aria-expanded={!collapsed}
        aria-keyshortcuts={collapsed ? ']' : '['}
        title={collapsed ? 'Expandir menu' : 'Recolher menu'}
      >
        <span className="h2-rail__peek-icon" aria-hidden>
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </span>
      </button>

      <nav className="h2-rail__nav" role="menubar" aria-orientation="vertical">
        <LayoutGroup id="h2-rail-indicator">
          {showV1 && primaryV1.map((item) => {
            const active = pathname === item.href || pathname?.startsWith(item.href + '/');
            return (
              <RailItem
                key={item.id}
                id={item.id}
                label={item.label}
                href={item.href}
                Icon={item.icon}
                active={!!active}
                collapsed={collapsed}
                shortcut={item.shortcutLabel}
              />
            );
          })}

          {primaryV2.length > 0 && (
            <div className="h2-rail__group">
              {showV1 ? <div className="h2-rail__divider" aria-hidden /> : null}
              {showV1 ? <div className="h2-rail__section-label">2.0</div> : null}
              {primaryV2.map((item) => {
                const active = pathname === item.href || pathname?.startsWith(item.href + '/');
                return (
                  <RailItem
                    key={item.id}
                    id={item.id}
                    label={item.label}
                    href={item.href}
                    Icon={item.icon}
                    active={!!active}
                    collapsed={collapsed}
                    shortcut={item.shortcutLabel}
                  />
                );
              })}
            </div>
          )}
        </LayoutGroup>

        <AdminDisclosure collapsed={collapsed} isAdmin={isAdmin} isClinicAdmin={isClinicAdmin} />
      </nav>

      <div className="h2-rail__bottom">
        <button
          type="button"
          className={`h2-rail__item ${collapsed ? 'is-collapsed' : ''}`}
          onClick={() => setLogoutConfirmOpen(true)}
          aria-label="Sair"
          title={collapsed ? 'Sair' : undefined}
        >
          <span className="h2-rail__icon" aria-hidden>
            <LogOut size={collapsed ? 22 : 20} />
          </span>
          <span className="h2-rail__label">Sair</span>
        </button>
      </div>
    </aside>
  );

  if (!portalTarget) return null;

  return (
    <>
      {createPortal(content, portalTarget)}
      {logoutConfirmOpen && createPortal(
        <div
          className="h2-logout-confirm-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && !loggingOut) setLogoutConfirmOpen(false);
          }}
        >
          <div
            className="h2-logout-confirm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="h2-rail-logout-title"
          >
            <div className="h2-logout-confirm__icon" aria-hidden>
              <LogOut size={22} />
            </div>
            <h3 id="h2-rail-logout-title" className="h2-logout-confirm__title">
              Encerrar sessão?
            </h3>
            <p className="h2-logout-confirm__desc">
              Você será desconectado e precisará entrar novamente para acessar a plataforma.
            </p>
            <div className="h2-logout-confirm__actions">
              <button
                type="button"
                className="h2-logout-confirm__btn h2-logout-confirm__btn--ghost"
                onClick={() => setLogoutConfirmOpen(false)}
                disabled={loggingOut}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="h2-logout-confirm__btn h2-logout-confirm__btn--danger"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                <LogOut size={14} />
                {loggingOut ? 'Saindo…' : 'Encerrar sessão'}
              </button>
            </div>
          </div>
        </div>,
        portalTarget,
      )}
    </>
  );
}
