'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Send,
  Loader2,
} from 'lucide-react';
import { gatewayClient } from '@/lib/gatewayClient';
import type { CommunityPostDraft, PostCategory, SelectedSection, SectionGroup } from './types';
import { CATEGORY_LABELS, GROUP_LABELS } from './types';
import { buildAnonymizedSummary, buildSectionContent, formatPostContent } from './anonymize';
import StepIndicator from './StepIndicator';
import SectionCheckbox from './SectionCheckbox';
import TagInput from './TagInput';
import PostPreviewCard from './PostPreviewCard';

interface Props {
  open: boolean;
  onClose: () => void;
  consultaId: string;
  patientName?: string;
  patientData?: { birth_date?: string; gender?: string } | null;
  onSuccess?: () => void;
}

export default function ShareCommunityModal({
  open,
  onClose,
  consultaId,
  patientName,
  patientData,
  onSuccess,
}: Props) {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [sections, setSections] = useState<SelectedSection[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<PostCategory>('caso-clinico');
  const [tags, setTags] = useState<string[]>(['Caso Clínico']);
  const [anonymizedPatient, setAnonymizedPatient] = useState('');

  // Fetch dados ao abrir
  useEffect(() => {
    if (!open) return;
    setStep(0);
    setTitle('');
    setDescription('');
    setCategory('caso-clinico');
    setTags(['Caso Clínico']);
    setPublishing(false);
    setLoading(true);

    const summary = buildAnonymizedSummary(patientData);
    setAnonymizedPatient(summary);

    Promise.all([
      gatewayClient.get(`/anamnese/${consultaId}`).catch(() => null),
      gatewayClient.get(`/diagnóstico/${consultaId}`).catch(() => null),
      gatewayClient.get(`/sintese-analítica/${consultaId}`).catch(() => null),
    ]).then(([anamnese, diagnostico, sintese]) => {
      const built = buildSectionContent(
        anamnese as Record<string, unknown> | null,
        diagnostico as Record<string, unknown> | null,
        sintese as Record<string, unknown> | null,
        patientName,
      );
      setSections(built);
      setLoading(false);
    });
  }, [open, consultaId, patientName, patientData]);

  // Esc fecha
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const toggleSection = (id: string, checked: boolean) => {
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, selected: checked } : s)));
  };

  const toggleAll = (checked: boolean) => {
    setSections((prev) =>
      prev.map((s) =>
        s.content !== '(Não preenchido)' ? { ...s, selected: checked } : s,
      ),
    );
  };

  const selectedCount = sections.filter((s) => s.selected).length;
  const canNext1 = selectedCount > 0;
  const canNext2 = title.trim().length >= 5;

  const buildDraft = (): CommunityPostDraft => ({
    title: title.trim(),
    description: description.trim(),
    content: formatPostContent(anonymizedPatient, sections, description),
    tags,
    category,
    sections,
    anonymizedPatient,
  });

  const handlePublish = () => {
    setPublishing(true);
    // Mock: simula delay de 1.2s
    setTimeout(() => {
      setPublishing(false);
      onSuccess?.();
      onClose();
    }, 1200);
  };

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10100,
        padding: 24,
      }}
    >
      <div
        className="c2d-share-modal"
        style={{
          background: '#fff',
          borderRadius: 16,
          width: '100%',
          maxWidth: 700,
          maxHeight: 'calc(100vh - 48px)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 24px 64px rgba(0,0,0,.25)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="c2d-share-modal__header"
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 12,
            padding: '20px 24px 14px',
            borderBottom: '1px solid #e5e7eb',
          }}
        >
          <div>
            <h2 className="c2d-share-modal__title" style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#0f172a' }}>
              Compartilhar na Comunidade
            </h2>
            <p className="c2d-share-modal__subtitle" style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
              Publique este caso clínico na Comunidade Auton.
            </p>
          </div>
          <button
            onClick={onClose}
            className="c2d-share-modal__close"
            style={{
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              color: '#64748b',
              padding: 4,
              borderRadius: 6,
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Step Indicator */}
        <div style={{ padding: '14px 24px 10px' }}>
          <StepIndicator current={step} />
        </div>

        {/* Body */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '12px 24px 20px',
            minHeight: 0,
          }}
        >
          {loading ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                padding: '3rem 0',
                color: '#64748b',
              }}
            >
              <Loader2 size={24} style={{ animation: 'spin 1s linear infinite' }} />
              <span style={{ fontSize: 13 }}>Carregando dados da consulta...</span>
            </div>
          ) : step === 0 ? (
            /* ─── STEP 1: Selecionar dados por etapa ─── */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Banner anonimização */}
              <div
                className="c2d-share-modal__banner"
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 14px', borderRadius: 10,
                  background: 'rgba(30, 58, 95, .06)', border: '1px solid rgba(30, 58, 95, .15)',
                  fontSize: 12.5, color: '#1e3a5f', lineHeight: 1.4,
                }}
              >
                <ShieldCheck size={18} style={{ flexShrink: 0 }} />
                <span>
                  <strong>Anonimização automática</strong> — Dados pessoais do paciente são removidos antes do compartilhamento.
                </span>
              </div>

              {/* Resumo anonimizado */}
              <div className="c2d-share-modal__anon" style={{ padding: '8px 12px', borderRadius: 8, background: '#f8fafc', fontSize: 13, color: '#334155', fontWeight: 500 }}>
                {anonymizedPatient}
              </div>

              {/* Grupos de seções */}
              {(['sintese', 'analise', 'diagnostico', 'solucoes'] as SectionGroup[]).map((groupId) => {
                const groupSections = sections.filter((s) => s.group === groupId);
                if (groupSections.length === 0) return null;
                const fillable = groupSections.filter((s) => s.content !== '(Não preenchido)');
                const groupSelected = fillable.filter((s) => s.selected).length;
                const allGroupSelected = fillable.length > 0 && groupSelected === fillable.length;
                const hasContent = fillable.length > 0;

                return (
                  <div key={groupId} className="c2d-share-modal__group" style={{ borderRadius: 10, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                    {/* Header do grupo */}
                    <div
                      className={`c2d-share-modal__group-header${allGroupSelected ? ' is-selected' : ''}`}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '10px 14px',
                        background: allGroupSelected ? 'rgba(30,58,95,.06)' : '#f8fafc',
                        borderBottom: '1px solid #e5e7eb',
                        transition: 'background .15s',
                      }}
                    >
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: hasContent ? 'pointer' : 'not-allowed', flex: 1 }}>
                        <input
                          type="checkbox"
                          checked={allGroupSelected}
                          disabled={!hasContent}
                          onChange={(e) => {
                            setSections((prev) =>
                              prev.map((s) =>
                                s.group === groupId && s.content !== '(Não preenchido)'
                                  ? { ...s, selected: e.target.checked }
                                  : s,
                              ),
                            );
                          }}
                          style={{ accentColor: '#1e3a5f', width: 15, height: 15 }}
                        />
                        <span className="c2d-share-modal__group-title" style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>
                          {GROUP_LABELS[groupId]}
                        </span>
                      </label>
                      <span className="c2d-share-modal__group-count" style={{ fontSize: 11, color: '#94a3b8', fontWeight: 500 }}>
                        {groupSelected}/{fillable.length}
                      </span>
                    </div>

                    {/* Itens do grupo */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                      {groupSections.map((s) => (
                        <div
                          key={s.id}
                          className="c2d-share-modal__section-row"
                          style={{ borderBottom: '1px solid #f1f5f9' }}
                        >
                          <SectionCheckbox
                            section={s}
                            checked={s.selected}
                            onChange={(checked) => toggleSection(s.id, checked)}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : step === 1 ? (
            /* ─── STEP 2: Formatar post ─── */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label
                  className="c2d-share-modal__label"
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#334155',
                    textTransform: 'uppercase',
                    letterSpacing: '.06em',
                    marginBottom: 6,
                  }}
                >
                  Título *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Caso de hipertensão resistente em paciente idoso"
                  className="c2d-share-modal__input"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1.5px solid #d1d5db',
                    borderRadius: 8,
                    fontSize: 14,
                    outline: 'none',
                    background: '#fff',
                    boxSizing: 'border-box',
                  }}
                />
                {title.length > 0 && title.trim().length < 5 && (
                  <div style={{ fontSize: 11, color: '#dc2626', marginTop: 4 }}>
                    Mínimo de 5 caracteres.
                  </div>
                )}
              </div>

              <div>
                <label
                  className="c2d-share-modal__label"
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#334155',
                    textTransform: 'uppercase',
                    letterSpacing: '.06em',
                    marginBottom: 6,
                  }}
                >
                  Descrição adicional <span style={{ fontWeight: 400, textTransform: 'none', color: '#94a3b8' }}>(opcional)</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Adicione contexto, perguntas para a comunidade, pontos de discussão..."
                  rows={3}
                  className="c2d-share-modal__input"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1.5px solid #d1d5db',
                    borderRadius: 8,
                    fontSize: 13,
                    outline: 'none',
                    resize: 'vertical',
                    background: '#fff',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              <div>
                <label
                  className="c2d-share-modal__label"
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#334155',
                    textTransform: 'uppercase',
                    letterSpacing: '.06em',
                    marginBottom: 6,
                  }}
                >
                  Categoria
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PostCategory)}
                  className="c2d-share-modal__input"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1.5px solid #d1d5db',
                    borderRadius: 8,
                    fontSize: 13,
                    outline: 'none',
                    background: '#fff',
                    cursor: 'pointer',
                    boxSizing: 'border-box',
                  }}
                >
                  {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

            </div>
          ) : (
            /* ─── STEP 3: Prévia ─── */
            <PostPreviewCard draft={buildDraft()} />
          )}
        </div>

        {/* Footer */}
        <div
          className="c2d-share-modal__footer"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 24px 18px',
            borderTop: '1px solid #e5e7eb',
            background: '#f8fafc',
          }}
        >
          <div>
            {step > 0 && (
              <button
                onClick={() => setStep((s) => s - 1)}
                className="c2-btn c2-btn-secondary c2-btn-sm"
                type="button"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                <ArrowLeft size={13} /> Voltar
              </button>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={onClose}
              className="c2-btn c2-btn-secondary c2-btn-sm"
              type="button"
            >
              Cancelar
            </button>
            {step < 2 ? (
              <button
                onClick={() => setStep((s) => s + 1)}
                disabled={step === 0 ? !canNext1 : !canNext2}
                className="c2-btn c2-btn-primary c2-btn-sm"
                type="button"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                Próximo <ArrowRight size={13} />
              </button>
            ) : (
              <button
                onClick={handlePublish}
                disabled={publishing}
                className="c2-btn c2-btn-primary c2-btn-sm"
                type="button"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  background: '#16a34a',
                  borderColor: '#16a34a',
                }}
              >
                {publishing ? (
                  <>
                    <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Publicando...
                  </>
                ) : (
                  <>
                    <Send size={13} /> Publicar na Comunidade
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
