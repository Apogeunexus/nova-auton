'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowLeft, Star, Clock, MapPin, Search, ChevronRight, Award, Stethoscope, User as UserIcon, Check } from 'lucide-react';
import { ESPECIALIDADES, SPECIALTY_COLORS } from '@/lib/specialties';
import { MOCK_PROFISSIONAIS, getInitials, getAvatarColor, formatPreco, getDisponibilidadeResumo } from '@/lib/mock-rede-apoio';
import type { ProfissionalRedeApoio } from '@/lib/mock-rede-apoio';

interface Props {
  open: boolean;
  onClose: () => void;
  patientName?: string;
}

export default function RedeApoioModal({ open, onClose, patientName }: Props) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedEspecialidade, setSelectedEspecialidade] = useState('');
  const [selectedProfissional, setSelectedProfissional] = useState<ProfissionalRedeApoio | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [motivo, setMotivo] = useState('');
  const [quemPaga, setQuemPaga] = useState<'profissional' | 'paciente' | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  if (!open) return null;

  const handleClose = () => {
    setStep(1);
    setSelectedEspecialidade('');
    setSelectedProfissional(null);
    setSearchTerm('');
    setMotivo('');
    setQuemPaga(null);
    setSending(false);
    setSent(false);
    onClose();
  };

  const handleSelectEspecialidade = (esp: string) => {
    setSelectedEspecialidade(esp);
    setStep(2);
  };

  const handleSelectProfissional = (prof: ProfissionalRedeApoio) => {
    setSelectedProfissional(prof);
    setStep(3);
  };

  const handleEncaminhar = async () => {
    setSending(true);
    await new Promise(r => setTimeout(r, 1200));
    setSending(false);
    setSent(true);
  };

  // Filter professionals by selected specialty
  const profissionais = MOCK_PROFISSIONAIS.filter(p => p.especialidade === selectedEspecialidade && p.ativo);

  // Top 3 by price (simulating rating)
  const sorted = [...profissionais].sort((a, b) => b.preco_consulta - a.preco_consulta);
  const top3 = sorted.slice(0, 3);
  const others = sorted.slice(3);

  // Filter by search
  const filterBySearch = (list: ProfissionalRedeApoio[]) =>
    searchTerm ? list.filter(p => p.nome.toLowerCase().includes(searchTerm.toLowerCase())) : list;

  const filteredTop3 = filterBySearch(top3);
  const filteredOthers = filterBySearch(others);

  // Filter specialties by search on step 1
  const filteredEspecialidades = searchTerm
    ? ESPECIALIDADES.filter(e => e.toLowerCase().includes(searchTerm.toLowerCase()))
    : ESPECIALIDADES;

  const espColor = SPECIALTY_COLORS[selectedEspecialidade] || { bg: '#F3F4F6', text: '#4B5563' };

  const modalContent = (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 99999,
      background: 'rgba(0,0,0,.4)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '16px',
    }} onClick={handleClose}>
      <div
        onClick={e => e.stopPropagation()}
        className="c2d-rede-modal"
        style={{
          background: '#fff', borderRadius: '1rem', width: '100%', maxWidth: 560,
          maxHeight: '85vh', display: 'flex', flexDirection: 'column',
          boxShadow: '0 24px 64px rgba(0,0,0,.2)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--c2-border, #e5e7eb)',
          display: 'flex', alignItems: 'center', gap: '.75rem',
        }}>
          {step > 1 && !sent && (
            <button
              onClick={() => { setStep(s => Math.max(1, s - 1) as 1 | 2 | 3); setSearchTerm(''); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--c2-text-muted, #64748b)', display: 'flex', padding: '4px' }}
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: 'var(--c2-text, #1e293b)' }}>
              {step === 1 && 'Rede de Apoio'}
              {step === 2 && selectedEspecialidade}
              {step === 3 && 'Encaminhar Paciente'}
            </h3>
            <p style={{ margin: 0, fontSize: '.75rem', color: 'var(--c2-text-muted, #64748b)' }}>
              {step === 1 && 'Selecione a especialidade'}
              {step === 2 && `${profissionais.length} profissionais disponíveis`}
              {step === 3 && selectedProfissional?.nome}
            </p>
          </div>
          {/* Step indicators */}
          <div style={{ display: 'flex', gap: '4px', marginRight: '.5rem' }}>
            {[1, 2, 3].map(s => (
              <div key={s} style={{
                width: s === step ? 20 : 8, height: 8, borderRadius: 4,
                background: s <= step ? 'var(--c2-primary, #1e3a5f)' : 'var(--c2-border, #e5e7eb)',
                transition: 'all .3s ease',
              }} />
            ))}
          </div>
          <button onClick={handleClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--c2-text-muted, #64748b)', display: 'flex', padding: '4px' }}>
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflow: 'auto', padding: '1rem 1.5rem' }}>

          {/* ── Step 1: Choose Specialty ── */}
          {step === 1 && (
            <div>
              <div style={{ position: 'relative', marginBottom: '1rem' }}>
                <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--c2-text-muted, #64748b)' }} />
                <input
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Buscar especialidade..."
                  className="c2d-rede-modal__search"
                  style={{ width: '100%', padding: '.625rem .75rem .625rem 2.25rem', border: '1px solid var(--c2-border, #e5e7eb)', borderRadius: 'var(--c2-radius-sm, 0.5rem)', fontSize: '.875rem', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '.5rem' }}>
                {filteredEspecialidades.map(esp => {
                  const color = SPECIALTY_COLORS[esp] || { bg: '#F3F4F6', text: '#4B5563' };
                  const count = MOCK_PROFISSIONAIS.filter(p => p.especialidade === esp && p.ativo).length;
                  return (
                    <button
                      key={esp}
                      onClick={() => handleSelectEspecialidade(esp)}
                      className="c2d-rede-modal__card"
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '.75rem 1rem', border: '1px solid var(--c2-border, #e5e7eb)',
                        borderRadius: '.625rem', background: 'var(--c2-surface, #fff)', cursor: 'pointer',
                        transition: 'all .2s ease', textAlign: 'left',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = color.bg; e.currentTarget.style.borderColor = color.text + '40'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'var(--c2-surface, #fff)'; e.currentTarget.style.borderColor = 'var(--c2-border, #e5e7eb)'; }}
                    >
                      <div>
                        <div style={{ fontSize: '.8125rem', fontWeight: 600, color: 'var(--c2-text, #1e293b)' }}>{esp}</div>
                        <div style={{ fontSize: '.6875rem', color: 'var(--c2-text-muted, #64748b)' }}>{count} profissionais</div>
                      </div>
                      <ChevronRight size={14} style={{ color: 'var(--c2-text-muted, #64748b)', flexShrink: 0 }} />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Step 2: Choose Professional ── */}
          {step === 2 && (
            <div>
              <div style={{ position: 'relative', marginBottom: '1rem' }}>
                <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--c2-text-muted, #64748b)' }} />
                <input
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Buscar profissional..."
                  className="c2d-rede-modal__search"
                  style={{ width: '100%', padding: '.625rem .75rem .625rem 2.25rem', border: '1px solid var(--c2-border, #e5e7eb)', borderRadius: 'var(--c2-radius-sm, 0.5rem)', fontSize: '.875rem', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              {/* Top 3 */}
              {filteredTop3.length > 0 && (
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.375rem', marginBottom: '.625rem' }}>
                    <Award size={14} style={{ color: '#d97706' }} />
                    <span style={{ fontSize: '.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.5px', color: '#d97706' }}>Top Recomendados</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
                    {filteredTop3.map((prof, idx) => (
                      <ProfCard key={prof.id} prof={prof} rank={idx + 1} espColor={espColor} onClick={() => handleSelectProfissional(prof)} />
                    ))}
                  </div>
                </div>
              )}

              {/* Others */}
              {filteredOthers.length > 0 && (
                <div>
                  <div style={{ fontSize: '.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--c2-text-muted, #64748b)', marginBottom: '.625rem' }}>
                    Outros Profissionais
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
                    {filteredOthers.map(prof => (
                      <ProfCard key={prof.id} prof={prof} espColor={espColor} onClick={() => handleSelectProfissional(prof)} />
                    ))}
                  </div>
                </div>
              )}

              {filteredTop3.length === 0 && filteredOthers.length === 0 && (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--c2-text-muted, #64748b)', fontSize: '.875rem' }}>
                  Nenhum profissional encontrado
                </div>
              )}
            </div>
          )}

          {/* ── Step 3: Confirm Referral ── */}
          {step === 3 && selectedProfissional && !sent && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Professional summary */}
              <div className="c2d-rede-modal__summary" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: espColor.bg, borderRadius: '.75rem' }}>
                <div style={{
                  width: 48, height: 48, borderRadius: '50%', flexShrink: 0,
                  background: getAvatarColor(selectedProfissional.nome),
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontSize: '.875rem', fontWeight: 700,
                }}>
                  {getInitials(selectedProfissional.nome)}
                </div>
                <div>
                  <div style={{ fontSize: '.9375rem', fontWeight: 700, color: 'var(--c2-text, #1e293b)' }}>{selectedProfissional.nome}</div>
                  <div style={{ fontSize: '.75rem', color: 'var(--c2-text-muted, #64748b)' }}>{selectedProfissional.especialidade} · {selectedProfissional.crm}</div>
                  <div className="c2d-rede-modal__price" style={{ fontSize: '.75rem', color: espColor.text, fontWeight: 600 }}>{formatPreco(selectedProfissional.preco_consulta)}</div>
                </div>
              </div>

              {/* Patient */}
              {patientName && (
                <div>
                  <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--c2-text-muted, #64748b)', marginBottom: '4px' }}>Paciente</div>
                  <div style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--c2-text, #1e293b)' }}>{patientName}</div>
                </div>
              )}

              {/* Quem arca com os custos */}
              <div>
                <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--c2-text-muted, #64748b)', marginBottom: '8px' }}>Quem arca com os custos *</div>
                <div className="c2d-rede-modal__payer-grid">
                  {([
                    { key: 'profissional' as const, icon: Stethoscope, title: 'Profissional', desc: 'Você paga a consulta' },
                    { key: 'paciente' as const, icon: UserIcon, title: 'Paciente', desc: 'O paciente paga a consulta' },
                  ]).map((opt) => {
                    const Icon = opt.icon;
                    const selected = quemPaga === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setQuemPaga(opt.key)}
                        className={`c2d-rede-modal__payer${selected ? ' is-selected' : ''}`}
                      >
                        <span className="c2d-rede-modal__payer-icon">
                          <Icon size={18} />
                        </span>
                        <span className="c2d-rede-modal__payer-text">
                          <span className="c2d-rede-modal__payer-title">{opt.title}</span>
                          <span className="c2d-rede-modal__payer-desc">{opt.desc}</span>
                        </span>
                        {selected && (
                          <span className="c2d-rede-modal__payer-check" aria-hidden>
                            <Check size={12} strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Motivo */}
              <div>
                <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--c2-text-muted, #64748b)', marginBottom: '4px' }}>Motivo do Encaminhamento *</div>
                <textarea
                  value={motivo}
                  onChange={e => setMotivo(e.target.value)}
                  placeholder="Descreva o motivo do encaminhamento..."
                  rows={3}
                  style={{ width: '100%', padding: '.625rem', border: '1px solid var(--c2-border, #e5e7eb)', borderRadius: 'var(--c2-radius-sm, 0.5rem)', fontSize: '.875rem', resize: 'vertical', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              <button
                onClick={handleEncaminhar}
                disabled={!motivo.trim() || !quemPaga || sending}
                className="c2-btn c2-btn-primary"
                style={{ width: '100%', padding: '.75rem', fontSize: '.875rem', opacity: (!motivo.trim() || !quemPaga) ? .5 : 1, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                {sending ? 'Enviando encaminhamento...' : 'Encaminhar Paciente'}
              </button>
            </div>
          )}

          {/* ── Success ── */}
          {sent && (
            <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(34,197,94,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: '#16a34a' }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
              </div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--c2-text, #1e293b)', margin: '0 0 .5rem' }}>Encaminhamento Enviado</h3>
              <p style={{ fontSize: '.875rem', color: 'var(--c2-text-muted, #64748b)', margin: '0 0 1.5rem', lineHeight: 1.5 }}>
                O encaminhamento para <strong>{selectedProfissional?.nome}</strong> foi enviado com sucesso.
                {patientName && <> O paciente <strong>{patientName}</strong> será notificado.</>}
              </p>
              <button onClick={handleClose} className="c2-btn c2-btn-secondary" style={{ padding: '.625rem 1.5rem' }}>
                Fechar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return modalContent;
  return createPortal(modalContent, document.body);
}

// ── Professional Card ─────────────────────────────────
function ProfCard({ prof, rank, espColor, onClick }: { prof: ProfissionalRedeApoio; rank?: number; espColor: { bg: string; text: string }; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="c2d-rede-modal__card"
      style={{
        display: 'flex', alignItems: 'center', gap: '.75rem',
        padding: '.75rem 1rem', border: '1px solid var(--c2-border, #e5e7eb)',
        borderRadius: '.625rem', background: 'var(--c2-surface, #fff)', cursor: 'pointer',
        transition: 'all .2s ease', position: 'relative',
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = espColor.text + '40'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,.06)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--c2-border, #e5e7eb)'; e.currentTarget.style.boxShadow = 'none'; }}
    >
      {/* Rank badge */}
      {rank && (
        <div style={{
          position: 'absolute', top: -6, left: -6,
          width: 22, height: 22, borderRadius: '50%',
          background: rank === 1 ? '#d97706' : rank === 2 ? '#9ca3af' : '#b45309',
          color: '#fff', fontSize: '.625rem', fontWeight: 700,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 2px 4px rgba(0,0,0,.15)',
        }}>
          {rank}
        </div>
      )}

      {/* Avatar */}
      <div style={{
        width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
        background: getAvatarColor(prof.nome),
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#fff', fontSize: '.75rem', fontWeight: 700,
      }}>
        {getInitials(prof.nome)}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--c2-text, #1e293b)' }}>{prof.nome}</div>
        <div style={{ fontSize: '.6875rem', color: 'var(--c2-text-muted, #64748b)' }}>{prof.crm}</div>
        <div style={{ fontSize: '.6875rem', color: 'var(--c2-text-muted, #64748b)', display: 'flex', alignItems: 'center', gap: '.25rem' }}>
          <Clock size={10} /> {getDisponibilidadeResumo(prof.disponibilidade)}
        </div>
      </div>

      {/* Price */}
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div className="c2d-rede-modal__price" style={{ fontSize: '.8125rem', fontWeight: 700, color: espColor.text }}>{formatPreco(prof.preco_consulta)}</div>
      </div>

      <ChevronRight size={14} style={{ color: 'var(--c2-text-muted, #64748b)', flexShrink: 0 }} />
    </div>
  );
}
