'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X, Plus, Trash2, ChevronUp, ChevronDown, Save, FileText, Pencil,
  Sparkles, AlertCircle, FileSearch,
} from 'lucide-react';
import {
  CustomAnalysisTemplate,
  TemplateSection,
  CustomSection,
  BUILTIN_META,
  makeId,
} from '../types/analysisTemplates';
import { AGENTS, getAgentById } from '@/app/chat-ia/data/agents';
import AgentIcon from '@/app/chat-ia/components/AgentIcon';

interface Props {
  open: boolean;
  onClose: () => void;
  templates: CustomAnalysisTemplate[];
  initialId: string | null;
  onCreate: (input: { name: string; sections: TemplateSection[] }) => CustomAnalysisTemplate;
  onUpdate: (id: string, patch: Partial<CustomAnalysisTemplate>) => void;
  onDelete: (id: string) => void;
  onSaved?: (id: string) => void;
  /** Ids marcados para aparecerem APÓS a anamnese principal (sem substituí-la) */
  appendedIds?: string[];
  onToggleAppended?: (id: string, checked: boolean) => void;
}

interface Draft {
  id: string | null;
  name: string;
  sections: TemplateSection[];
}

const emptyDraft: Draft = { id: null, name: '', sections: [] };

export default function AnalysisTemplateManagerModal({
  open, onClose, templates, initialId, onCreate, onUpdate, onDelete, onSaved,
  appendedIds, onToggleAppended,
}: Props) {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [dirty, setDirty] = useState(false);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Sincroniza draft quando o modal abrir ou o initialId mudar externamente.
  // Importante: NÃO incluir `templates` nas deps — senão o draft reseta toda vez
  // que salvamos um template (templates é um novo array), apagando a edição atual.
  useEffect(() => {
    if (!open) return;
    if (initialId) {
      const src = templates.find(t => t.id === initialId);
      if (src) {
        setDraft({ id: src.id, name: src.name, sections: customOnly(cloneSections(src.sections)) });
        setDirty(false);
        return;
      }
    }
    setDraft(emptyDraft);
    setDirty(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialId]);

  const mark = (next: Draft) => { setDraft(next); setDirty(true); };

  const handleClose = useCallback(() => {
    if (dirty && !window.confirm('Descartar alterações não salvas?')) return;
    setDirty(false);
    onClose();
  }, [dirty, onClose]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        handleClose();
      }
    };
    window.addEventListener('keydown', onKey);
    // foca o input de nome ao abrir
    const t = window.setTimeout(() => nameInputRef.current?.focus(), 80);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(t);
    };
  }, [open, handleClose]);

  const loadTemplate = (id: string, skipConfirm = false) => {
    if (!skipConfirm && dirty && !window.confirm('Descartar alterações não salvas?')) return;
    const src = templates.find(t => t.id === id);
    if (src) {
      setDraft({ id: src.id, name: src.name, sections: customOnly(cloneSections(src.sections)) });
      setDirty(false);
    }
  };

  const startNew = () => {
    if (dirty && !window.confirm('Descartar alterações não salvas?')) return;
    setDraft(emptyDraft);
    setDirty(false);
    window.setTimeout(() => nameInputRef.current?.focus(), 40);
  };

  // ── Operações sobre o draft ─────────────────────────────────
  const addCustomSection = () => {
    const sec: CustomSection = { kind: 'custom', id: makeId(), title: '', fields: [] };
    mark({ ...draft, sections: [...draft.sections, sec] });
  };

  const removeSection = (idx: number) => {
    mark({ ...draft, sections: draft.sections.filter((_, i) => i !== idx) });
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const j = idx + dir;
    if (j < 0 || j >= draft.sections.length) return;
    const copy = [...draft.sections];
    [copy[idx], copy[j]] = [copy[j], copy[idx]];
    mark({ ...draft, sections: copy });
  };

  const updateCustomSection = (idx: number, patch: Partial<CustomSection>) => {
    const copy = [...draft.sections];
    const cur = copy[idx];
    if (cur.kind !== 'custom') return;
    copy[idx] = { ...cur, ...patch } as CustomSection;
    mark({ ...draft, sections: copy });
  };

  const addField = (secIdx: number) => {
    const copy = [...draft.sections];
    const cur = copy[secIdx];
    if (cur.kind !== 'custom') return;
    copy[secIdx] = { ...cur, fields: [...cur.fields, { id: makeId(), label: '' }] };
    mark({ ...draft, sections: copy });
  };

  const updateField = (secIdx: number, fieldIdx: number, label: string) => {
    const copy = [...draft.sections];
    const cur = copy[secIdx];
    if (cur.kind !== 'custom') return;
    const fields = [...cur.fields];
    fields[fieldIdx] = { ...fields[fieldIdx], label };
    copy[secIdx] = { ...cur, fields };
    mark({ ...draft, sections: copy });
  };

  const removeField = (secIdx: number, fieldIdx: number) => {
    const copy = [...draft.sections];
    const cur = copy[secIdx];
    if (cur.kind !== 'custom') return;
    copy[secIdx] = { ...cur, fields: cur.fields.filter((_, i) => i !== fieldIdx) };
    mark({ ...draft, sections: copy });
  };

  // ── Validação ────────────────────────────────────────────────
  const validation = useMemo(() => {
    const errors: string[] = [];
    if (draft.name.trim().length < 2) errors.push('Nome deve ter pelo menos 2 caracteres.');
    if (draft.sections.length === 0) errors.push('Adicione pelo menos uma seção.');
    draft.sections.forEach((s, i) => {
      if (s.kind === 'custom') {
        if (!s.title.trim()) errors.push(`Seção ${i + 1}: título é obrigatório.`);
        s.fields.forEach((f, j) => {
          if (!f.label.trim()) errors.push(`Seção "${s.title || i + 1}": campo ${j + 1} sem label.`);
        });
      }
    });
    return errors;
  }, [draft]);

  const canSave = validation.length === 0;

  const handleSave = () => {
    if (!canSave) return;
    const sectionsToPersist = customOnly(draft.sections);
    if (draft.id) {
      onUpdate(draft.id, { name: draft.name.trim(), sections: sectionsToPersist });
      onSaved?.(draft.id);
    } else {
      const created = onCreate({ name: draft.name.trim(), sections: sectionsToPersist });
      onSaved?.(created.id);
    }
    setDirty(false);
    onClose();
  };

  const handleDelete = (id: string) => {
    onDelete(id);
    setConfirmingDeleteId(null);
    if (draft.id === id) {
      setDraft(emptyDraft);
      setDirty(false);
    }
  };

  if (!open) return null;
  if (typeof document === 'undefined') return null;

  const customSectionsExist = draft.sections.some(s => s.kind === 'custom');

  return createPortal(
    <div
      className="c2-modal-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div
        className="c2-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="c2-tm-title"
        tabIndex={-1}
      >
        {/* Header */}
        <div className="c2-modal-header">
          <div>
            <h2 id="c2-tm-title" className="c2-modal-header-title">
              Anamnese personalizada
            </h2>
            <p className="c2-modal-header-sub">
              Crie, edite ou exclua suas anamneses personalizadas.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="c2-modal-close"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="c2-modal-layout">
          {/* Sidebar */}
          <aside className="c2-tm-sidebar">
            <button
              type="button"
              onClick={startNew}
              className="c2-btn c2-btn-primary c2-btn-sm c2-btn-block"
            >
              <Plus size={14} /> Nova análise
            </button>

            <div className="c2-tm-list">
              {templates.length === 0 && (
                <div className="c2-tm-empty-list">
                  Você ainda não tem anamneses personalizadas.
                </div>
              )}
              {templates.map(t => {
                const active = draft.id === t.id;
                const isConfirming = confirmingDeleteId === t.id;

                if (isConfirming) {
                  return (
                    <div key={t.id} className="c2-tm-confirm">
                      <span className="c2-tm-confirm-text">
                        Excluir &ldquo;{t.name}&rdquo;?
                      </span>
                      <div className="c2-tm-confirm-actions">
                        <button
                          type="button"
                          onClick={() => handleDelete(t.id)}
                          className="c2-btn c2-btn-danger c2-btn-sm"
                        >
                          Excluir
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmingDeleteId(null)}
                          className="c2-btn c2-btn-secondary c2-btn-sm"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={t.id}
                    onClick={() => loadTemplate(t.id)}
                    className={`c2-tm-item${active ? ' is-active' : ''}`}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); loadTemplate(t.id); } }}
                  >
                    {onToggleAppended && (
                      <label
                        className="c2-tm-item-check"
                        onClick={(e) => e.stopPropagation()}
                        title="Anexar ao final da anamnese principal"
                      >
                        <input
                          type="checkbox"
                          checked={appendedIds?.includes(t.id) ?? false}
                          onChange={(e) => onToggleAppended(t.id, e.target.checked)}
                        />
                      </label>
                    )}
                    <span className="c2-tm-item-icon">
                      <FileText size={15} />
                    </span>
                    <div className="c2-tm-item-info">
                      <div className="c2-tm-item-name">{t.name}</div>
                      <div className="c2-tm-item-meta">
                        {t.sections.length} seç{t.sections.length === 1 ? 'ão' : 'ões'}
                      </div>
                    </div>
                    <div className="c2-tm-item-actions">
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); loadTemplate(t.id, true); }}
                        className="c2-icon-btn c2-icon-btn-sm"
                        title="Editar anamnese"
                        aria-label="Editar anamnese"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setConfirmingDeleteId(t.id); }}
                        className="c2-icon-btn c2-icon-btn-sm is-danger"
                        title="Excluir anamnese"
                        aria-label="Excluir anamnese"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Editor */}
          <section className="c2-tm-editor">
            {/* Nome */}
            <div className="c2-tm-field">
              <label htmlFor="c2-tm-name" className="c2-tm-label">
                Nome da anamnese
              </label>
              <input
                id="c2-tm-name"
                ref={nameInputRef}
                type="text"
                value={draft.name}
                onChange={e => mark({ ...draft, name: e.target.value })}
                placeholder="Ex: Anamnese Cardiológica"
                className="c2-tm-input"
              />
            </div>

            {/* Customs */}
            <div className="c2-tm-section">
              <div className="c2-tm-section-head">
                <div className="c2-tm-label">Tópicos personalizados</div>
                <button
                  type="button"
                  onClick={addCustomSection}
                  className="c2-btn c2-btn-secondary c2-btn-sm"
                >
                  <Plus size={13} /> Adicionar tópico
                </button>
              </div>

              {!customSectionsExist && (
                <div className="c2-tm-empty">
                  <div className="c2-tm-empty-icon">
                    <FileSearch size={22} />
                  </div>
                  <p className="c2-tm-empty-text">
                    Nenhum tópico personalizado ainda. Clique em &ldquo;Adicionar tópico&rdquo; para criar seções sob medida.
                  </p>
                </div>
              )}

              {customSectionsExist && (
                <div className="c2-tm-custom-list">
                  {draft.sections.map((s, idx) => {
                    if (s.kind !== 'custom') return null;
                    return (
                      <div key={s.id} className="c2-tm-custom-card">
                        <div className="c2-tm-custom-head">
                          <div className="c2-tm-custom-row">
                            <span className="c2-tm-pill">Título do tópico</span>
                            <input
                              type="text"
                              value={s.title}
                              onChange={e => updateCustomSection(idx, { title: e.target.value })}
                              placeholder="Ex.: História patológica pregressa"
                              className="c2-tm-input c2-tm-input-sm"
                              style={{ fontWeight: 600 }}
                            />
                            <button
                              type="button"
                              onClick={() => moveSection(idx, -1)}
                              disabled={idx === 0}
                              className="c2-icon-btn"
                              title="Mover para cima"
                              aria-label="Mover para cima"
                            >
                              <ChevronUp size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveSection(idx, 1)}
                              disabled={idx === draft.sections.length - 1}
                              className="c2-icon-btn"
                              title="Mover para baixo"
                              aria-label="Mover para baixo"
                            >
                              <ChevronDown size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeSection(idx)}
                              className="c2-icon-btn is-danger"
                              title="Remover tópico"
                              aria-label="Remover tópico"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>

                          <div className="c2-tm-custom-row">
                            <span className="c2-tm-pill">
                              <Sparkles size={10} /> Agente IA
                            </span>
                            <select
                              value={s.agentId ?? ''}
                              onChange={e => updateCustomSection(idx, { agentId: e.target.value || undefined })}
                              className="c2-tm-select c2-tm-input-sm"
                            >
                              <option value="">Nenhum agente específico</option>
                              {AGENTS.map(a => (
                                <option key={a.id} value={a.id}>{a.name}</option>
                              ))}
                            </select>
                            {s.agentId && (() => {
                              const a = getAgentById(s.agentId);
                              return (
                                <span
                                  title={a.description}
                                  className="c2-tm-agent-badge"
                                  style={a.accent ? { background: `${a.accent}22`, color: a.accent } : undefined}
                                >
                                  <AgentIcon icon={a.icon} size={16} />
                                </span>
                              );
                            })()}
                          </div>
                        </div>

                        <div className="c2-tm-custom-body">
                          <div className="c2-tm-label c2-tm-label-muted">Campos</div>
                          {s.fields.map((f, fi) => (
                            <div key={f.id} className="c2-tm-field-row">
                              <input
                                type="text"
                                value={f.label}
                                onChange={e => updateField(idx, fi, e.target.value)}
                                placeholder={`Campo ${fi + 1}`}
                                className="c2-tm-input c2-tm-input-sm"
                              />
                              <button
                                type="button"
                                onClick={() => removeField(idx, fi)}
                                className="c2-icon-btn is-danger"
                                title="Remover campo"
                                aria-label="Remover campo"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => addField(idx)}
                            className="c2-tm-add-field"
                          >
                            <Plus size={12} /> Adicionar campo
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Ordem final */}
            {draft.sections.some(s => s.kind === 'builtin') && draft.sections.length > 1 && (
              <div className="c2-tm-section">
                <div className="c2-tm-label">Ordem final</div>
                <div className="c2-tm-order">
                  {draft.sections.map((s, idx) => (
                    <div key={s.id} className="c2-tm-order-row">
                      <span className="c2-tm-order-num">{String(idx + 1).padStart(2, '0')}</span>
                      <span className="c2-tm-order-title">
                        {s.kind === 'builtin'
                          ? BUILTIN_META[s.id].label
                          : (s.title || <em style={{ color: 'var(--c2-text-muted)' }}>sem título</em>)}
                      </span>
                      <span className="c2-tm-order-tag">
                        {s.kind === 'builtin' ? 'padrão' : 'custom'}
                      </span>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        disabled={idx === 0}
                        className="c2-icon-btn c2-icon-btn-sm"
                        aria-label="Mover para cima"
                      >
                        <ChevronUp size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        disabled={idx === draft.sections.length - 1}
                        className="c2-icon-btn c2-icon-btn-sm"
                        aria-label="Mover para baixo"
                      >
                        <ChevronDown size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Validation */}
            {validation.length > 0 && (
              <div className="c2-tm-errors" role="alert">
                <span className="c2-tm-errors-icon">
                  <AlertCircle size={16} />
                </span>
                <div className="c2-tm-errors-body">
                  <div className="c2-tm-errors-title">Corrija antes de salvar</div>
                  <ul className="c2-tm-errors-list">
                    {validation.map((err, i) => <li key={i}>{err}</li>)}
                  </ul>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="c2-modal-footer">
          <button
            type="button"
            onClick={handleClose}
            className="c2-btn c2-btn-secondary"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className="c2-btn c2-btn-primary"
          >
            <Save size={14} /> Salvar anamnese
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

function cloneSections(src: TemplateSection[]): TemplateSection[] {
  return JSON.parse(JSON.stringify(src));
}

// Anamneses personalizadas só carregam tópicos custom — os builtins são fixos e
// sempre renderizados pela tela de Análise. Esse filtro garante que nenhum
// builtin legado (salvo por uma versão antiga do modal) contamine a persistência.
function customOnly(src: TemplateSection[]): TemplateSection[] {
  return src.filter(s => s.kind === 'custom');
}
