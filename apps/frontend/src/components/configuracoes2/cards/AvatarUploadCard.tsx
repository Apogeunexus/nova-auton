'use client';

import { Camera } from 'lucide-react';

interface AvatarUploadCardProps {
  name?: string;
  email?: string;
  avatarUrl?: string | null;
  onPick: () => void;
  uploading?: boolean;
}

function getInitials(name?: string, fallback?: string): string {
  const source = (name || fallback || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function AvatarUploadCard({ name, email, avatarUrl, onPick, uploading }: AvatarUploadCardProps) {
  return (
    <div className="cfg2-avatar-upload-card">
      <button
        type="button"
        className="cfg2-avatar-upload-card__circle"
        onClick={onPick}
        aria-label="Trocar foto de perfil"
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt={name || 'Foto de perfil'} />
        ) : (
          <span className="cfg2-avatar-upload-card__placeholder">
            {getInitials(name, email)}
          </span>
        )}
        <span className="cfg2-avatar-upload-card__overlay" aria-hidden>
          <Camera size={22} />
          <span>{uploading ? 'Enviando...' : 'Trocar foto'}</span>
        </span>
      </button>
      <div>
        <div className="cfg2-avatar-upload-card__label">Foto de perfil</div>
        <div className="cfg2-avatar-upload-card__hint">
          JPG, PNG ou WEBP · Máx. 5MB
        </div>
      </div>
    </div>
  );
}
