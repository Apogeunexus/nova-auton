'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Calendar, Video, Building2, Clock,
  FileText, Stethoscope, FlaskConical, TrendingUp, Lightbulb, Construction,
  CheckCircle, Lock, Cake, Weight, Ruler, Droplet, User as UserIcon,
  MapPin, Briefcase, Target, ChevronDown, Upload, Plus, Loader2, HeartHandshake, FileDown, AlertCircle, Check, X as XIcon, ExternalLink, Share2, Sparkles
} from 'lucide-react';
import { gatewayClient } from '@/lib/gatewayClient';
import { useConsultation } from '../hooks/useConsultation';
import AnamneseSection from './sections/AnamneseSection';
import DiagnosticoSection from './sections/DiagnosticoSection';
import SolucaoSelector from './sections/SolucaoSelector';
import ExamesSection from './sections/ExamesSection';
import type { ExamesSectionHandle } from './sections/ExamesSection';
import EvolucaoSection from './sections/EvolucaoSection';
import RedeApoioModal from '../components/RedeApoioModal';
import { RejectionModal } from '@/components/rede-apoio/RejectionModal';
import { ShareCommunityModal } from '../components/share-community';
import PublishChangesModal from './components/PublishChangesModal';
import UnpublishedBadge from './components/UnpublishedBadge';
import { ProtocolChangesProvider, useProtocolChanges, EtapaKey } from '../context/ProtocolChangesContext';
import { formatDateTime, formatDuration, mapConsultationType, mapStatus, statusColor, getConsultationStep } from '../utils/formatters';
import type { SectionType } from '../types';
import '../consultas2.css';
import './detalhes.css';

// ── Step-by-step workflow (sequential, must complete in order) ──
const STEPS = [
  { id: 'anamnese' as const, label: 'Análise', icon: FileText, desc: 'Histórico e dados clínicos', color: 'rgba(231,194,212,.3)', iconColor: '#c06090' },
  { id: 'diagnostico' as const, label: 'Diagnóstico', icon: Stethoscope, desc: 'Análise e diagnóstico', color: 'rgba(163,218,194,.3)', iconColor: '#2d8b60' },
  { id: 'solucoes' as const, label: 'Soluções', icon: Lightbulb, desc: 'Planos terapêuticos', color: 'rgba(146,189,246,.3)', iconColor: '#3b6ec4' },
];

// ── Utility tools (always accessible, independent) ──
const TOOLS = [
  { id: 'exames' as const, label: 'Exames Laboratoriais', icon: FlaskConical, desc: 'Upload de PDFs, pedidos e interpretação', variant: 'exames' as const },
  { id: 'evolucao' as const, label: 'Evolução do Paciente', icon: TrendingUp, desc: 'Métricas, acompanhamento e progresso', variant: 'evolucao' as const },
];

// ── Placeholder ──────────────────────────────────────
function SectionPlaceholder({ label }: { label: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4rem 2rem', gap: '1rem', textAlign: 'center', background: 'var(--c2-surface)', border: '1px solid var(--c2-border)', borderRadius: 'var(--c2-radius)' }}>
      <Construction size={32} style={{ color: 'var(--c2-text-muted)' }} />
      <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--c2-text)', margin: 0 }}>{label}</h3>
      <p style={{ fontSize: '.875rem', color: 'var(--c2-text-muted)', margin: 0, maxWidth: 360 }}>Esta seção será implementada nas próximas etapas.</p>
    </div>
  );
}

