'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Inbox, Send, Users, CheckCircle, Clock, AlertCircle, FileText, Download } from 'lucide-react';
import { ReferralCard } from '@/components/rede-apoio/ReferralCard';
import { MOCK_ENCAMINHAMENTOS, Encaminhamento, getInitials, getAvatarColor } from '@/lib/mock-rede-apoio';
import '../rede-apoio.css';

type TabType = 'enviados' | 'recebidos' | 'colaboracoes' | 'notas-fiscais';

interface NotaFiscal {
  id: string;
  numero: string;
  paciente: string;
  valor: string;
  data: string;
  status: 'emitida' | 'cancelada' | 'pendente';
  tipo: 'NFS-e' | 'Recibo';
}

const MOCK_NOTAS_FISCAIS: NotaFiscal[] = [
  { id: 'nf-001', numero: 'NFS-2026/0042', paciente: 'Joao Silva', valor: 'R$ 350,00', data: '2026-04-15', status: 'emitida', tipo: 'NFS-e' },
  { id: 'nf-002', numero: 'NFS-2026/0041', paciente: 'Ana Costa', valor: 'R$ 280,00', data: '2026-04-12', status: 'emitida', tipo: 'NFS-e' },
  { id: 'nf-003', numero: 'NFS-2026/0040', paciente: 'Pedro Oliveira', valor: 'R$ 350,00', data: '2026-04-10', status: 'emitida', tipo: 'NFS-e' },
  { id: 'nf-004', numero: 'REC-2026/0015', paciente: 'Maria Santos', valor: 'R$ 200,00', data: '2026-04-08', status: 'emitida', tipo: 'Recibo' },
  { id: 'nf-005', numero: 'NFS-2026/0039', paciente: 'Carlos Lima', valor: 'R$ 350,00', data: '2026-04-05', status: 'cancelada', tipo: 'NFS-e' },
  { id: 'nf-006', numero: 'NFS-2026/0038', paciente: 'Fernanda Almeida', valor: 'R$ 420,00', data: '2026-04-01', status: 'emitida', tipo: 'NFS-e' },
  { id: 'nf-007', numero: 'REC-2026/0014', paciente: 'Gabriel Rodrigues', valor: 'R$ 180,00', data: '2026-03-28', status: 'emitida', tipo: 'Recibo' },
  { id: 'nf-008', numero: 'NFS-2026/0037', paciente: 'Joao Silva', valor: 'R$ 350,00', data: '2026-03-25', status: 'emitida', tipo: 'NFS-e' },
  { id: 'nf-009', numero: 'NFS-2026/0036', paciente: 'Ana Costa', valor: 'R$ 280,00', data: '2026-03-20', status: 'pendente', tipo: 'NFS-e' },
  { id: 'nf-010', numero: 'REC-2026/0013', paciente: 'Pedro Oliveira', valor: 'R$ 200,00', data: '2026-03-15', status: 'emitida', tipo: 'Recibo' },
];

interface Colaboracao {
  id: string;
  paciente: string;
  medicos: { nome: string; especialidade: string; etapa: string; status: 'concluida' | 'em_andamento' | 'pendente' }[];
  created_at: string;
  status: 'em_andamento' | 'concluida';
}

const MOCK_COLABORACOES: Colaboracao[] = [
  {
    id: 'col-1', paciente: 'Gabriel Rodrigues', created_at: '2026-04-10', status: 'em_andamento',
    medicos: [
      { nome: 'Dr. Gustavo Henrique', especialidade: 'Clínica Geral', etapa: 'Análise', status: 'concluida' },
      { nome: 'Dra. Mariana Vasconcelos', especialidade: 'Psiquiatria', etapa: 'Livro da Vida', status: 'em_andamento' },
      { nome: 'Dra. Beatriz Moura', especialidade: 'Nutrição', etapa: 'Alimentação', status: 'pendente' },
    ],
  },
  {
    id: 'col-2', paciente: 'Maria Santos', created_at: '2026-04-05', status: 'concluida',
    medicos: [
      { nome: 'Dr. Gustavo Henrique', especialidade: 'Clínica Geral', etapa: 'Análise', status: 'concluida' },
      { nome: 'Dr. Rafael Campos', especialidade: 'Cardiologia', etapa: 'Diagnóstico', status: 'concluida' },
      { nome: 'Dra. Isabela Nunes', especialidade: 'Endocrinologia', etapa: 'Suplementação', status: 'concluida' },
    ],
  },
  {
    id: 'col-3', paciente: 'Pedro Oliveira', created_at: '2026-04-08', status: 'em_andamento',
    medicos: [
      { nome: 'Dr. Gustavo Henrique', especialidade: 'Clínica Geral', etapa: 'Análise', status: 'concluida' },
      { nome: 'Dr. Lucas Mendonça', especialidade: 'Ortopedia', etapa: 'Atividade Física', status: 'em_andamento' },
    ],
  },
  {
    id: 'col-4', paciente: 'Ana Costa', created_at: '2026-03-28', status: 'em_andamento',
    medicos: [
      { nome: 'Dr. Gustavo Henrique', especialidade: 'Clínica Geral', etapa: 'Análise', status: 'concluida' },
      { nome: 'Dra. Camila Duarte', especialidade: 'Neurologia', etapa: 'Diagnóstico', status: 'concluida' },
      { nome: 'Dra. Mariana Vasconcelos', especialidade: 'Psiquiatria', etapa: 'Livro da Vida', status: 'em_andamento' },
      { nome: 'Dra. Beatriz Moura', especialidade: 'Nutrição', etapa: 'Alimentação', status: 'pendente' },
    ],
  },
];

