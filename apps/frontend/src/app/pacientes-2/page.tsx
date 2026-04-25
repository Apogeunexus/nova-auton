'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNotifications } from '@/components/shared/NotificationSystem';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Search, Edit, Trash2, Phone, Mail, Copy, User,
  FileText, CheckCircle, Clock, Loader2, UserPlus, UserCheck,
  UserX, Eye, Send, Users, Activity, UserCog, X, AlertCircle,
  AlertTriangle, MoreVertical, ArrowUp, ArrowDown, Inbox
} from 'lucide-react';
import { PatientForm } from '@/components/patients/PatientForm';
import { supabase } from '@/lib/supabase';
import { gatewayClient } from '@/lib/gatewayClient';
import { fadeUp, staggerContainer, rowFadeIn, heroScaleIn } from '@/components/home2/motion';
import { CountUp } from '@/components/home2/CountUp';
import '../(dashboard)/dashboard-2/tokens.css';
import '../(dashboard)/dashboard-2/home2.css';
import './pacientes2.css';

// ── Types ──────────────────────────────────────────
interface Patient {
  id: string;
  doctor_id: string;
  name: string;
  email?: string;
  phone?: string;
  city?: string;
  state?: string;
  birth_date?: string;
  gender?: 'M' | 'F' | 'O';
  cpf?: string;
  address?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  medical_history?: string;
  allergies?: string;
  current_medications?: string;
  status: 'active' | 'inactive' | 'archived';
  created_at: string;
  updated_at: string;
  profile_pic?: string;
  anamnese?: { status: 'pendente' | 'preenchida' };
  user_auth?: string;
  user_status?: 'active' | 'inactive';
}

interface CreatePatientData {
  name: string;
  email?: string;
  phone?: string;
  city?: string;
  state?: string;
  birth_date?: string;
  gender?: 'M' | 'F' | 'O';
  cpf?: string;
  address?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  medical_history?: string;
  allergies?: string;
  current_medications?: string;
}

interface PatientsResponse {
  patients: Patient[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ── Component ──────────────────────────────────────
export default function Pacientes2Page() {
  const router = useRouter();
  const { showSuccess, showError, showWarning } = useNotifications();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'archived'>('all');
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState<string | null>(null);
  const [showUserManagementModal, setShowUserManagementModal] = useState<Patient | null>(null);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [isCreatingPatient, setIsCreatingPatient] = useState(false);
  const [syncingUser, setSyncingUser] = useState<string | null>(null);
  const [alertTooltip, setAlertTooltip] = useState<{ x: number; y: number } | null>(null);
  const [sendingAnamnese, setSendingAnamnese] = useState<string | null>(null);
  const [stats, setStats] = useState({ active: 0, pending: 0, newThisMonth: 0 });
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [activeTab, setActiveTab] = useState<'meus' | 'encaminhamentos'>('meus');
  const [encaminhamentosCount, setEncaminhamentosCount] = useState(0);
  const [meusCount, setMeusCount] = useState(0);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  // ── Fetch patients ────────────────────────────────
  const fetchPatients = async (page = 1, search = '', status = 'all', showLoading = false, scope: 'meus' | 'encaminhamentos' = activeTab) => {
    try {
      if (showLoading) setLoading(true);
      setError(null);
      const params = new URLSearchParams({ page: page.toString(), limit: pagination.limit.toString(), scope });
      if (search) params.append('search', search);
      if (status !== 'all') params.append('status', status);
      const data = await gatewayClient.get<PatientsResponse>(`/patients?${params}`);
      if (!data.success) throw new Error(data.error || 'Erro ao buscar pacientes');
      setPatients(data.patients);
      setPagination(data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  // Load counts for both tabs independently
  useEffect(() => {
    (async () => {
      try {
        const [enc, meus] = await Promise.all([
          gatewayClient.get<PatientsResponse>(`/patients?page=1&limit=1&scope=encaminhamentos`),
          gatewayClient.get<PatientsResponse>(`/patients?page=1&limit=1&scope=meus`),
        ]);
        if (enc.success) setEncaminhamentosCount(enc.pagination.total);
        if (meus.success) setMeusCount(meus.pagination.total);
      } catch {}
    })();
  }, []);

  // Reload list when tab changes (skip initial mount - handled by existing effects)
  const isTabInitialMount = useRef(true);
  useEffect(() => {
    if (isTabInitialMount.current) { isTabInitialMount.current = false; return; }
    fetchPatients(1, searchTerm, statusFilter, true, activeTab);
  }, [activeTab]);

  const fetchStats = async () => {
    try {
      const data = await gatewayClient.get<PatientsResponse>(`/patients?page=1&limit=9999&scope=meus`);
      if (!data.success) return;
      const all = data.patients;
      const now = new Date();
      setStats({
        active: all.filter(p => p.status === 'active').length,
        pending: all.filter(p => !p.anamnese || p.anamnese.status === 'pendente').length,
        newThisMonth: all.filter(p => {
          const d = new Date(p.created_at);
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        }).length,
      });
    } catch {}
  };

  useEffect(() => { fetchPatients(1, '', 'all', true); fetchStats(); }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showForm) setShowForm(false);
        if (editingPatient) setEditingPatient(null);
        if (showUserManagementModal) setShowUserManagementModal(null);
        if (showDeleteConfirm) setShowDeleteConfirm(null);
      }
    };
    if (showForm || editingPatient || showUserManagementModal || showDeleteConfirm) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.removeEventListener('keydown', handleKeyDown); document.body.style.overflow = 'unset'; };
  }, [showForm, editingPatient, showUserManagementModal, showDeleteConfirm]);

