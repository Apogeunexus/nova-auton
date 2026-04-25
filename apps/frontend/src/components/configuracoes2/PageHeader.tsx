'use client';

import { motion } from 'framer-motion';
import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { heroScaleIn } from '@/components/home2/motion';

interface PageHeaderProps {
  medicoName?: string;
  medicoEmail?: string;
  avatarUrl?: string | null;
  subtitle?: string;
}

function getInitials(name: string | undefined, fallback: string | undefined): string {
  const source = (name || fallback || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function PageHeader({ medicoName, medicoEmail, avatarUrl, subtitle }: PageHeaderProps) {
  const router = useRouter();
  const { signOut } = useAuth() as any;

  const handleLogout = async () => {
    try {
      await signOut?.();
      router.push('/auth/signin');
    } catch {
      /* noop */
    }
  };

  return (
    <motion.header className="cfg2-header" variants={heroScaleIn} initial="hidden" animate="show">
      <div className="cfg2-header__avatar">
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt={medicoName || 'Avatar'} />
        ) : (
          <span>{getInitials(medicoName, medicoEmail)}</span>
        )}
      </div>
      <div className="cfg2-header__text">
        <h1 className="cfg2-header__title">{medicoName || 'Minha conta'}</h1>
        <p className="cfg2-header__subtitle">
          {subtitle || 'Gerencie seu perfil, preferências e integrações'}
        </p>
      </div>
      <div className="cfg2-header__actions">
        <button
          type="button"
          className="cfg2-btn cfg2-btn--ghost cfg2-btn--sm"
          onClick={handleLogout}
          aria-label="Sair da conta"
        >
          <LogOut size={14} />
          Sair
        </button>
      </div>
    </motion.header>
  );
}