export default function EncaminhamentosPage() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') === 'recebidos' ? 'recebidos' : 'enviados';
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [encaminhamentos, setEncaminhamentos] = useState<Encaminhamento[]>(MOCK_ENCAMINHAMENTOS);
  const [toast, setToast] = useState<string | null>(null);

  // Pick up decisions made on the consulta preview page (via localStorage)
  useEffect(() => {
    try {
      const raw = localStorage.getItem('rede-apoio-referral-decisions');
      if (!raw) return;
      type StoredDecision =
        | 'aceito'
        | 'recusado'
        | { status: 'aceito' | 'recusado'; motivo?: string; detalhes?: string };
      const decisions: Record<string, StoredDecision> = JSON.parse(raw);
      if (!Object.keys(decisions).length) return;
      setEncaminhamentos(prev =>
        prev.map(e => {
          const d = decisions[e.id];
          if (!d) return e;
          if (typeof d === 'string') return { ...e, status: d };
          return {
            ...e,
            status: d.status,
            ...(d.motivo ? { motivo_rejeicao: d.motivo } : {}),
            ...(d.detalhes ? { motivo_rejeicao_detalhes: d.detalhes } : {}),
          };
        }),
      );
    } catch {}
    // Show toast if we arrived with ?decided=...
    const decided = searchParams.get('decided');
    if (decided === 'aceito') {
      setToast('Encaminhamento aceito com sucesso!');
      setTimeout(() => setToast(null), 3000);
    } else if (decided === 'recusado') {
      setToast('Encaminhamento recusado.');
      setTimeout(() => setToast(null), 3000);
    }
  }, []);

  const enviados = useMemo(
    () => encaminhamentos.filter((e) => e.medico_origem.id === 'med-current'),
    [encaminhamentos]
  );

  const recebidos = useMemo(
    () => encaminhamentos.filter((e) => e.medico_origem.id !== 'med-current'),
    [encaminhamentos]
  );

  const currentList = activeTab === 'enviados' ? enviados : recebidos;
  const colaboracoesAtivas = MOCK_COLABORACOES.filter(c => c.status === 'em_andamento').length;

  function handleUpdateStatus(
    id: string,
    newStatus: Encaminhamento['status'],
    motivoRejeicao?: string,
    detalhesRejeicao?: string,
  ) {
    setEncaminhamentos((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              status: newStatus,
              ...(motivoRejeicao ? { motivo_rejeicao: motivoRejeicao } : {}),
              ...(detalhesRejeicao ? { motivo_rejeicao_detalhes: detalhesRejeicao } : {}),
            }
          : e,
      ),
    );

    const statusMessages: Record<string, string> = {
      aceito: 'Encaminhamento aceito com sucesso!',
      recusado: 'Encaminhamento recusado.',
      concluido: 'Encaminhamento marcado como concluído!',
      cancelado: 'Encaminhamento cancelado.',
    };

    setToast(statusMessages[newStatus] || 'Status atualizado.');
    setTimeout(() => setToast(null), 3000);
  }

  return (
    <div style={{ padding: 24 }}>
      <Link href="/rede-apoio" className="rede-apoio-back-link">
        <ArrowLeft size={18} />
        Voltar para Rede de Apoio
      </Link>

      {/* Header */}
      <div className="rede-apoio-page-header-floating">
        <div>
          <h1 className="rede-apoio-page-title">Meus Encaminhamentos</h1>
          <p className="rede-apoio-page-subtitle">
            Gerencie os encaminhamentos enviados e recebidos
          </p>
        </div>
        <div className="rede-apoio-page-stats">
          <div className="rede-apoio-stat">
            <div className="rede-apoio-stat-value">{enviados.length}</div>
            <div className="rede-apoio-stat-label">Enviados</div>
          </div>
          <div className="rede-apoio-stat">
            <div className="rede-apoio-stat-value">{recebidos.length}</div>
            <div className="rede-apoio-stat-label">Recebidos</div>
          </div>
          <div className="rede-apoio-stat">
            <div className="rede-apoio-stat-value">
              {encaminhamentos.filter((e) => e.status === 'pendente').length}
            </div>
            <div className="rede-apoio-stat-label">Pendentes</div>
          </div>
          <div className="rede-apoio-stat">
            <div className="rede-apoio-stat-value">{MOCK_COLABORACOES.length}</div>
            <div className="rede-apoio-stat-label">Colaborações</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="rede-apoio-tabs">
        <button
          className={`rede-apoio-tab ${activeTab === 'enviados' ? 'rede-apoio-tab-active' : ''}`}
          onClick={() => setActiveTab('enviados')}
        >
          <Send size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6 }} />
          Enviados ({enviados.length})
        </button>
        <button
          className={`rede-apoio-tab ${activeTab === 'recebidos' ? 'rede-apoio-tab-active' : ''}`}
          onClick={() => setActiveTab('recebidos')}
        >
          <Inbox size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6 }} />
          Recebidos ({recebidos.length})
        </button>
        <button
          className={`rede-apoio-tab ${activeTab === 'colaboracoes' ? 'rede-apoio-tab-active' : ''}`}
          onClick={() => setActiveTab('colaboracoes')}
        >
          <Users size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6 }} />
          Colaborações ({MOCK_COLABORACOES.length})
        </button>
        <button
          className={`rede-apoio-tab ${activeTab === 'notas-fiscais' ? 'rede-apoio-tab-active' : ''}`}
          onClick={() => setActiveTab('notas-fiscais')}
        >
          <FileText size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6 }} />
          Notas Fiscais ({MOCK_NOTAS_FISCAIS.length})
        </button>
      </div>

      {/* List */}
      {activeTab === 'notas-fiscais' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {/* Header da tabela */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.2fr .8fr .7fr .6fr .5fr',
            gap: 8,
            padding: '10px 16px',
            fontSize: 11,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '.05em',
            color: 'var(--text-secondary, #64748b)',
            borderBottom: '1px solid var(--border-color, #e5e7eb)',
          }}>
            <span>Número</span>
            <span>Paciente</span>
            <span>Valor</span>
            <span>Data</span>
            <span>Status</span>
            <span style={{ textAlign: 'center' }}>Ação</span>
          </div>

          {MOCK_NOTAS_FISCAIS.map((nf) => {
            const dt = new Date(nf.data);
            const dataFormatada = `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`;
            const statusColor = nf.status === 'emitida' ? '#16a34a' : nf.status === 'cancelada' ? '#dc2626' : '#d97706';
            const statusBg = nf.status === 'emitida' ? 'rgba(22,163,74,.08)' : nf.status === 'cancelada' ? 'rgba(220,38,38,.08)' : 'rgba(217,119,6,.08)';
            const statusLabel = nf.status === 'emitida' ? 'Emitida' : nf.status === 'cancelada' ? 'Cancelada' : 'Pendente';

            return (
              <div
                key={nf.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1.2fr .8fr .7fr .6fr .5fr',
                  gap: 8,
                  padding: '14px 16px',
                  alignItems: 'center',
                  borderBottom: '1px solid var(--border-color, #f1f5f9)',
                  transition: 'background .15s',
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'rgba(30,58,95,.02)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
              >
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary, #1a1a1a)' }}>
                    {nf.numero}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary, #64748b)' }}>
                    {nf.tipo}
                  </div>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-primary, #1a1a1a)' }}>
                  {nf.paciente}
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary, #1a1a1a)' }}>
                  {nf.valor}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary, #64748b)' }}>
                  {dataFormatada}
                </div>
                <div>
                  <span style={{
                    display: 'inline-block',
                    padding: '3px 10px',
                    borderRadius: 100,
                    fontSize: 11,
                    fontWeight: 600,
                    background: statusBg,
                    color: statusColor,
                  }}>
                    {statusLabel}
                  </span>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <button
                    onClick={() => {
                      const blob = new Blob([`Nota Fiscal: ${nf.numero}\nPaciente: ${nf.paciente}\nValor: ${nf.valor}\nData: ${dataFormatada}\nStatus: ${statusLabel}\nTipo: ${nf.tipo}`], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${nf.numero.replace(/\//g, '-')}.txt`;
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      URL.revokeObjectURL(url);
                    }}
                    disabled={nf.status === 'cancelada'}
                    title={nf.status === 'cancelada' ? 'Nota cancelada' : 'Baixar nota fiscal'}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      border: '1px solid var(--border-color, #e5e7eb)',
                      background: '#fff',
                      color: nf.status === 'cancelada' ? '#d1d5db' : 'var(--primary-color, #1e3a5f)',
                      cursor: nf.status === 'cancelada' ? 'not-allowed' : 'pointer',
                      transition: 'all .15s',
                    }}
                  >
                    <Download size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : activeTab === 'colaboracoes' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {MOCK_COLABORACOES.map(col => {
            const total = col.medicos.length;
            const concluidas = col.medicos.filter(m => m.status === 'concluida').length;
            const progress = Math.round((concluidas / total) * 100);
            return (
              <div key={col.id} style={{ background: '#fff', border: '1px solid var(--c2-border, #e5e7eb)', borderRadius: 12, padding: '1.25rem', transition: 'box-shadow .2s' }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,.06)'; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; }}
              >
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>{col.paciente}</div>
                    <div style={{ fontSize: '.75rem', color: '#94a3b8' }}>Iniciada em {new Date(col.created_at).toLocaleDateString('pt-BR')}</div>
                  </div>
                  <span style={{
                    fontSize: '.6875rem', fontWeight: 600, padding: '4px 12px', borderRadius: 100,
                    background: col.status === 'concluida' ? 'rgba(34,197,94,.1)' : 'rgba(59,130,246,.1)',
                    color: col.status === 'concluida' ? '#16a34a' : '#2563eb',
                  }}>
                    {col.status === 'concluida' ? 'Concluída' : `${progress}% concluído`}
                  </span>
                </div>

                {/* Progress bar */}
                <div style={{ height: 4, background: '#f1f5f9', borderRadius: 2, marginBottom: '1rem', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${progress}%`, background: col.status === 'concluida' ? '#16a34a' : '#2563eb', borderRadius: 2, transition: 'width .4s ease' }} />
                </div>

                {/* Medicos timeline */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {col.medicos.map((med, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {/* Status icon */}
                      <div style={{ width: 28, height: 28, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: med.status === 'concluida' ? 'rgba(34,197,94,.1)' : med.status === 'em_andamento' ? 'rgba(59,130,246,.1)' : '#f1f5f9',
                        color: med.status === 'concluida' ? '#16a34a' : med.status === 'em_andamento' ? '#2563eb' : '#94a3b8',
                      }}>
                        {med.status === 'concluida' ? <CheckCircle size={14} /> : med.status === 'em_andamento' ? <Clock size={14} /> : <AlertCircle size={14} />}
                      </div>
                      {/* Avatar */}
                      <div style={{ width: 32, height: 32, borderRadius: '50%', flexShrink: 0, background: getAvatarColor(med.nome), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '.625rem', fontWeight: 700 }}>
                        {getInitials(med.nome)}
                      </div>
                      {/* Info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '.8125rem', fontWeight: 600, color: '#1e293b' }}>{med.nome}</div>
                        <div style={{ fontSize: '.6875rem', color: '#94a3b8' }}>{med.especialidade}</div>
                      </div>
                      {/* Etapa */}
                      <div style={{ fontSize: '.6875rem', fontWeight: 500, color: '#64748b', background: '#f1f5f9', padding: '3px 10px', borderRadius: 100, flexShrink: 0 }}>
                        {med.etapa}
                      </div>
                      {/* Status label */}
                      <div style={{ fontSize: '.6875rem', fontWeight: 600, flexShrink: 0, width: 85, textAlign: 'right',
                        color: med.status === 'concluida' ? '#16a34a' : med.status === 'em_andamento' ? '#2563eb' : '#94a3b8',
                      }}>
                        {med.status === 'concluida' ? 'Concluída' : med.status === 'em_andamento' ? 'Em andamento' : 'Pendente'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : currentList.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {currentList.map((enc) => (
            <ReferralCard
              key={enc.id}
              encaminhamento={enc}
              tipo={activeTab === 'enviados' ? 'enviado' : 'recebido'}
              onUpdateStatus={handleUpdateStatus}
            />
          ))}
        </div>
      ) : (
        <div className="rede-apoio-empty">
          <Inbox size={48} className="rede-apoio-empty-icon" />
          <h3>
            {activeTab === 'enviados'
              ? 'Nenhum encaminhamento enviado'
              : 'Nenhum encaminhamento recebido'}
          </h3>
          <p>
            {activeTab === 'enviados'
              ? 'Você ainda não encaminhou pacientes para outros profissionais.'
              : 'Você ainda não recebeu encaminhamentos de outros médicos.'}
          </p>
        </div>
      )}

      {toast && <div className="rede-apoio-toast">{toast}</div>}
    </div>
  );
}