// ── Main Content ─────────────────────────────────────
function DetailsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const consultaId = searchParams?.get('consulta_id') ?? '';
  const referralId = searchParams?.get('referral_id') ?? '';
  const isReferralPreview = !!referralId;
  const { consultation, patientData, loading, error } = useConsultation(consultaId || null);
  const [activeSection, setActiveSection] = useState<SectionType>(null);
  const [patientInfoOpen, setPatientInfoOpen] = useState(false);
  const [concluding, setConcluding] = useState(false);
  const [referralActionLoading, setReferralActionLoading] = useState<'aceito' | 'recusado' | null>(null);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const examesRef = useRef<ExamesSectionHandle>(null);

  const [isCompleted, setIsCompleted] = useState(false);
  const [redeApoioOpen, setRedeApoioOpen] = useState(false);
  const [shareCommunityOpen, setShareCommunityOpen] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);

  // Anamnese inicial — verifica se foi preenchida
  const [anamnesePreenchida, setAnamnesePreenchida] = useState<boolean | null>(null);
  const [anamneseWarningOpen, setAnamneseWarningOpen] = useState(false);
  const [anamneseActionFeedback, setAnamneseActionFeedback] = useState<'sent' | 'copied' | null>(null);

  useEffect(() => {
    if (!consultation?.patient_id) return;
    gatewayClient.get(`/patients/${consultation.patient_id}`).then((res: Record<string, unknown>) => {
      const patient = (res as { patient?: { anamnese?: { status?: string } } }).patient;
      setAnamnesePreenchida(patient?.anamnese?.status === 'preenchida');
    }).catch(() => setAnamnesePreenchida(null));
  }, [consultation?.patient_id]);

  const handleAdvanceSection = (target: SectionType) => {
    if (anamnesePreenchida !== true) {
      setAnamneseActionFeedback(null);
      setAnamneseWarningOpen(true);
    } else {
      setActiveSection(target);
    }
  };

  const anamneseLink = typeof window !== 'undefined' && consultation?.patient_id
    ? `${window.location.origin}/anamnese-inicial?paciente=${consultation.patient_id}`
    : '';

  const handleSendAnamnese = () => {
    // Mock: em produção, chama gateway p/ disparar e-mail/WhatsApp ao paciente.
    setAnamneseActionFeedback('sent');
    window.setTimeout(() => setAnamneseActionFeedback(null), 2200);
  };

  const handleCopyAnamneseLink = async () => {
    if (!anamneseLink) return;
    try {
      await navigator.clipboard.writeText(anamneseLink);
      setAnamneseActionFeedback('copied');
      window.setTimeout(() => setAnamneseActionFeedback(null), 2200);
    } catch {
      // fallback silencioso — clipboard pode estar bloqueada
    }
  };

  const handleConcluir = async () => {
    if (!consultaId || concluding) return;
    if (!confirm('Deseja concluir esta consulta? O status será alterado para "Concluída".')) return;
    setConcluding(true);
    try {
      await gatewayClient.patch(`/consultations/${consultaId}`, { status: 'COMPLETED' });
      setIsCompleted(true);
    } catch {
      alert('Erro ao concluir consulta. Tente novamente.');
    } finally {
      setConcluding(false);
    }
  };

  const handleReferralDecision = async (
    decision: 'aceito' | 'recusado',
    motivoRejeicao?: string,
    detalhesRejeicao?: string,
  ) => {
    if (referralActionLoading) return;
    if (decision === 'aceito' && !confirm('Aceitar este encaminhamento?')) return;
    setReferralActionLoading(decision);
    // Mock: persist decision via localStorage so the list page can reflect it.
    try {
      const key = 'rede-apoio-referral-decisions';
      const current = JSON.parse(localStorage.getItem(key) || '{}');
      current[referralId] = {
        status: decision,
        ...(motivoRejeicao ? { motivo: motivoRejeicao } : {}),
        ...(detalhesRejeicao ? { detalhes: detalhesRejeicao } : {}),
      };
      localStorage.setItem(key, JSON.stringify(current));
    } catch {}
    setTimeout(() => {
      router.push(`/rede-apoio/encaminhamentos?tab=recebidos&decided=${decision}`);
    }, 300);
  };

  // Determine current step — uses same hash as list page for consistency
  const effectiveStatus = isCompleted ? 'COMPLETED' : (consultation?.status || '');
  const currentStep = consultaId ? getConsultationStep(consultaId, effectiveStatus) : 2;

  if (loading) {
    return (
      <div className="c2d-page">
        <div className="c2-loading"><div className="c2-spinner" /><span style={{ fontSize: '.875rem', color: 'var(--c2-text-muted)' }}>Carregando consulta...</span></div>
      </div>
    );
  }

  if (error || !consultation) {
    return (
      <div className="c2d-page">
        <Link href="/consultas-2" className="c2d-back"><ArrowLeft size={16} /> Voltar</Link>
        <div className="c2-empty">
          <h4>{error || 'Consulta não encontrada'}</h4>
          <Link href="/consultas-2" className="c2-btn c2-btn-primary"><ArrowLeft size={14} /> Voltar à lista</Link>
        </div>
      </div>
    );
  }

  const c = consultation;
  const initials = (c.patient_name || '?').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  // ── Patient info derived from the cadastro-anamnese payload ─────
  const calcAge = (birth?: string): string => {
    if (!birth) return '—';
    const d = new Date(birth);
    if (isNaN(d.getTime())) return '—';
    const now = new Date();
    let age = now.getFullYear() - d.getFullYear();
    const m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
    return `${age} anos`;
  };
  const fmtGenero = (g?: string): string => {
    if (!g) return '—';
    const v = g.toLowerCase();
    if (v.startsWith('m')) return 'Masculino';
    if (v.startsWith('f')) return 'Feminino';
    return g;
  };
  const fmtWeight = (w?: string): string => (w ? `${w} kg` : '—');
  const fmtHeight = (h?: string): string => {
    if (!h) return '—';
    const n = parseFloat(h);
    if (isNaN(n)) return h;
    return n > 10 ? `${n} cm` : `${n} m`;
  };
  const patientInfo = [
    { icon: <Cake size={16} />,     label: 'Idade',          value: calcAge(patientData?.data_nascimento) },
    { icon: <Weight size={16} />,   label: 'Peso',           value: fmtWeight(patientData?.peso_atual) },
    { icon: <Ruler size={16} />,    label: 'Altura',         value: fmtHeight(patientData?.altura) },
    { icon: <Droplet size={16} />,  label: 'Tipo sanguíneo', value: patientData?.tipo_saguineo || patientData?.tipo_sanguineo || 'O+' },
    { icon: <UserIcon size={16} />, label: 'Gênero',         value: fmtGenero(patientData?.genero) },
    { icon: <Target size={16} />,   label: 'Objetivo',       value: patientData?.objetivo_principal || '—' },
  ];

  // Render active section
  const renderSection = () => {
    switch (activeSection) {
      case 'ANAMNESE': return <AnamneseSection consultaId={consultaId} patientId={c.patient_id} />;
      case 'DIAGNOSTICO': return <DiagnosticoSection consultaId={consultaId} />;
      case 'SOLUCOES': return <SolucaoSelector consultaId={consultaId} />;
      case 'EXAMES': return <ExamesSection ref={examesRef} consultaId={consultaId} patientName={c.patient_name} />;
      case 'EVOLUCAO': return <EvolucaoSection consultaId={consultaId} patientId={c.patient_id} />;
      default: return null;
    }
  };

  return (
    <ProtocolChangesProvider isCompleted={effectiveStatus === 'COMPLETED'} readOnly={isReferralPreview}>
    <div className="c2d-page" style={isReferralPreview ? { paddingBottom: 160 } : undefined}>
      {/* Back */}
      <Link href="/consultas-2" className="c2d-back"><ArrowLeft size={16} /> Voltar à lista de consultas</Link>

      {/* Patient Header — clicável para expandir dados clínicos */}
      <div
        className={`c2d-header ${patientInfoOpen ? 'open' : ''}`}
        onClick={() => setPatientInfoOpen(v => !v)}
        role="button"
        tabIndex={0}
        aria-expanded={patientInfoOpen}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPatientInfoOpen(v => !v); } }}
      >
        <div className="c2d-header-top">
          <div className="c2d-header-info">
            <div className="c2d-header-avatar">
              <div className="c2d-header-avatar-placeholder">{initials}</div>
            </div>
            <div>
              <h1 className="c2d-patient-name">{c.patient_name}</h1>
              <div className="c2d-meta">
                {c.patients?.email && <span>{c.patients.email}</span>}
                {c.patients?.phone && <><span className="c2d-meta-sep" /><span>{c.patients.phone}</span></>}
              </div>
            </div>
          </div>
          <div className="c2d-header-right">
            {c.patient_id && (
              <Link
                href={`/pacientes-2/detalhes?id=${c.patient_id}`}
                onClick={(e) => e.stopPropagation()}
                className="c2d-view-patient-link"
              >
                <ExternalLink size={13} /> Ver detalhes do paciente
              </Link>
            )}
            <span className={`c2-badge ${statusColor(c.status)}`}>{mapStatus(c.status)}</span>
            <span className="c2d-header-chevron" aria-hidden="true">
              <ChevronDown size={18} />
            </span>
          </div>
        </div>

        {/* Patient info grid — dados clínicos do cadastro-anamnese */}
        <div className="c2d-patient-grid">
          {patientInfo.map((item, i) => (
            <div key={i} className="c2d-patient-cell">
              <div className="c2d-patient-cell-icon">{item.icon}</div>
              <div className="c2d-patient-cell-text">
                <div className="c2d-patient-cell-label">{item.label}</div>
                <div className="c2d-patient-cell-value">{item.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Info tabs — hang from bottom of header, expand on hover to reveal value */}
        <div className="c2d-tabs">
          <div className="c2d-tab">
            <div className="c2d-tab-head">
              <span className="c2d-tab-icon"><Calendar size={14} /></span>
              <span className="c2d-tab-label">Data / Hora</span>
            </div>
            <div className="c2d-tab-value">{formatDateTime(c.created_at)}</div>
          </div>
          <div className="c2d-tab">
            <div className="c2d-tab-head">
              <span className="c2d-tab-icon">
                {c.consultation_type === 'TELEMEDICINA' ? <Video size={14} /> : <Building2 size={14} />}
              </span>
              <span className="c2d-tab-label">Tipo</span>
            </div>
            <div className="c2d-tab-value">{mapConsultationType(c.consultation_type)}</div>
          </div>
          <div className="c2d-tab">
            <div className="c2d-tab-head">
              <span className="c2d-tab-icon"><Clock size={14} /></span>
              <span className="c2d-tab-label">Duração</span>
            </div>
            <div className="c2d-tab-value">{formatDuration(c.duration)}</div>
          </div>
        </div>
      </div>

      {/* Section Cards or Active Section */}
      {activeSection ? (
        <div className="c2d-section-content">
          <div className="c2d-section-header">
            <button className="c2-btn c2-btn-secondary c2-btn-sm" onClick={() => setActiveSection(null)}>
              <ArrowLeft size={14} /> Voltar ao resumo
            </button>
            <h2 className="c2d-section-name">
              {[...STEPS, ...TOOLS].find(s => s.id.toUpperCase() === activeSection)?.label || activeSection}
            </h2>
            {/* Personalizar anamnese — aparece nas seções de Análise e Diagnóstico */}
            {(activeSection === 'ANAMNESE' || activeSection === 'DIAGNOSTICO') && !isReferralPreview && (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event(
                  activeSection === 'ANAMNESE'
                    ? 'anamnese:open-customizer'
                    : 'diagnostico:open-customizer',
                ))}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: 0,
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--c2-text-muted)',
                  fontSize: '.8125rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  transition: 'color .15s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--c2-primary)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--c2-text-muted)'; }}
              >
                <Sparkles size={13} /> Personalizar anamnese
              </button>
            )}
            {/* Action buttons — todos agrupados à direita */}
            <div className="c2d-section-actions">
              {!isReferralPreview && (
                <button
                  onClick={() => setShareCommunityOpen(true)}
                  className="c2-btn c2-btn-sm"
                  style={{
                    background: 'rgba(99,102,241,.06)', color: '#6366f1',
                    border: '1px solid rgba(99,102,241,.2)',
                  }}
                >
                  <Share2 size={13} /> Comunidade
                </button>
              )}
              <button
                onClick={() => setRedeApoioOpen(true)}
                className="c2-btn c2-btn-sm"
                style={{
                  background: 'rgba(34,197,94,.06)', color: '#16a34a',
                  border: '1px solid rgba(34,197,94,.2)',
                }}
              >
                <HeartHandshake size={13} /> Rede de Apoio
              </button>
              {!isReferralPreview && activeSection === 'ANAMNESE' && (
                <button className="c2-btn c2-btn-primary c2-btn-sm" onClick={() => handleAdvanceSection('DIAGNOSTICO')}>
                  Avançar para Diagnóstico <ArrowLeft size={13} style={{ transform: 'rotate(180deg)' }} />
                </button>
              )}
              {!isReferralPreview && activeSection === 'DIAGNOSTICO' && (
                <button className="c2-btn c2-btn-primary c2-btn-sm" onClick={() => handleAdvanceSection('SOLUCOES')}>
                  Avançar para Soluções <ArrowLeft size={13} style={{ transform: 'rotate(180deg)' }} />
                </button>
              )}
              {!isReferralPreview && activeSection === 'SOLUCOES' && (
                <button className="c2-btn c2-btn-secondary c2-btn-sm">
                  <FileDown size={13} /> Exportar Todas (DOCX)
                </button>
              )}
              {!isReferralPreview && activeSection === 'SOLUCOES' && effectiveStatus !== 'COMPLETED' && (
                <button
                  className="c2-btn c2-btn-sm"
                  onClick={handleConcluir}
                  disabled={concluding}
                  style={{ background: '#16a34a', borderColor: '#16a34a', color: '#fff' }}
                >
                  {concluding ? <Loader2 size={13} style={{ animation: 'c2-spin .8s linear infinite' }} /> : <CheckCircle size={13} />}
                  {concluding ? ' Concluindo...' : ' Concluir Protocolo'}
                </button>
              )}
              {activeSection === 'SOLUCOES' && effectiveStatus === 'COMPLETED' && (
                <span className="c2-badge" style={{ background: 'rgba(34,197,94,.1)', color: '#16a34a', fontSize: '.75rem', fontWeight: 700, padding: '6px 14px' }}>
                  <CheckCircle size={13} /> Consulta Concluída
                </span>
              )}
              {!isReferralPreview && activeSection === 'EXAMES' && (
                <>
                  <button className="c2-btn c2-btn-secondary c2-btn-sm" onClick={() => examesRef.current?.triggerPedido()}>
                    <FileText size={13} /> Pedir Exame
                  </button>
                  <button className="c2-btn c2-btn-primary c2-btn-sm" onClick={() => examesRef.current?.triggerUpload()}>
                    <Upload size={13} /> Anexar Resultado
                  </button>
                </>
              )}
            </div>
          </div>
          {isReferralPreview ? (
            <fieldset
              disabled
              style={{ border: 0, padding: 0, margin: 0, minInlineSize: 'auto' }}
            >
              {renderSection()}
            </fieldset>
          ) : (
            renderSection()
          )}
        </div>
      ) : (
        <>
          {/* Publish update banner — só aparece no resumo quando há alterações em protocolo concluído */}
          {!isReferralPreview && <PublishUpdateBanner onOpenModal={() => setPublishModalOpen(true)} />}

          {/* ── Ações rápidas + Fluxo ── */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.5rem', paddingTop: '1rem', marginBottom: '.75rem' }}>
            {!isReferralPreview && (
              <button
                onClick={() => setShareCommunityOpen(true)}
                className="c2-btn c2-btn-sm"
                style={{
                  background: 'rgba(99,102,241,.06)', color: '#6366f1',
                  border: '1px solid rgba(99,102,241,.2)',
                }}
              >
                <Share2 size={13} /> Comunidade
              </button>
            )}
            <button
              onClick={() => setRedeApoioOpen(true)}
              className="c2-btn c2-btn-sm"
              style={{
                background: 'rgba(34,197,94,.06)', color: '#16a34a',
                border: '1px solid rgba(34,197,94,.2)',
              }}
            >
              <HeartHandshake size={13} /> Rede de Apoio
            </button>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--c2-text-muted)', marginBottom: '.75rem' }}>
              Fluxo da Consulta
            </div>
            <div className="c2d-steps">
              {STEPS.map((step, i) => {
                const Icon = step.icon;
                const isUnlocked = i <= currentStep;
                const isActive = i === currentStep;
                const isDone = i < currentStep;
                return (
                  <div key={step.id} style={{ display: 'flex', alignItems: 'stretch', flex: 1 }}>
                    <div
                      onClick={() => isUnlocked && setActiveSection(step.id.toUpperCase() as SectionType)}
                      className={
                        'c2d-flow-step' +
                        (isActive ? ' is-active' : '') +
                        (isDone ? ' is-done' : '') +
                        (!isUnlocked ? ' is-locked' : '')
                      }
                    >
                      {/* Step number */}
                      <div className="c2d-flow-step__num">
                        {isDone ? <CheckCircle size={18} /> : i + 1}
                      </div>

                      {/* Content */}
                      <div className="c2d-flow-step__body">
                        <div className="c2d-flow-step__title">{step.label}</div>
                        <div className="c2d-flow-step__desc">{step.desc}</div>
                        {isActive && (
                          <div className="c2d-flow-step__cta">
                            Clique para acessar <ArrowLeft size={12} style={{ transform: 'rotate(180deg)' }} />
                          </div>
                        )}
                        {isDone && (
                          <div className="c2d-flow-step__cta c2d-flow-step__cta--done">
                            Clique para visualizar
                          </div>
                        )}
                      </div>

                      {/* Unpublished changes badge */}
                      <StepUnpublishedDot stepId={step.id} />

                      {/* Status indicator */}
                      <div className="c2d-flow-step__status">
                        {isDone && <CheckCircle size={18} className="c2d-flow-step__status-done" />}
                        {isActive && <span className="c2d-flow-step__status-pill">Atual</span>}
                        {!isUnlocked && <Lock size={16} className="c2d-flow-step__status-lock" />}
                      </div>
                    </div>

                    {/* Connector line */}
                    {i < STEPS.length - 1 && (
                      <div className="c2d-flow-connector">
                        <div className={i < currentStep ? 'c2d-flow-connector__line is-done' : 'c2d-flow-connector__line'} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Utility Tools ── */}
          <div>
            <div style={{ fontSize: '.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--c2-text-muted)', marginBottom: '.75rem' }}>
              Ferramentas
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '.75rem' }}>
              {TOOLS.map(tool => {
                const Icon = tool.icon;
                return (
                  <div
                    key={tool.id}
                    className="c2d-tool-card"
                    onClick={() => setActiveSection(tool.id.toUpperCase() as SectionType)}
                  >
                    <div className={`c2d-tool-icon c2d-tool-icon--${tool.variant}`}>
                      <Icon size={20} />
                    </div>
                    <div>
                      <div className="c2d-tool-label">{tool.label}</div>
                      <div className="c2d-tool-desc">{tool.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Rede de Apoio Modal */}
      <RedeApoioModal open={redeApoioOpen} onClose={() => setRedeApoioOpen(false)} patientName={consultation?.patient_name} />

      {/* Compartilhar na Comunidade Modal */}
      <ShareCommunityModal
        open={shareCommunityOpen}
        onClose={() => setShareCommunityOpen(false)}
        consultaId={consultaId}
        patientName={c.patient_name}
        patientData={patientData ? { birth_date: (patientData as Record<string, string>).birth_date, gender: (patientData as Record<string, string>).gender } : null}
        onSuccess={() => {
          setShareCommunityOpen(false);
        }}
      />

      {/* Publish Changes Modal */}
      <PublishChangesModal open={publishModalOpen} onClose={() => setPublishModalOpen(false)} />

      {/* Modal aviso anamnese não preenchida — via portal */}
      {anamneseWarningOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="c2d-anam-warn-overlay"
          onClick={() => setAnamneseWarningOpen(false)}
        >
          <div
            className="c2d-anam-warn"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="c2d-anam-warn__body">
              <div className="c2d-anam-warn__icon" aria-hidden>
                <AlertCircle size={24} />
              </div>
              <h3 className="c2d-anam-warn__title">
                Anamnese inicial não preenchida
              </h3>
              <p className="c2d-anam-warn__desc">
                {c.patient_name
                  ? <><strong>{c.patient_name}</strong> ainda não preencheu a anamnese inicial.</>
                  : 'O paciente ainda não preencheu a anamnese inicial.'}
                {' '}Isso prejudica diretamente a qualidade dos resultados. Envie a anamnese para concluir essa etapa antes de avançar.
              </p>
            </div>

            <div className="c2d-anam-warn__actions">
              <button
                type="button"
                className="c2d-anam-warn__btn c2d-anam-warn__btn--primary"
                onClick={handleSendAnamnese}
                disabled={anamneseActionFeedback === 'sent'}
              >
                {anamneseActionFeedback === 'sent'
                  ? <><Check size={14} /> Enviado</>
                  : <>Enviar anamnese{c.patient_name ? ` para ${c.patient_name.split(' ')[0]}` : ''}</>}
              </button>
              <button
                type="button"
                className="c2d-anam-warn__btn c2d-anam-warn__btn--secondary"
                onClick={handleCopyAnamneseLink}
                disabled={!anamneseLink || anamneseActionFeedback === 'copied'}
              >
                {anamneseActionFeedback === 'copied'
                  ? <><Check size={14} /> Link copiado</>
                  : <><ExternalLink size={14} /> Copiar link da anamnese</>}
              </button>
              <button
                type="button"
                className="c2d-anam-warn__btn c2d-anam-warn__btn--ghost"
                onClick={() => setAnamneseWarningOpen(false)}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {/* Floating Publish Button */}
      <ProtocolPublishBar onOpenModal={() => setPublishModalOpen(true)} />

      {/* Floating referral decision bar — visible only when previewing a referral */}
      {isReferralPreview && (
        <div
          style={{
            position: 'fixed',
            bottom: 80,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '.75rem',
            padding: '.625rem .75rem',
            background: '#fff',
            border: '1px solid var(--c2-border, #e5e7eb)',
            borderRadius: 100,
            boxShadow: '0 8px 32px rgba(0,0,0,.15)',
            zIndex: 9999,
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--c2-text-muted, #64748b)', padding: '0 .5rem' }}>
            Decida sobre este encaminhamento:
          </span>
          <button
            onClick={() => setShowRejectionModal(true)}
            disabled={!!referralActionLoading}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '.5rem 1rem',
              border: '1px solid #fecaca',
              borderRadius: 100,
              background: '#fff',
              color: '#dc2626',
              fontSize: 13, fontWeight: 600,
              cursor: referralActionLoading ? 'not-allowed' : 'pointer',
              opacity: referralActionLoading === 'aceito' ? .5 : 1,
              transition: 'all .15s',
            }}
            onMouseEnter={e => { if (!referralActionLoading) { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.borderColor = '#dc2626'; } }}
            onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#fecaca'; }}
          >
            {referralActionLoading === 'recusado' ? <Loader2 size={14} style={{ animation: 'c2-spin .8s linear infinite' }} /> : <XIcon size={14} />}
            Recusar
          </button>
          <button
            onClick={() => handleReferralDecision('aceito')}
            disabled={!!referralActionLoading}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '.5rem 1rem',
              border: 'none',
              borderRadius: 100,
              background: '#16a34a',
              color: '#fff',
              fontSize: 13, fontWeight: 600,
              cursor: referralActionLoading ? 'not-allowed' : 'pointer',
              opacity: referralActionLoading === 'recusado' ? .5 : 1,
              transition: 'all .15s',
              boxShadow: '0 2px 8px rgba(22,163,74,.25)',
            }}
            onMouseEnter={e => { if (!referralActionLoading) e.currentTarget.style.background = '#15803d'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#16a34a'; }}
          >
            {referralActionLoading === 'aceito' ? <Loader2 size={14} style={{ animation: 'c2-spin .8s linear infinite' }} /> : <Check size={14} />}
            Aceitar
          </button>
        </div>
      )}

      {showRejectionModal && (
        <RejectionModal
          pacienteNome={c.patient_name}
          onClose={() => setShowRejectionModal(false)}
          onConfirm={(motivo, detalhes) => {
            setShowRejectionModal(false);
            handleReferralDecision('recusado', motivo, detalhes);
          }}
        />
      )}
    </div>
    </ProtocolChangesProvider>
  );
}

// ── Step Unpublished Dot ─────────────────────────────
function StepUnpublishedDot({ stepId }: { stepId: string }) {
  const { hasChanges } = useProtocolChanges();
  const solucoesEtapas: EtapaKey[] = ['mentalidade', 'alimentacao', 'suplementacao', 'atividade_fisica'];

  let dirty = false;
  if (stepId === 'anamnese') dirty = hasChanges('anamnese');
  else if (stepId === 'diagnostico') dirty = hasChanges('diagnostico');
  else if (stepId === 'solucoes') dirty = solucoesEtapas.some(e => hasChanges(e));

  if (!dirty) return null;

  return (
    <div style={{ marginRight: 10, flexShrink: 0 }}>
      <UnpublishedBadge variant="dot" />
    </div>
  );
}

// ── Floating Publish Bar ──────────────────────────────
function PublishUpdateBanner({ onOpenModal }: { onOpenModal: () => void }) {
  const { readOnly, totalChangesCount } = useProtocolChanges();

  if (readOnly || totalChangesCount === 0) return null;

  return (
    <div
      style={{
        marginTop: '1.25rem',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '14px 18px',
        borderRadius: 12,
        background: 'linear-gradient(90deg, rgba(245,158,11,.08), rgba(245,158,11,.02))',
        border: '1px solid #fde68a',
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          background: 'rgba(245,158,11,.15)',
          color: '#d97706',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <AlertCircle size={20} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '.9375rem', fontWeight: 700, color: '#1e293b', lineHeight: 1.2 }}>
          {totalChangesCount} {totalChangesCount === 1 ? 'alteração pendente' : 'alterações pendentes'} no protocolo
        </div>
        <div style={{ fontSize: '.8125rem', color: '#64748b', marginTop: 3 }}>
          Revise e publique para atualizar o protocolo do paciente.
        </div>
      </div>
      <button
        onClick={onOpenModal}
        style={{
          padding: '.625rem 1.125rem',
          border: 'none',
          borderRadius: 10,
          background: '#16a34a',
          color: '#fff',
          fontSize: '.875rem',
          fontWeight: 700,
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          boxShadow: '0 4px 12px rgba(22,163,74,.3)',
          flexShrink: 0,
        }}
      >
        <CheckCircle size={15} /> Publicar atualização
      </button>
    </div>
  );
}

function ProtocolPublishBar({ onOpenModal }: { onOpenModal: () => void }) {
  const { readOnly, totalChangesCount } = useProtocolChanges();

  if (readOnly || totalChangesCount === 0) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: 24,
      right: 24,
      zIndex: 9998,
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '.75rem 1.25rem',
      borderRadius: 14,
      background: '#fff',
      border: '1px solid #fde68a',
      boxShadow: '0 12px 40px rgba(245,158,11,.25)',
      animation: 'c2d-fadeUp .25s ease',
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: '50%',
        background: 'rgba(245,158,11,.12)', color: '#d97706',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <AlertCircle size={18} />
      </div>
      <div>
        <div style={{ fontSize: '.8125rem', fontWeight: 700, color: '#1e293b', lineHeight: 1.2 }}>
          {totalChangesCount} {totalChangesCount === 1 ? 'alteração pendente' : 'alterações pendentes'}
        </div>
        <div style={{ fontSize: '.6875rem', color: '#64748b', marginTop: 2 }}>
          Publique para atualizar o protocolo
        </div>
      </div>
      <button
        onClick={onOpenModal}
        style={{
          padding: '.5rem 1rem', border: 'none',
          borderRadius: 10, background: '#16a34a', color: '#fff',
          fontSize: '.8125rem', fontWeight: 700, cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', gap: 6,
          boxShadow: '0 4px 12px rgba(22,163,74,.3)',
        }}
      >
        <CheckCircle size={14} /> Publicar
      </button>
    </div>
  );
}

// ── Page Export ───────────────────────────────────────
export default function ConsultaDetalhesPage() {
  return (
    <Suspense fallback={
      <div className="c2d-page"><div className="c2-loading"><div className="c2-spinner" /><span style={{ fontSize: '.875rem', color: 'var(--c2-text-muted)' }}>Carregando...</span></div></div>
    }>
      <DetailsContent />
    </Suspense>
  );
}