  useEffect(() => {
    if (isInitialMount.current) { isInitialMount.current = false; return; }
    const t = setTimeout(() => fetchPatients(1, searchTerm, statusFilter, false), 300);
    return () => clearTimeout(t);
  }, [searchTerm, statusFilter]);

  // Close menu on click outside
  useEffect(() => {
    if (!openMenu) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [openMenu]);

  // ── Sync user ─────────────────────────────────────
  const handleSyncUser = async (patientId: string, action: 'create' | 'activate' | 'deactivate' = 'create') => {
    setSyncingUser(patientId);
    try {
      const response = await gatewayClient.post(`/patients/${patientId}/sync-user`, { action });
      if (!response.success) throw new Error(response.error || 'Erro ao sincronizar usuário');
      if (action === 'create') {
        if (response.emailSent || response.whatsappSent) {
          const parts = [response.message || 'Usuário criado com sucesso!'];
          if (response.emailSent) parts.push('Link de acesso enviado por email.');
          if (response.whatsappSent) parts.push('Link de acesso enviado por WhatsApp.');
          if (!response.whatsappSent && response.whatsappError) parts.push(` WhatsApp não enviado: ${response.whatsappError}`);
          showSuccess(parts.join(' '), 'Sucesso');
        } else {
          showWarning(`${response.message || 'Usuário criado!'}\n\nLink não enviado: ${response.emailError || 'Erro'}\n\nUse "Reenviar Credenciais".`, 'Atenção');
        }
      } else {
        showSuccess(response.message || 'Usuário sincronizado!', 'Sucesso');
      }
      if (showUserManagementModal?.id === patientId && response.patient) setShowUserManagementModal(response.patient);
      fetchPatients(pagination.page, searchTerm, statusFilter, false);
    } catch (error) {
      showError(`Erro: ${error instanceof Error ? error.message : 'Desconhecido'}`, 'Erro');
      throw error;
    } finally { setSyncingUser(null); }
  };

  const handleToggleUserStatus = async (patientId: string, currentStatus: 'active' | 'inactive') => {
    setSyncingUser(patientId);
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      const response = await gatewayClient.patch(`/patients/${patientId}/user-status`, { status: newStatus });
      if (!response.success) throw new Error(response.error || 'Erro ao alterar status');
      showSuccess(response.message || `Usuário ${newStatus === 'active' ? 'ativado' : 'desativado'}!`, 'Sucesso');
      if (showUserManagementModal?.id === patientId && response.patient) setShowUserManagementModal(response.patient);
      fetchPatients(pagination.page, searchTerm, statusFilter, false);
    } catch (error) {
      showError(`Erro: ${error instanceof Error ? error.message : 'Desconhecido'}`, 'Erro');
    } finally { setSyncingUser(null); }
  };

