'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { gatewayClient } from '@/lib/gatewayClient';
import Link from 'next/link';
import {
  ArrowLeft, Mail, Phone, Activity, ClipboardList, FileText,
  FlaskConical, Camera, Utensils, Pill, Construction, LayoutDashboard
} from 'lucide-react';
import './detalhes.css';
import VisaoGeralTab from './tabs/VisaoGeralTab';
import AcompanhamentoTab from './tabs/AcompanhamentoTab';
import HistoricoConsultasTab from './tabs/HistoricoConsultasTab';
import AnamneseGeralTab from './tabs/AnamneseGeralTab';
import PrescricaoTab from './tabs/PrescricaoTab';
import ExamesTab from './tabs/ExamesTab';
import EvolucaoFotograficaTab from './tabs/EvolucaoFotograficaTab';
import ProtocoloAlimentarTab from './tabs/ProtocoloAlimentarTab';

// ── Types ────────────────────────────────────────────
interface Patient {
  id: string;
  doctor_id: string;
  name: string;
  email?: string;
  phone?: string;
  city?: string;
  state?: string;
  birth_date?: string;
  gender?: string;
  cpf?: string;
  address?: string;
  status: string;
  created_at: string;
  updated_at: string;
  profile_pic?: string;
}

interface PatientMetrics {
  media_sono: { score: number; tempo_medio_horas?: number } | null;
  atividade_fisica: { score: number; tempo_medio_horas?: number; intensidade_media?: number } | null;
  alimentacao: { score: number; refeicoes_media?: number; agua_media_litros?: number } | null;
  equilibrio_geral: number | null;
  total_registros: number;
  periodo_dias: number;
}

// ── Tab definitions ──────────────────────────────────
const TABS = [
  { id: 'visao-geral', label: 'Visão Geral', icon: LayoutDashboard },
  { id: 'historico', label: 'Histórico de Consultas', icon: ClipboardList },
  { id: 'anamnese', label: 'Anamnese Geral', icon: FileText },
  { id: 'prescricao', label: 'Prescrição', icon: Pill },
  { id: 'exames', label: 'Exames Laboratoriais', icon: FlaskConical },
  { id: 'evolucao', label: 'Evolução Fotográfica', icon: Camera },
  { id: 'protocolo', label: 'Protocolo Alimentar', icon: Utensils },
] as const;

type TabId = typeof TABS[number]['id'];

// ── Placeholder component ────────────────────────────
function TabPlaceholder({ label }: { label: string }) {
  return (
    <div className="det-placeholder">
      <div className="det-placeholder-icon">
        <Construction size={28} />
      </div>
      <h3>{label}</h3>
      <p>Esta seção está sendo desenvolvida e estará disponível em breve.</p>
    </div>
  );
}

// ── Main Content ─────────────────────────────────────
function PatientDetailsContent() {
  const searchParams = useSearchParams();
  const id = searchParams?.get('id') ?? '';

  const [patient, setPatient] = useState<Patient | null>(null);
  const [metrics, setMetrics] = useState<PatientMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('visao-geral');

  useEffect(() => {
    if (!id) {
      setError('ID do paciente não informado');
      setLoading(false);
      return;
    }
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [patientRes, metricsRes] = await Promise.all([
          gatewayClient.get<{ success: boolean; patient: Patient }>(`/patients/${id}`),
          gatewayClient.get<{ success: boolean; metrics: PatientMetrics }>(`/patients/${id}/metrics?dias=90`)
        ]);
        if (!patientRes.success || !patientRes.patient) {
          setError(patientRes.error || 'Paciente não encontrado');
          return;
        }
        setPatient(patientRes.patient);
        if (metricsRes.success && metricsRes.metrics) {
          setMetrics(metricsRes.metrics);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro ao carregar dados');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  // ── Loading state ──
  if (loading) {
    return (
      <div className="det-page">
        <div className="det-loading">
          <div className="det-spinner" />
          <span className="det-loading-text">Carregando detalhes do paciente...</span>
        </div>
      </div>
    );
  }

  // ── Error state ──
  if (error || !patient) {
    return (
      <div className="det-page">
        <Link href="/pacientes-2/" className="det-back">
          <ArrowLeft size={16} />
          Voltar
        </Link>
        <div className="det-error">
          <p className="det-error-title">{error || 'Paciente não encontrado'}</p>
          <Link href="/pacientes-2/" className="det-btn det-btn-primary">
            <ArrowLeft size={16} />
            Voltar à lista
          </Link>
        </div>
      </div>
    );
  }

  const initials = patient.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // ── Render tab content ──
  const renderTabContent = () => {
    switch (activeTab) {
      case 'visao-geral':
        return <VisaoGeralTab patient={patient} metrics={metrics} patientId={patient.id} />;
      case 'historico':
        return <HistoricoConsultasTab patientId={patient.id} />;
      case 'anamnese':
        return <AnamneseGeralTab patientId={patient.id} />;
      case 'prescricao':
        return <PrescricaoTab patientId={patient.id} />;
      case 'exames':
        return <ExamesTab patientId={patient.id} />;
      case 'evolucao':
        return <EvolucaoFotograficaTab patientId={patient.id} />;
      case 'protocolo':
        return <ProtocoloAlimentarTab patientId={patient.id} />;
      default:
        return null;
    }
  };

  return (
    <div className="det-page">
      {/* Back */}
      <Link href="/pacientes-2/" className="det-back">
        <ArrowLeft size={16} />
        Voltar à lista
      </Link>

      {/* Patient Header */}
      <div className="det-header">
        <div className="det-avatar">
          {patient.profile_pic ? (
            <img src={patient.profile_pic} alt={patient.name} />
          ) : (
            <div className="det-avatar-placeholder">{initials}</div>
          )}
        </div>

        <div className="det-patient-info">
          <h1 className="det-patient-name">{patient.name}</h1>
          <div className="det-patient-meta">
            {patient.email && (
              <span className="det-meta-item">
                <Mail size={14} />
                {patient.email}
              </span>
            )}
            {patient.phone && (
              <span className="det-meta-item">
                <Phone size={14} />
                {patient.phone}
              </span>
            )}
          </div>
        </div>

        <div className="det-header-badges">
          <span className={`det-badge ${patient.status === 'active' ? 'success' : patient.status === 'inactive' ? 'danger' : 'neutral'}`}>
            {patient.status === 'active' ? 'Ativo' : patient.status === 'inactive' ? 'Inativo' : 'Arquivado'}
          </span>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="det-tabs-bar">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`det-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="det-tab-content" key={activeTab}>
        {renderTabContent()}
      </div>
    </div>
  );
}

// ── Page Export ───────────────────────────────────────
export default function PatientDetailsPage() {
  return (
    <Suspense fallback={
      <div className="det-page">
        <div className="det-loading">
          <div className="det-spinner" />
          <span className="det-loading-text">Carregando...</span>
        </div>
      </div>
    }>
      <PatientDetailsContent />
    </Suspense>
  );
}
