'use client';

import { useRef } from 'react';
import { Upload, Trash2, ImageIcon } from 'lucide-react';

interface LogoUploadCardProps {
  logoUrl?: string | null;
  onUpload: (file: File) => Promise<void>;
  onRemove?: () => Promise<void>;
  uploading?: boolean;
}

export function LogoUploadCard({ logoUrl, onUpload, onRemove, uploading }: LogoUploadCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Validação de tipo e tamanho (500KB)
    if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      alert('Formato inválido. Use JPG ou PNG.');
      return;
    }
    if (file.size > 500 * 1024) {
      alert('O arquivo deve ter no máximo 500KB.');
      return;
    }
    await onUpload(file);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="cfg2-logo-upload-card">
      <div>
        <div className="cfg2-avatar-upload-card__label">Logo para prescrições</div>
        <div className="cfg2-avatar-upload-card__hint" style={{ textAlign: 'left' }}>
          Aparece no cabeçalho de receitas e documentos. Fundo transparente recomendado.
        </div>
      </div>
      <button
        type="button"
        className={`cfg2-logo-upload-card__dropzone${logoUrl ? ' cfg2-logo-upload-card__dropzone--filled' : ''}`}
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        aria-label={logoUrl ? 'Alterar logo' : 'Enviar logo'}
      >
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt="Logo atual" />
        ) : (
          <span className="cfg2-logo-upload-card__empty">
            <Upload size={20} />
            <span>{uploading ? 'Enviando...' : 'Clique para enviar'}</span>
            <span style={{ fontSize: '0.6875rem', opacity: 0.7 }}>JPG ou PNG · Máx. 500KB</span>
          </span>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/jpg"
        onChange={handleFile}
        className="hidden"
        style={{ display: 'none' }}
      />
      {logoUrl && (
        <div className="cfg2-logo-upload-card__meta">
          <span className="cfg2-logo-upload-card__filename">
            <ImageIcon size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
            Logo atual
          </span>
          {onRemove && (
            <button
              type="button"
              className="cfg2-btn cfg2-btn--danger cfg2-btn--sm"
              onClick={() => onRemove()}
              disabled={uploading}
            >
              <Trash2 size={12} />
              Remover
            </button>
          )}
        </div>
      )}
    </div>
  );
}
