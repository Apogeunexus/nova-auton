'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotifications } from '@/components/shared/NotificationSystem';
import { supabase } from '@/lib/supabase';
import { gatewayClient } from '@/lib/gatewayClient';
import {
  Search, Plus, FileText, Video, Building2, MoreVertical, Trash2, X,
  ClipboardList, Activity, CheckCircle, Clock, Send, Copy, Calendar,
  ArrowUp, ArrowDown, ArrowUpDown, Inbox
} from 'lucide-react';
import { fetchConsultations, deleteConsultation } from './utils/api';
import { formatDate, formatDateFull, formatDuration, mapConsultationType, mapStatus, statusColor, getConsultationStep, ETAPAS } from './utils/formatters';
import type { Consultation } from './types';
import { fadeUp, staggerContainer, rowFadeIn, heroScaleIn } from '@/components/home2/motion';
import { CountUp } from '@/components/home2/CountUp';
import '../(dashboard)/dashboard-2/tokens.css';
import '../(dashboard)/dashboard-2/home2.css';
import './consultas2.css';

export default function Consultas2Page() {
  const router = useRouter();
  const { showSuccess, showError, showWarning } = useNotifications();

  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [sendingAnamnese, setSendingAnamnese] = useState<string | null>(null);
  const [copiedAnamnese, setCopiedAnamnese] = useState<string | null>(null);
  const [dateSort, setDateSort] = useState<'desc' | 'asc' | null>('desc');
  const [activeTab, setActiveTab] = useState<'minhas' | 'encaminhamentos'>('minhas');
  const [encaminhamentosCount, setEncaminhamentosCount] = useState(0);
  const [minhasCount, setMinhasCount] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  // Client-side sort by date — runs on top of whatever filters/search are active.
  // Cycles through: desc → asc → none (server default order).
  const sortedConsultations = useMemo(() => {
    if (!dateSort) return consultations;
    const copy = [...consultations];
    copy.sort((a, b) => {
      const ta = new Date(a.created_at).getTime();
      const tb = new Date(b.created_at).getTime();
      return dateSort === 'desc' ? tb - ta : ta - tb;
    });
    return copy;
  }, [consultations, dateSort]);

  const toggleDateSort = () => {
    setDateSort(prev => prev === 'desc' ? 'asc' : prev === 'asc' ? null : 'desc');
  };

  // ── Fetch ──────────────────────────────────────────
  const loadConsultations = async (page = 1) => {
    try {
      setLoading(true);
      const data = await fetchConsultations({ page, search: searchTerm, status: statusFilter, scope: activeTab });
      setConsultations(data.consultations);
      setPagination(data.pagination);
    } catch { showError('Erro ao carregar consultas'); }
    finally { setLoading(false); }
  };

  // Load counts for both tabs independently so badges are always accurate
  useEffect(() => {
    (async () => {
      try {
        const [enc, minhas] = await Promise.all([
          fetchConsultations({ page: 1, limit: 1, scope: 'encaminhamentos' }),
          fetchConsultations({ page: 1, limit: 1, scope: 'minhas' }),
        ]);
        setEncaminhamentosCount(enc.pagination.total);
        setMinhasCount(minhas.pagination.total);
      } catch {}
    })();
  }, []);

  useEffect(() => { loadConsultations(); }, []);
  useEffect(() => { const t = setTimeout(() => loadConsultations(1), 300); return () => clearTimeout(t); }, [searchTerm, statusFilter, activeTab]);

  // ── Close menu on outside click ────────────────────
  useEffect(() => {
    if (!openMenu) return;
    const h = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpenMenu(null); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [openMenu]);

  // ── Body scroll lock ───────────────────────────────
  useEffect(() => {
    document.body.style.overflow = confirmDelete ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [confirmDelete]);

  // ── Actions ────────────────────────────────────────
  const handleDelete = async (id: string) => {
    try { await deleteConsultation(id); showSuccess('Consulta excluída'); setConfirmDelete(null); loadConsultations(pagination.page); }
    catch { showError('Erro ao excluir'); }
  };

  const handleSendAnamnese = async (c: Consultation) => {
    setSendingAnamnese(c.id);
    try {
      const patient = c.patients;
      if (!patient?.email && !patient?.phone) { showWarning('Paciente sem email ou telefone'); return; }
      const link = `${window.location.origin}/anamnese-inicial?paciente_id=${c.patient_id}`;
      let emailOk = false, whatsappOk = false;
      if (patient?.email) {
        const r = await gatewayClient.post('/email/anamnese', { to: patient.email, patientName: c.patient_name, anamneseLink: link });
        emailOk = !!r.success;
      }
      if (patient?.phone) {
        const r = await gatewayClient.post('/whatsapp/anamnese', { phone: patient.phone, patientName: c.patient_name, anamneseLink: link });
        whatsappOk = !!r.success;
      }
      if (emailOk || whatsappOk) showSuccess(`Anamnese enviada${emailOk ? ' por email' : ''}${whatsappOk ? ' por WhatsApp' : ''}!`);
      else showWarning('Não foi possível enviar. Use "Copiar Link".');
    } catch { showError('Erro ao enviar anamnese'); }
    finally { setSendingAnamnese(null); }
  };

  const handleCopyAnamneseLink = (c: Consultation) => {
    const link = `${window.location.origin}/anamnese-inicial?paciente_id=${c.patient_id}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopiedAnamnese(c.id);
      showSuccess('Link copiado!');
      setTimeout(() => setCopiedAnamnese(null), 2000);
    }).catch(() => showError('Erro ao copiar'));
  };

  // ── Stats ──────────────────────────────────────────
  const totalActive = consultations.filter(c => ['VALIDATION', 'VALID_ANAMNESE', 'VALID_DIAGNOSTICO', 'VALID_SOLUCAO'].includes(c.status)).length;
  const totalCompleted = consultations.filter(c => getConsultationStep(c.id, c.status) >= 3).length;

  return (
    <motion.div className="c2-page" variants={staggerContainer} initial="hidden" animate="show">
      {/* Header */}
      <motion.div className="c2-header" custom={0} variants={fadeUp}>
        <div className="c2-header-left">
          <h1>Consultas</h1>
          <p>Gerencie suas consultas, validações e soluções</p>
        </div>
      </motion.div>

      {/* Stats — padrão h2-kpi-strip da Home 2.0 */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="h2-card h2-kpi-strip"
        aria-label="Resumo de consultas"
        style={{ marginBottom: '1.5rem' }}
      >
        {/* Célula 1 — Total (hero navy) */}
        <motion.section
          className="h2-kpi-strip__cell h2-kpi-strip__cell--hero"
          custom={0}
          variants={fadeUp}
          aria-label="Total de consultas"
        >
          <span className="h2-kpi-strip__glow" aria-hidden />
          <div className="h2-kpi-strip__cell-top">
            <span className="h2-kpi-strip__label h2-kpi-strip__label--on-dark">Total</span>
          </div>
          <div className="h2-kpi-strip__cell-value">
            <span className="h2-kpi-strip__value h2-kpi-strip__value--on-dark">
              <CountUp value={pagination.total} />
            </span>
            <span className="h2-kpi-strip__unit h2-kpi-strip__unit--on-dark">
              {pagination.total === 1 ? 'consulta' : 'consultas'}
            </span>
          </div>
          <div className="h2-kpi-strip__cell-foot">
            <span className="h2-kpi-strip__sub h2-kpi-strip__sub--on-dark">
              cadastradas na plataforma
            </span>
          </div>
        </motion.section>

        {/* Célula 2 — Em validação */}
        <motion.section className="h2-kpi-strip__cell" custom={1} variants={fadeUp}>
          <div className="h2-kpi-strip__cell-top">
            <span className="h2-kpi-strip__icon h2-kpi-strip__icon--blue" aria-hidden>
              <Activity size={16} />
            </span>
            <span className="h2-kpi-strip__label">Em validação</span>
          </div>
          <div className="h2-kpi-strip__cell-value">
            <span className="h2-kpi-strip__value">
              <CountUp value={totalActive} />
            </span>
          </div>
          <div className="h2-kpi-strip__cell-foot">
            <span className="h2-kpi-strip__sub">aguardando análise</span>
          </div>
        </motion.section>

        {/* Célula 3 — Concluídas */}
        <motion.section className="h2-kpi-strip__cell" custom={2} variants={fadeUp}>
          <div className="h2-kpi-strip__cell-top">
            <span className="h2-kpi-strip__icon h2-kpi-strip__icon--orange" aria-hidden>
              <CheckCircle size={16} />
            </span>
            <span className="h2-kpi-strip__label">Concluídas</span>
          </div>
          <div className="h2-kpi-strip__cell-value">
            <span className="h2-kpi-strip__value">
              <CountUp value={totalCompleted} />
            </span>
          </div>
          <div className="h2-kpi-strip__cell-foot">
            <span className="h2-kpi-strip__sub">finalizadas com sucesso</span>
          </div>
        </motion.section>

        {/* Célula 4 — Realizadas hoje */}
        <motion.section className="h2-kpi-strip__cell" custom={3} variants={fadeUp}>
          <div className="h2-kpi-strip__cell-top">
            <span className="h2-kpi-strip__icon h2-kpi-strip__icon--violet" aria-hidden>
              <Clock size={16} />
            </span>
            <span className="h2-kpi-strip__label">Realizadas hoje</span>
          </div>
          <div className="h2-kpi-strip__cell-value">
            <span className="h2-kpi-strip__value">
              <CountUp
                value={consultations.filter(c => {
                  const d = new Date(c.created_at);
                  const t = new Date();
                  return d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth() && d.getDate() === t.getDate();
                }).length}
              />
            </span>
          </div>
          <div className="h2-kpi-strip__cell-foot">
            <span className="h2-kpi-strip__sub">consultas do dia</span>
          </div>
        </motion.section>
      </motion.div>

      {/* Tabs */}
      <motion.div className="c2-tabs" custom={1} variants={fadeUp}>
        <button
          className={`c2-tab ${activeTab === 'minhas' ? 'active' : ''}`}
          onClick={() => setActiveTab('minhas')}
        >
          <ClipboardList size={15} />
          Minhas Consultas
          <span className="c2-tab-count">{minhasCount}</span>
        </button>
        <button
          className={`c2-tab ${activeTab === 'encaminhamentos' ? 'active' : ''}`}
          onClick={() => setActiveTab('encaminhamentos')}
        >
          <Inbox size={15} />
          Encaminhamentos
          <span className="c2-tab-count">{encaminhamentosCount}</span>
        </button>
      </motion.div>

      {/* Toolbar */}
      <motion.div className="c2-toolbar" custom={2} variants={fadeUp}>
        <div className="c2-search">
          <Search size={16} className="c2-search-icon" />
          <input type="text" placeholder="Buscar por paciente..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="c2-search-input" />
        </div>
        <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
          {(['all', 'VALIDATION', 'COMPLETED', 'PROCESSING', 'CREATED'] as const).map(s => (
            <button key={s} className={`c2-filter-btn ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
              {s === 'all' ? 'Todos' : mapStatus(s)}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '.375rem', alignItems: 'center', marginLeft: 'auto' }}>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} title="Data início" style={{ padding: '.375rem .5rem', border: '1px solid var(--c2-border)', borderRadius: 'var(--c2-radius-sm)', background: 'var(--c2-input)', color: 'var(--c2-text)', fontSize: '.75rem' }} />
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} min={dateFrom} title="Data fim" style={{ padding: '.375rem .5rem', border: '1px solid var(--c2-border)', borderRadius: 'var(--c2-radius-sm)', background: 'var(--c2-input)', color: 'var(--c2-text)', fontSize: '.75rem' }} />
          {(dateFrom || dateTo) && (
            <button onClick={() => { setDateFrom(''); setDateTo(''); }} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--c2-text-muted)', padding: '2px' }} title="Limpar datas"><X size={14} /></button>
          )}
        </div>
      </motion.div>

      {/* Table */}
      {loading ? (
        <div className="c2-loading"><div className="c2-spinner" /><span style={{ fontSize: '.875rem', color: 'var(--c2-text-muted)' }}>Carregando consultas...</span></div>
      ) : consultations.length === 0 ? (
        <motion.div className="c2-table" custom={3} variants={fadeUp}><div className="c2-empty">
          <div style={{ width: 56, height: 56, borderRadius: '1rem', background: 'var(--c2-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--c2-text-muted)' }}><ClipboardList size={28} /></div>
          <h4>Nenhuma consulta encontrada</h4>
          <p>As consultas aparecerão aqui quando forem registradas.</p>
        </div></motion.div>
      ) : (
        <motion.div className="c2-table" custom={3} variants={fadeUp}>
          <div className="c2-table-head">
            <div className="c2-th">Paciente</div>
            <div className="c2-th">Tipo</div>
            <div className="c2-th">Status</div>
            <div
              className={`c2-th c2-th-sortable ${dateSort ? 'active' : ''}`}
              onClick={toggleDateSort}
              title={dateSort === 'desc' ? 'Mais recentes primeiro (clique para inverter)' : dateSort === 'asc' ? 'Mais antigas primeiro (clique para limpar)' : 'Clique para ordenar por data'}
            >
              Data
              {dateSort === 'desc' ? <ArrowDown size={12} /> : dateSort === 'asc' ? <ArrowUp size={12} /> : <ArrowUpDown size={12} style={{ opacity: .4 }} />}
            </div>
            <div className="c2-th">Ações</div>
            <div className="c2-th"></div>
          </div>

          {sortedConsultations.map((c, idx) => {
            const initials = (c.patient_name || '?').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
            const isSending = sendingAnamnese === c.id;

            return (
              <motion.div
                key={c.id}
                className="c2-row"
                custom={Math.min(idx, 14)}
                variants={rowFadeIn}
                initial="hidden"
                animate="show"
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest('.c2-menu-wrap, .c2-actions-cell, button')) return;
                  router.push(`/consultas-2/detalhes?consulta_id=${c.id}`);
                }}
              >
                {/* Patient */}
                <div className="c2-td">
                  <div className="c2-patient-cell">
                    <div className="c2-avatar"><div className="c2-avatar-placeholder">{initials}</div></div>
                    <span className="c2-patient-name">{c.patient_name}</span>
                  </div>
                </div>

                {/* Type */}
                <div className="c2-td" style={{ fontSize: '.8125rem', color: 'var(--c2-text-muted)', display: 'inline-flex', alignItems: 'center', gap: '.25rem' }}>
                  {c.consultation_type === 'TELEMEDICINA' ? <Video size={13} /> : <Building2 size={13} />}
                  {mapConsultationType(c.consultation_type)}
                </div>

                {/* Status — etapa atual */}
                <div className="c2-td">{(() => {
                  const step = getConsultationStep(c.id, c.status);
                  if (step >= 3) return <span className="c2-status-chip c2-status-chip--concluida">Concluída</span>;
                  const etapa = ETAPAS[step];
                  return <span className={`c2-status-chip c2-status-chip--${etapa.key}`}>{etapa.label}</span>;
                })()}</div>

                {/* Date */}
                <div className="c2-td" style={{ fontSize: '.8125rem', color: 'var(--c2-text-muted)' }}>{formatDate(c.created_at)}</div>

                {/* Actions */}
                <div className="c2-td c2-actions-cell">
                  <button
                    className="c2-badge-btn"
                    onClick={(e) => { e.stopPropagation(); handleSendAnamnese(c); }}
                    disabled={isSending}
                    title="Enviar Anamnese por email e WhatsApp"
                  >
                    {isSending ? (
                      <><Clock size={11} /> Enviando...</>
                    ) : (
                      <><Send size={11} /> Enviar Anamnese</>
                    )}
                  </button>
                </div>

                {/* Menu */}
                <div className="c2-td" style={{ justifyContent: 'flex-end' }}>
                  <div className="c2-menu-wrap" ref={openMenu === c.id ? menuRef : null}>
                    <button className="c2-menu-trigger" onClick={(e) => { e.stopPropagation(); setOpenMenu(openMenu === c.id ? null : c.id); }}>
                      <MoreVertical size={16} />
                    </button>
                    <AnimatePresence>
                      {openMenu === c.id && (
                        <motion.div
                          className="c2-menu-dropdown"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
                        >
                          <button className="c2-menu-item" onClick={() => { router.push(`/consultas-2/detalhes?consulta_id=${c.id}`); setOpenMenu(null); }}>
                            <FileText size={14} /> Abrir consulta
                          </button>
                          <button className="c2-menu-item" onClick={() => { handleCopyAnamneseLink(c); setOpenMenu(null); }}>
                            <Copy size={14} /> Copiar link anamnese
                          </button>
                          <div className="c2-menu-divider" />
                          <button className="c2-menu-item danger" onClick={() => { setConfirmDelete(c.id); setOpenMenu(null); }}>
                            <Trash2 size={14} /> Excluir
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            );
          })}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="c2-pagination">
              <button className="c2-page-btn" disabled={pagination.page === 1} onClick={() => loadConsultations(pagination.page - 1)}>‹</button>
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                const n = Math.max(1, Math.min(pagination.totalPages - 4, pagination.page - 2)) + i;
                if (n > pagination.totalPages) return null;
                return <button key={n} className={`c2-page-btn ${n === pagination.page ? 'active' : ''}`} onClick={() => loadConsultations(n)}>{n}</button>;
              })}
              <button className="c2-page-btn" disabled={pagination.page === pagination.totalPages} onClick={() => loadConsultations(pagination.page + 1)}>›</button>
            </div>
          )}
        </motion.div>
      )}

      {/* Delete Modal */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {confirmDelete && (
            <motion.div
              className="portal-overlay"
              style={{ animation: 'none' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => { if (e.target === e.currentTarget) setConfirmDelete(null); }}
            >
              <motion.div
                className="portal-modal"
                style={{ maxWidth: 400, animation: 'none' }}
                variants={heroScaleIn}
                initial="hidden"
                animate="show"
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
              >
                <div style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
                  <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(239,68,68,.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto .75rem', color: '#ef4444' }}><Trash2 size={24} /></div>
                  <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, margin: '0 0 .5rem' }}>Excluir consulta?</h3>
                  <p style={{ fontSize: '.875rem', color: 'var(--c2-text-muted)', margin: '0 0 1.25rem' }}>Esta ação não pode ser desfeita.</p>
                  <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'center' }}>
                    <button className="c2-btn c2-btn-secondary" onClick={() => setConfirmDelete(null)}>Cancelar</button>
                    <button className="c2-btn" style={{ background: '#ef4444', color: '#fff' }} onClick={() => handleDelete(confirmDelete)}><Trash2 size={14} /> Excluir</button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
      document.body)}
    </motion.div>
  );
}