  const handleResendCredentials = async (patientId: string) => {
    setResendingEmail(true);
    try {
      const response = await gatewayClient.post(`/patients/${patientId}/resend-credentials`, {});
      if (!response.success) throw new Error(response.error || 'Erro ao reenviar');
      if (response.emailSent || response.whatsappSent) {
        const parts: string[] = [];
        if (response.emailSent) parts.push('Email reenviado.');
        if (response.whatsappSent) parts.push('WhatsApp enviado.');
        showSuccess(parts.join(' '), 'Enviado');
      } else {
        showWarning(`Não enviado: ${response.emailError || 'Erro'}`, 'Atenção');
      }
    } catch (error) {
      showError(`Erro: ${error instanceof Error ? error.message : 'Desconhecido'}`, 'Erro');
    } finally { setResendingEmail(false); }
  };

  // ── Create / Update / Delete ──────────────────────
  const handleCreatePatient = async (patientData: CreatePatientData) => {
    if (isCreatingPatient) return;
    setIsCreatingPatient(true);
    try {
      const response = await gatewayClient.post<{ patient: { id: string } }>('/patients', patientData);
      if (!response.success || !response.patient) throw new Error((response as { error?: string }).error || 'Erro ao criar');
      setShowForm(false);
      fetchPatients(pagination.page, searchTerm, statusFilter, false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar');
      throw err;
    } finally { setIsCreatingPatient(false); }
  };

  const handleUpdatePatient = async (patientData: CreatePatientData) => {
    if (!editingPatient) return;
    try {
      const response = await gatewayClient.put(`/patients/${editingPatient.id}`, patientData);
      if (!response.success) throw new Error(response.error || 'Erro ao atualizar');
      setEditingPatient(null);
      fetchPatients(pagination.page, searchTerm, statusFilter, false);
    } catch (err) { setError(err instanceof Error ? err.message : 'Erro ao atualizar'); }
  };

  const handleConfirmDelete = async (patientId: string) => {
    try {
      const response = await gatewayClient.delete(`/patients/${patientId}`);
      if (!response.success) throw new Error(response.error || 'Erro ao deletar');
      setShowDeleteConfirm(null);
      fetchPatients(pagination.page, searchTerm, statusFilter);
    } catch (err) { setError(err instanceof Error ? err.message : 'Erro ao deletar'); }
  };

  // ── Copy anamnese link ────────────────────────────
  const handleCopyAnamneseLink = async (patientId: string) => {
    const link = `${window.location.origin}/anamnese-inicial?paciente_id=${patientId}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopySuccess(patientId);
      setTimeout(() => setCopySuccess(null), 2000);
      showSuccess('Link copiado!', 'Link Copiado');
    } catch {
      showError('Erro ao copiar link.', 'Erro');
    }
  };

  // ── Send anamnese ─────────────────────────────────
  const handleSendAnamnese = async (patientId: string) => {
    setSendingAnamnese(patientId);
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error('Não autenticado');
      const patient = patients.find(p => p.id === patientId);
      if (!patient) throw new Error('Paciente não encontrado');
      if (!patient.email && !patient.phone) throw new Error('Sem email nem telefone');

      const { data: existing } = await supabase.from('a_cadastro_anamnese').select('*').eq('paciente_id', patientId).maybeSingle();
      if (existing) {
        const { error } = await supabase.from('a_cadastro_anamnese').update({ status: 'pendente', updated_at: new Date().toISOString() }).eq('paciente_id', patientId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('a_cadastro_anamnese').insert({ paciente_id: patientId, status: 'pendente' });
        if (error) throw error;
      }

      const anamneseLink = `${window.location.origin}/anamnese-inicial?paciente_id=${patientId}`;
      let emailOk = false, whatsappOk = false;

      if (patient.email) {
        const r = await gatewayClient.post('/email/anamnese', { to: patient.email, patientName: patient.name, anamneseLink });
        emailOk = !!r.success;
      }
      if (patient.phone) {
        const r = await gatewayClient.post('/whatsapp/anamnese', { phone: patient.phone, patientName: patient.name, anamneseLink });
        if (!r.success && (r as any).code === 'WHATSAPP_NOT_FOUND') {
          showWarning('Número sem WhatsApp.', 'WhatsApp não encontrado');
        } else { whatsappOk = !!r.success; }
      }

      if (emailOk && whatsappOk) showSuccess('Enviado por email e WhatsApp!', 'Enviado');
      else if (emailOk) showSuccess('Enviado por email.', 'Enviado');
      else if (whatsappOk) showSuccess('Enviado por WhatsApp.', 'Enviado');
      else showWarning('Não enviado. Use "Copiar Link".', 'Atenção');

      fetchPatients(pagination.page, searchTerm, statusFilter, false);
    } catch (error: any) {
      if (error?.message?.includes('WhatsApp')) showWarning('Número sem WhatsApp.', 'WhatsApp');
      else showError(`Erro: ${error instanceof Error ? error.message : 'Desconhecido'}`, 'Erro');
    } finally { setSendingAnamnese(null); }
  };

  // ── Derived ──────────────────────────────────────
  const sortedPatients = [...patients].sort((a, b) => {
    const da = new Date(a.created_at).getTime();
    const db = new Date(b.created_at).getTime();
    return sortOrder === 'desc' ? db - da : da - db;
  });

  // ── Render ────────────────────────────────────────
  return (
    <motion.div className="p2-page" variants={staggerContainer} initial="hidden" animate="show">
      {/* ── Header ── */}
      <motion.div className="p2-header" custom={0} variants={fadeUp}>
        <div className="p2-header-left">
          <h1 className="p2-title">Pacientes</h1>
          <p className="p2-subtitle">Gerencie sua base de pacientes, envie anamneses e controle acessos</p>
        </div>
        <div className="p2-header-right">
          <button className="p2-btn p2-btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={16} className="p2-btn-icon" />
            Novo Paciente
          </button>
        </div>
      </motion.div>

      {/* ── Stats — padrão h2-kpi-strip da Home 2.0 ── */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="h2-card h2-kpi-strip"
        aria-label="Resumo de pacientes"
        style={{ marginBottom: '1.5rem' }}
      >
        {/* Célula 1 — Total (hero navy) */}
        <motion.section
          className="h2-kpi-strip__cell h2-kpi-strip__cell--hero"
          custom={0}
          variants={fadeUp}
          aria-label="Total de pacientes"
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
              {pagination.total === 1 ? 'paciente' : 'pacientes'}
            </span>
          </div>
          <div className="h2-kpi-strip__cell-foot">
            <span className="h2-kpi-strip__sub h2-kpi-strip__sub--on-dark">
              cadastrados na plataforma
            </span>
          </div>
        </motion.section>

        {/* Célula 2 — Ativos */}
        <motion.section className="h2-kpi-strip__cell" custom={1} variants={fadeUp}>
          <div className="h2-kpi-strip__cell-top">
            <span className="h2-kpi-strip__icon h2-kpi-strip__icon--blue" aria-hidden>
              <Activity size={16} />
            </span>
            <span className="h2-kpi-strip__label">Ativos</span>
          </div>
          <div className="h2-kpi-strip__cell-value">
            <span className="h2-kpi-strip__value">
              <CountUp value={stats.active} />
            </span>
          </div>
          <div className="h2-kpi-strip__cell-foot">
            <span className="h2-kpi-strip__sub">em acompanhamento</span>
          </div>
        </motion.section>

        {/* Célula 3 — Anamnese pendente */}
        <motion.section className="h2-kpi-strip__cell" custom={2} variants={fadeUp}>
          <div className="h2-kpi-strip__cell-top">
            <span className="h2-kpi-strip__icon h2-kpi-strip__icon--orange" aria-hidden>
              <Clock size={16} />
            </span>
            <span className="h2-kpi-strip__label">Anamnese pendente</span>
          </div>
          <div className="h2-kpi-strip__cell-value">
            <span className="h2-kpi-strip__value">
              <CountUp value={stats.pending} />
            </span>
          </div>
          <div className="h2-kpi-strip__cell-foot">
            <span className="h2-kpi-strip__sub">aguardando preenchimento</span>
          </div>
        </motion.section>

        {/* Célula 4 — Novos este mês */}
        <motion.section className="h2-kpi-strip__cell" custom={3} variants={fadeUp}>
          <div className="h2-kpi-strip__cell-top">
            <span className="h2-kpi-strip__icon h2-kpi-strip__icon--violet" aria-hidden>
              <UserPlus size={16} />
            </span>
            <span className="h2-kpi-strip__label">Novos este mês</span>
          </div>
          <div className="h2-kpi-strip__cell-value">
            <span className="h2-kpi-strip__value">
              <CountUp value={stats.newThisMonth} />
            </span>
          </div>
          <div className="h2-kpi-strip__cell-foot">
            <span className="h2-kpi-strip__sub">cadastros recentes</span>
          </div>
        </motion.section>
      </motion.div>

      {/* ── Tabs ── */}
      <motion.div className="p2-tabs" custom={1} variants={fadeUp}>
        <button
          className={`p2-tab ${activeTab === 'meus' ? 'active' : ''}`}
          onClick={() => setActiveTab('meus')}
        >
          <Users size={15} />
          Meus Pacientes
          <span className="p2-tab-count">{meusCount}</span>
        </button>
        <button
          className={`p2-tab ${activeTab === 'encaminhamentos' ? 'active' : ''}`}
          onClick={() => setActiveTab('encaminhamentos')}
        >
          <Inbox size={15} />
          Encaminhamentos
          <span className="p2-tab-count">{encaminhamentosCount}</span>
        </button>
      </motion.div>

      {/* ── Toolbar ── */}
      <motion.div className="p2-toolbar" custom={2} variants={fadeUp}>
        <div className="p2-search-wrap">
          <Search size={16} className="p2-search-icon" />
          <input
            type="text"
            placeholder="Buscar por nome, email ou telefone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="p2-search-input"
          />
        </div>
        <div className="p2-filter-group">
          {(['all', 'active', 'inactive', 'archived'] as const).map((s) => (
            <button
              key={s}
              className={`p2-filter-btn ${statusFilter === s ? 'active' : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              {s === 'all' ? 'Todos' : s === 'active' ? 'Ativos' : s === 'inactive' ? 'Inativos' : 'Arquivados'}
            </button>
          ))}
        </div>
      </motion.div>

