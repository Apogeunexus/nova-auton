'use client';

import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Camera, Upload, Plus, Trash2, ZoomIn, X, Image, ChevronDown } from 'lucide-react';

type Position = 'frente' | 'costas' | 'direita' | 'esquerda';

const POSITIONS: { id: Position; label: string }[] = [
  { id: 'frente', label: 'Frente' },
  { id: 'costas', label: 'Costas' },
  { id: 'direita', label: 'Direita' },
  { id: 'esquerda', label: 'Esquerda' },
];

export default function EvolucaoFotograficaTab({ patientId }: { patientId: string }) {
  const mockSvg = (text: string, bg: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="300" height="400" fill="${bg}"/><text x="150" y="200" text-anchor="middle" fill="white" font-size="16" font-family="sans-serif">${text}</text></svg>`)}`;

  const [photos, setPhotos] = useState<Record<Position, { src: string; date: string }[]>>({
    frente: [
      { src: mockSvg('Frente - Semana 1', '#1e3a5f'), date: '01/01/2026' },
      { src: mockSvg('Frente - Semana 4', '#2d4a6f'), date: '28/01/2026' },
      { src: mockSvg('Frente - Semana 8', '#3b5998'), date: '25/02/2026' },
      { src: mockSvg('Frente - Semana 12', '#4a6fa5'), date: '25/03/2026' },
    ],
    costas: [
      { src: mockSvg('Costas - Semana 1', '#16a34a'), date: '01/01/2026' },
      { src: mockSvg('Costas - Semana 4', '#22c55e'), date: '28/01/2026' },
      { src: mockSvg('Costas - Semana 8', '#4ade80'), date: '25/02/2026' },
    ],
    direita: [
      { src: mockSvg('Direita - Semana 1', '#b45309'), date: '01/01/2026' },
      { src: mockSvg('Direita - Semana 8', '#d97706'), date: '25/02/2026' },
    ],
    esquerda: [],
  });
  const [expandedPos, setExpandedPos] = useState<Position | null>(null);
  const [uploadTarget, setUploadTarget] = useState<Position | null>(null);
  const [viewPhoto, setViewPhoto] = useState<{ src: string; pos: string; date: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (viewPhoto) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [viewPhoto]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadTarget) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const date = new Date().toLocaleDateString('pt-BR');
      setPhotos(prev => ({ ...prev, [uploadTarget]: [...prev[uploadTarget], { src: reader.result as string, date }] }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
    setUploadTarget(null);
  };

  const triggerUpload = (pos: Position) => {
    setUploadTarget(pos);
    setTimeout(() => fileRef.current?.click(), 50);
  };

  const removePhoto = (pos: Position, idx: number) => {
    setPhotos(prev => ({ ...prev, [pos]: prev[pos].filter((_, i) => i !== idx) }));
  };

  const totalPhotos = Object.values(photos).reduce((s, arr) => s + arr.length, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: '.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--text-secondary)', marginBottom: '.25rem' }}>Evolução Fotográfica</div>
          <span style={{ fontSize: '.75rem', color: 'var(--text-secondary)' }}>{totalPhotos} foto(s) em {POSITIONS.length} posições</span>
        </div>
      </div>

      {/* Position Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
        {POSITIONS.map(pos => {
          const posPhotos = photos[pos.id];
          const isExpanded = expandedPos === pos.id;

          return (
            <div key={pos.id} className="det-card" style={{ padding: 0, overflow: 'hidden', transition: 'box-shadow .2s ease' }}>
              {/* Card Header — clickable */}
              <div
                onClick={() => setExpandedPos(isExpanded ? null : pos.id)}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '1rem 1.25rem', cursor: 'pointer', userSelect: 'none',
                  transition: 'background .15s ease',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--hover-bg, rgba(0,0,0,.02))')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                  <div className="antro-header-icon" style={{ width: 36, height: 36 }}>
                    <Camera size={16} />
                  </div>
                  <div>
                    <span style={{ fontSize: '.9375rem', fontWeight: 600, color: 'var(--text-primary)' }}>{pos.label}</span>
                    <span style={{ fontSize: '.75rem', color: 'var(--text-secondary)', marginLeft: '.5rem' }}>
                      {posPhotos.length} {posPhotos.length === 1 ? 'foto' : 'fotos'}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                  <button
                    className="det-btn det-btn-primary det-btn-sm"
                    onClick={(e) => { e.stopPropagation(); triggerUpload(pos.id); }}
                  >
                    <Plus size={13} /> Foto
                  </button>
                  <ChevronDown size={16} style={{ color: 'var(--text-secondary)', transition: 'transform .25s ease', transform: isExpanded ? 'rotate(180deg)' : 'none' }} />
                </div>
              </div>

              {/* Expanded content */}
              {isExpanded && (
                <div style={{ padding: '0 1.25rem 1.25rem', borderTop: '1px solid var(--border-color)' }}>
                  {posPhotos.length === 0 ? (
                    <div
                      onClick={() => triggerUpload(pos.id)}
                      style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        gap: '.5rem', padding: '2rem 1rem', marginTop: '1rem',
                        border: '2px dashed var(--border-color)', borderRadius: '.75rem',
                        cursor: 'pointer', transition: 'all .2s ease', background: 'var(--bg-primary)',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary-color)'; e.currentTarget.style.background = 'rgba(30,58,95,.03)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.background = 'var(--bg-primary)'; }}
                    >
                      <Image size={24} style={{ color: 'var(--text-secondary)', opacity: .4 }} />
                      <span style={{ fontSize: '.8125rem', color: 'var(--text-secondary)' }}>Clique para enviar a primeira foto</span>
                    </div>
                  ) : (
                    <div style={{ marginTop: '1rem' }}>
                      {/* Timeline grid */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '.75rem' }}>
                        {posPhotos.map((photo, i) => (
                          <div key={i} style={{ position: 'relative', aspectRatio: '3/4', borderRadius: '.625rem', overflow: 'hidden', border: '1px solid var(--border-color)', cursor: 'pointer', transition: 'transform .2s ease' }}
                            onClick={() => setViewPhoto({ src: photo.src, pos: pos.label, date: photo.date })}
                            onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.03)')}
                            onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
                          >
                            <img src={photo.src} alt={`${pos.label} ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            {/* Hover overlay */}
                            <div style={{
                              position: 'absolute', inset: 0, background: 'rgba(0,0,0,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                              opacity: 0, transition: 'opacity .2s ease', gap: '.5rem',
                            }}
                              onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                              onMouseLeave={e => (e.currentTarget.style.opacity = '0')}
                            >
                              <ZoomIn size={18} style={{ color: '#fff' }} />
                              <button
                                onClick={(ev) => { ev.stopPropagation(); removePhoto(pos.id, i); }}
                                style={{ background: 'rgba(239,68,68,.8)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                              >
                                <Trash2 size={13} style={{ color: '#fff' }} />
                              </button>
                            </div>
                            {/* Date label */}
                            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '4px 6px', background: 'rgba(0,0,0,.55)', fontSize: '.625rem', color: '#fff', textAlign: 'center' }}>
                              {photo.date}
                            </div>
                          </div>
                        ))}
                        {/* Add more */}
                        <div
                          onClick={() => triggerUpload(pos.id)}
                          style={{
                            aspectRatio: '3/4', borderRadius: '.625rem', border: '2px dashed var(--border-color)',
                            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                            gap: '.25rem', cursor: 'pointer', transition: 'border-color .2s ease', background: 'var(--bg-primary)',
                          }}
                          onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--primary-color)')}
                          onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border-color)')}
                        >
                          <Plus size={18} style={{ color: 'var(--text-secondary)', opacity: .5 }} />
                          <span style={{ fontSize: '.625rem', color: 'var(--text-secondary)' }}>Adicionar</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} style={{ display: 'none' }} />

      {/* Lightbox */}
      {viewPhoto && createPortal(
        <div className="portal-overlay" onClick={() => setViewPhoto(null)}>
          <div style={{ position: 'relative', maxWidth: '600px', maxHeight: '85vh' }} onClick={e => e.stopPropagation()}>
            <img src={viewPhoto.src} alt="Evolução" style={{ width: '100%', height: 'auto', maxHeight: '80vh', objectFit: 'contain', borderRadius: '1rem' }} />
            <div style={{ position: 'absolute', bottom: '1rem', left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,.7)', color: '#fff', padding: '6px 14px', borderRadius: '100px', fontSize: '.75rem', fontWeight: 500, whiteSpace: 'nowrap' }}>
              {viewPhoto.pos} &middot; {viewPhoto.date}
            </div>
            <button onClick={() => setViewPhoto(null)} style={{ position: 'absolute', top: '.5rem', right: '.5rem', width: 32, height: 32, borderRadius: '50%', border: 'none', background: 'rgba(0,0,0,.6)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <X size={16} />
            </button>
          </div>
        </div>,
      document.body)}
    </div>
  );
}
