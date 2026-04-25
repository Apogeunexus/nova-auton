'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Settings, User } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { APP_VERSION } from '@/lib/version';
import { ThemeSegmentedControl } from './ThemeSegmentedControl';

interface MedicoRow {
  name?: string | null;
  profile_pic?: string | null;
}

export function UserMenu() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [medico, setMedico] = useState<MedicoRow | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!user?.id) return;
      try {
        const { data } = await supabase
          .from('medicos')
          .select('name, profile_pic')
          .eq('user_auth', user.id)
          .maybeSingle();
        if (!cancelled) setMedico(data ?? null);
      } catch {
        /* ignore */
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const email = user?.email ?? '';
  const displayName = medico?.name || user?.user_metadata?.name || email.split('@')[0] || 'Usuário';
  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut();
      router.push('/auth-2/signin');
    } catch (e) {
      console.error('Erro ao sair', e);
      setLoggingOut(false);
    }
  };

  const openLogoutConfirm = () => {
    setOpen(false);
    setLogoutConfirmOpen(true);
  };

  // Esc fecha o confirm
  useEffect(() => {
    if (!logoutConfirmOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loggingOut) setLogoutConfirmOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [logoutConfirmOpen, loggingOut]);

  return (
    <div ref={ref} className="h2-user-wrap">
      <button
        type="button"
        className="h2-user-trigger"
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Abrir menu do usuário ${displayName}`}
      >
        <span className="h2-user-trigger__avatar" aria-hidden>
          {medico?.profile_pic ? (
            <Image
              src={medico.profile_pic}
              alt=""
              width={36}
              height={36}
              className="h2-user-trigger__img"
              unoptimized
            />
          ) : initials ? (
            initials
          ) : (
            <User size={16} />
          )}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="h2-flyout h2-flyout--user"
          >
            <header className="h2-user-menu__header">
              <span className="h2-user-menu__avatar">
                {medico?.profile_pic ? (
                  <Image src={medico.profile_pic} alt="" width={40} height={40} unoptimized />
                ) : (
                  initials
                )}
              </span>
              <div className="h2-user-menu__meta">
                <span className="h2-user-menu__name">{displayName}</span>
                <span className="h2-user-menu__email">{email}</span>
              </div>
            </header>

            <Link
              href="/configuracoes-2/conta"
              role="menuitem"
              className="h2-flyout__menu-item"
              onClick={() => setOpen(false)}
            >
              <Settings size={16} aria-hidden />
              Configurações
            </Link>

            <div className="h2-flyout__divider" role="separator" />
            <ThemeSegmentedControl />
            <div className="h2-flyout__divider" role="separator" />

            <button
              type="button"
              role="menuitem"
              className="h2-flyout__menu-item is-danger"
              onClick={openLogoutConfirm}
            >
              <LogOut size={16} aria-hidden />
              Sair
            </button>

            <div
              className="h2-user-menu__version"
              aria-label={`Versão da plataforma ${APP_VERSION}`}
            >
              <span className="h2-user-menu__version-dot" aria-hidden />
              <span>Versão v{APP_VERSION}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirm logout — portal p/ não sofrer stacking context do wrap */}
      {logoutConfirmOpen && typeof document !== 'undefined' && createPortal(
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
            aria-labelledby="h2-logout-confirm-title"
          >
            <div className="h2-logout-confirm__icon" aria-hidden>
              <LogOut size={22} />
            </div>
            <h3 id="h2-logout-confirm-title" className="h2-logout-confirm__title">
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
        document.body,
      )}
    </div>
  );
}