      {/* ── Content ── */}
      {loading ? (
        <div className="p2-loading">
          <div className="p2-spinner" />
          <span className="p2-loading-text">Carregando pacientes...</span>
        </div>
      ) : error ? (
        <motion.div className="p2-table-wrap" custom={3} variants={fadeUp}>
          <div className="p2-error">
            <div className="p2-error-icon"><AlertCircle size={28} /></div>
            <p className="p2-error-title">Erro ao buscar pacientes</p>
            <p className="p2-error-msg">{error}</p>
            <button className="p2-btn p2-btn-secondary" onClick={() => fetchPatients(1, searchTerm, statusFilter, true)}>
              Tentar Novamente
            </button>
          </div>
        </motion.div>
      ) : patients.length === 0 ? (
        <motion.div className="p2-table-wrap" custom={3} variants={fadeUp}>
          <div className="p2-empty">
            <div className="p2-empty-icon"><Users size={32} /></div>
            <h3>Nenhum paciente encontrado</h3>
            <p>Comece cadastrando seu primeiro paciente para gerenciar consultas.</p>
            <button className="p2-btn p2-btn-primary" onClick={() => setShowForm(true)}>
              <Plus size={16} className="p2-btn-icon" />
              Cadastrar Primeiro Paciente
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div className="p2-table-wrap" custom={3} variants={fadeUp}>
          {/* Table Head */}
          <div className="p2-table-head">
            <div className="p2-th">Paciente</div>
            <div className="p2-th">Contato</div>
            <div className="p2-th">Anamnese</div>
            <div className="p2-th p2-th-sortable" onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}>
              Cadastro
              {sortOrder === 'desc' ? <ArrowDown size={12} /> : <ArrowUp size={12} />}
            </div>
            <div className="p2-th">Status</div>
            <div className="p2-th">Acessos</div>
            <div className="p2-th"></div>
          </div>

          {/* Table Body */}
          <div className="p2-table-body">
            {sortedPatients.map((patient, idx) => {
              const initials = patient.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

              return (
                <motion.div
                  key={patient.id}
                  className="p2-row p2-row-clickable"
                  custom={Math.min(idx, 14)}
                  variants={rowFadeIn}
                  initial="hidden"
                  animate="show"
                  onClick={(e) => {
                    const tag = (e.target as HTMLElement).closest('button, a, .p2-menu-wrap, .p2-alert-icon-wrap');
                    if (tag) return;
                    router.push(`/pacientes-2/detalhes/?id=${patient.id}`);
                  }}
                >
                  {/* Patient */}
                  <div className="p2-td">
                    <div className="p2-patient-cell">
                      <div className="p2-avatar">
                        {patient.profile_pic ? (
                          <img
                            src={patient.profile_pic}
                            alt={patient.name}
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                          />
                        ) : (
                          <div className="p2-avatar-placeholder">{initials}</div>
                        )}
                      </div>
                      <div className="p2-patient-name-col">
                        <span className="p2-patient-name">{patient.name}</span>
                      </div>

                      {!patient.anamnese && (
                        <div
                          onMouseEnter={(e) => {
                            const r = e.currentTarget.getBoundingClientRect();
                            setAlertTooltip({ x: r.left + r.width / 2, y: r.top });
                          }}
                          onMouseLeave={() => setAlertTooltip(null)}
                          style={{ width: 28, height: 28, borderRadius: '50%', background: '#fffbeb', border: '1px solid #fcd34d', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'help', flexShrink: 0 }}
                        >
                          <AlertTriangle size={14} style={{ color: '#d97706' }} />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Contact */}
                  <div className="p2-td">
                    <div className="p2-contact-cell">
                      {patient.phone ? (
                        <div className="p2-contact-item">
                          <Phone size={14} />
                          <span>{patient.phone}</span>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-secondary)', opacity: .5 }}>—</span>
                      )}
                    </div>
                  </div>

                  {/* Anamnese */}
                  <div className="p2-td">
                    {patient.anamnese?.status === 'preenchida' ? (
                      <span className="p2-badge success">
                        <CheckCircle size={10} /> Preenchida
                      </span>
                    ) : (
                      <button
                        className="p2-badge-btn"
                        onClick={() => handleSendAnamnese(patient.id)}
                        disabled={sendingAnamnese === patient.id}
                      >
                        {sendingAnamnese === patient.id ? (
                          <><Loader2 size={10} className="p2-spinning" /> Enviando...</>
                        ) : (
                          <><Send size={10} /> Enviar Anamnese</>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Cadastro */}
                  <div className="p2-td">
                    <span className="p2-date-text">
                      {(() => { const d = new Date(patient.created_at); return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getFullYear()).slice(-2)}`; })()}
                    </span>
                  </div>

                  {/* Status */}
                  <div className="p2-td">
                    <span className={`p2-badge ${patient.status === 'active' ? 'success' : patient.status === 'inactive' ? 'danger' : 'neutral'}`}>
                      {patient.status === 'active' ? 'Ativo' : patient.status === 'inactive' ? 'Inativo' : 'Arquivado'}
                    </span>
                  </div>

                  {/* Acessos */}
                  <div className="p2-td">
                    <button
                      className="p2-access-btn"
                      onClick={() => setShowUserManagementModal(patient)}
                    >
                      <UserCog size={15} />
                      Gerenciar Acesso
                    </button>
                  </div>

                  {/* Menu */}
                  <div className="p2-td" style={{ justifyContent: 'flex-end' }}>
                    <div className="p2-menu-wrap" ref={openMenu === patient.id ? menuRef : null}>
                      <button
                        className="p2-menu-trigger"
                        onClick={(e) => { e.stopPropagation(); setOpenMenu(openMenu === patient.id ? null : patient.id); }}
                      >
                        <MoreVertical size={18} />
                      </button>
                      <AnimatePresence>
                        {openMenu === patient.id && (
                          <motion.div
                            className="p2-menu-dropdown"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 4 }}
                            transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
                          >
                            <button className="p2-menu-item" onClick={() => { handleCopyAnamneseLink(patient.id); setOpenMenu(null); }}>
                              <Copy size={15} />
                              Copiar Link Anamnese
                            </button>
                            <button className="p2-menu-item" onClick={() => { setEditingPatient(patient); setOpenMenu(null); }}>
                              <Edit size={15} />
                              Editar Paciente
                            </button>
                            <div className="p2-menu-divider" />
                            <button className="p2-menu-item danger" onClick={() => { setShowDeleteConfirm(patient.id); setOpenMenu(null); }}>
                              <Trash2 size={15} />
                              Excluir Paciente
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="p2-pagination">
              <button
                className="p2-page-btn"
                disabled={pagination.page === 1}
                onClick={() => fetchPatients(pagination.page - 1, searchTerm, statusFilter, false)}
              >‹</button>

              {pagination.page > 3 && (
                <>
                  <button className="p2-page-btn" onClick={() => fetchPatients(1, searchTerm, statusFilter, false)}>1</button>
                  {pagination.page > 4 && <span className="p2-page-dots">...</span>}
                </>
              )}

              {Array.from({ length: Math.min(3, pagination.totalPages) }, (_, i) => {
                const n = Math.max(1, Math.min(pagination.totalPages - 2, pagination.page - 1)) + i;
                if (n > pagination.totalPages) return null;
                return (
                  <button
                    key={n}
                    className={`p2-page-btn ${n === pagination.page ? 'active' : ''}`}
                    onClick={() => fetchPatients(n, searchTerm, statusFilter, false)}
                  >{n}</button>
                );
              })}

              {pagination.page < pagination.totalPages - 2 && (
                <>
                  {pagination.page < pagination.totalPages - 3 && <span className="p2-page-dots">...</span>}
                  <button className="p2-page-btn" onClick={() => fetchPatients(pagination.totalPages, searchTerm, statusFilter, false)}>
                    {pagination.totalPages}
                  </button>
                </>
              )}

              <button
                className="p2-page-btn"
                disabled={pagination.page === pagination.totalPages}
                onClick={() => fetchPatients(pagination.page + 1, searchTerm, statusFilter, false)}
              >›</button>
            </div>
          )}
        </motion.div>
      )}

      {/* ── Modal: New Patient ── */}
      {showForm && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="portal-modal" style={{ maxWidth: 800 }}>
            <PatientForm
              onSubmit={handleCreatePatient}
              onCancel={() => setShowForm(false)}
              title="Novo Paciente"
            />
          </div>
        </div>,
      document.body)}

      {/* ── Modal: Edit Patient ── */}
      {editingPatient && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setEditingPatient(null); }}>
          <div className="portal-modal" style={{ maxWidth: 800 }}>
            <PatientForm
              patient={editingPatient}
              onSubmit={handleUpdatePatient}
              onCancel={() => setEditingPatient(null)}
              title="Editar Paciente"
            />
          </div>
        </div>,
      document.body)}

      {/* ── Modal: Delete Confirm ── */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showDeleteConfirm && (
            <motion.div
              className="portal-overlay"
              style={{ animation: 'none' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => { if (e.target === e.currentTarget) setShowDeleteConfirm(null); }}
            >
              <motion.div
                className="portal-modal"
                style={{ maxWidth: 440, animation: 'none' }}
                variants={heroScaleIn}
                initial="hidden"
                animate="show"
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
              >
                <div className="p2-delete-icon-wrap">
                  <div className="p2-delete-icon"><AlertCircle size={32} /></div>
                </div>
                <div className="p2-delete-text">
                  <h3>Confirmar Exclusão</h3>
                  <p>Tem certeza que deseja excluir este paciente?</p>
                  <p className="p2-warn">Esta ação não pode ser desfeita.</p>
                </div>
                <div className="p2-modal-footer">
                  <button className="p2-btn p2-btn-secondary" onClick={() => setShowDeleteConfirm(null)}>Cancelar</button>
                  <button className="p2-btn p2-btn-danger" onClick={() => handleConfirmDelete(showDeleteConfirm)}>
                    <Trash2 size={14} className="p2-btn-icon" /> Excluir
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
      document.body)}

      {/* ── Modal: User Management ── */}
      {showUserManagementModal && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowUserManagementModal(null); }}>
          <div className="portal-modal" style={{ maxWidth: 440 }}>
            <div className="p2-modal-header">
              <h3 className="p2-modal-title">Gerenciar Acesso</h3>
              <button className="p2-modal-close" onClick={() => setShowUserManagementModal(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="p2-modal-body">
              <div className="p2-user-mgmt-info">
                <div className="p2-user-mgmt-patient">
                  <h4>{showUserManagementModal.name}</h4>
                  {showUserManagementModal.email && (
                    <p><Mail size={14} /> {showUserManagementModal.email}</p>
                  )}
                </div>
                <span className={`p2-badge ${!showUserManagementModal.user_auth ? 'neutral' : showUserManagementModal.user_status === 'active' ? 'info' : 'danger'}`}>
                  {!showUserManagementModal.user_auth ? (
                    <><UserX size={12} /> Sem usuário</>
                  ) : showUserManagementModal.user_status === 'active' ? (
                    <><UserCheck size={12} /> Ativo</>
                  ) : (
                    <><UserX size={12} /> Inativo</>
                  )}
                </span>
              </div>

              <div className="p2-user-mgmt-actions">
                {!showUserManagementModal.user_auth ? (
                  <button
                    className="p2-btn p2-btn-primary"
                    onClick={async () => { try { await handleSyncUser(showUserManagementModal.id, 'create'); } catch {} }}
                    disabled={syncingUser === showUserManagementModal.id || !showUserManagementModal.email}
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    {syncingUser === showUserManagementModal.id ? (
                      <><Loader2 size={16} className="p2-spinning" /> Criando...</>
                    ) : (
                      <><UserPlus size={16} /> Criar Usuário de Acesso</>
                    )}
                  </button>
                ) : (
                  <>
                    {showUserManagementModal.user_status === 'active' ? (
                      <button
                        className="p2-btn p2-btn-secondary"
                        onClick={() => handleToggleUserStatus(showUserManagementModal.id, 'active')}
                        disabled={syncingUser === showUserManagementModal.id}
                        style={{ width: '100%', justifyContent: 'center' }}
                      >
                        {syncingUser === showUserManagementModal.id ? (
                          <><Loader2 size={16} className="p2-spinning" /> Desativando...</>
                        ) : (
                          <><UserX size={16} /> Desativar Usuário</>
                        )}
                      </button>
                    ) : (
                      <button
                        className="p2-btn p2-btn-primary"
                        onClick={() => handleToggleUserStatus(showUserManagementModal.id, 'inactive')}
                        disabled={syncingUser === showUserManagementModal.id}
                        style={{ width: '100%', justifyContent: 'center' }}
                      >
                        {syncingUser === showUserManagementModal.id ? (
                          <><Loader2 size={16} className="p2-spinning" /> Ativando...</>
                        ) : (
                          <><UserCheck size={16} /> Ativar Usuário</>
                        )}
                      </button>
                    )}
                    {showUserManagementModal.user_auth && (
                      <button
                        className="p2-btn p2-btn-secondary"
                        onClick={() => handleResendCredentials(showUserManagementModal.id)}
                        disabled={resendingEmail || !showUserManagementModal.email}
                        style={{ width: '100%', justifyContent: 'center' }}
                      >
                        {resendingEmail ? (
                          <><Loader2 size={16} className="p2-spinning" /> Reenviando...</>
                        ) : (
                          <><Mail size={16} /> Reenviar Credenciais</>
                        )}
                      </button>
                    )}
                  </>
                )}
              </div>

              {!showUserManagementModal.email && (
                <div className="p2-user-mgmt-warning">
                  Este paciente não possui email cadastrado. É necessário ter um email para criar ou gerenciar o acesso.
                </div>
              )}
            </div>
            <div className="p2-modal-footer">
              <button className="p2-btn p2-btn-secondary" onClick={() => { setShowUserManagementModal(null); fetchPatients(pagination.page, searchTerm, statusFilter, false); }}>
                Fechar
              </button>
            </div>
          </div>
        </div>,
      document.body)}

      {/* Alert tooltip via portal */}
      {alertTooltip && createPortal(
        <div style={{
          position: 'fixed',
          top: alertTooltip.y - 12,
          left: alertTooltip.x,
          transform: 'translate(-50%, -100%)',
          width: 260,
          padding: '10px 14px',
          background: '#fffbeb',
          border: '1px solid #fcd34d',
          borderRadius: '10px',
          fontSize: '.75rem',
          lineHeight: 1.5,
          color: '#92400e',
          boxShadow: '0 6px 20px rgba(245,158,11,.15)',
          zIndex: 2147483647,
          pointerEvents: 'none',
        }}>
          Este paciente ainda não recebeu a anamnese inicial. Isso pode dificultar o processo da consulta.
          <div style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', border: '6px solid transparent', borderTopColor: '#fcd34d' }} />
        </div>,
      document.body)}
    </motion.div>
  );
}
