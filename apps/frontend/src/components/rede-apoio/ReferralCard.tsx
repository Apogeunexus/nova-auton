'use client';

import { useState } from 'react';
import { Check, X, CheckCircle, Ban, Eye } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Encaminhamento, formatDate, getAvatarColor, getInitials } from '@/lib/mock-rede-apoio';
import { SpecialtyBadge } from './SpecialtyBadge';
import { RejectionModal } from './RejectionModal';

interface ReferralCardProps {
  encaminhamento: Encaminhamento;
  tipo: 'enviado' | 'recebido';
  onUpdateStatus: (
    id: string,
    status: Encaminhamento['status'],
    motivoRejeicao?: string,
    detalhesRejeicao?: string,
  ) => void;
}

const STATUS_LABELS: Record<Encaminhamento['status'], string> = {
  pendente: 'Pendente',
  aceito: 'Aceito',
  recusado: 'Recusado',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
};

export function ReferralCard({ encaminhamento, tipo, onUpdateStatus }: ReferralCardProps) {
  const router = useRouter();
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const { profissional, paciente, medico_origem, status, consulta_id } = encaminhamento;
  const avatarColor = getAvatarColor(tipo === 'enviado' ? profissional.nome : medico_origem.nome);
  const initials = getInitials(tipo === 'enviado' ? profissional.nome : medico_origem.nome);

  const canPreview = tipo === 'recebido' && status === 'pendente' && !!consulta_id;

  const openPreview = () => {
    if (!canPreview) return;
    router.push(`/consultas-2/detalhes?consulta_id=${consulta_id}&referral_id=${encaminhamento.id}`);
  };

  return (
    <>
    <div
      className="rede-apoio-referral-card"
      onClick={canPreview ? openPreview : undefined}
      style={canPreview ? { cursor: 'pointer' } : undefined}
    >
      <div
        className="rede-apoio-avatar"
        style={{ backgroundColor: avatarColor, flexShrink: 0 }}
      >
        <span className="rede-apoio-avatar-text">{initials}</span>
      </div>

      <div className="rede-apoio-referral-info">
        <p className="rede-apoio-referral-patient">
          Paciente: {paciente.nome}
        </p>
        <p className="rede-apoio-referral-meta">
          {tipo === 'enviado' ? (
            <>Para: <strong>{profissional.nome}</strong> · <SpecialtyBadge especialidade={profissional.especialidade} size="sm" /></>
          ) : (
            <>De: <strong>{medico_origem.nome}</strong></>
          )}
          {' · '}
          {formatDate(encaminhamento.created_at)}
        </p>
        <p className="rede-apoio-referral-motivo">
          {encaminhamento.motivo.length > 150
            ? encaminhamento.motivo.substring(0, 150) + '...'
            : encaminhamento.motivo}
        </p>
      </div>

      <div
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <span className={`rede-apoio-status-badge rede-apoio-status-${status}`}>
          {STATUS_LABELS[status]}
        </span>

        <div className="rede-apoio-referral-actions">
          {/* Acoes para encaminhamentos RECEBIDOS pendentes */}
          {tipo === 'recebido' && status === 'pendente' && (
            <>
              <button
                className="rede-apoio-btn-success rede-apoio-btn-sm"
                onClick={() => onUpdateStatus(encaminhamento.id, 'aceito')}
              >
                <Check size={14} />
                Aceitar
              </button>
              <button
                className="rede-apoio-btn-danger rede-apoio-btn-sm"
                onClick={() => setShowRejectionModal(true)}
              >
                <X size={14} />
                Recusar
              </button>
            </>
          )}

          {/* Concluir encaminhamento aceito */}
          {tipo === 'recebido' && status === 'aceito' && (
            <button
              className="rede-apoio-btn-success rede-apoio-btn-sm"
              onClick={() => onUpdateStatus(encaminhamento.id, 'concluido')}
            >
              <CheckCircle size={14} />
              Concluir
            </button>
          )}

          {/* Cancelar encaminhamento enviado pendente */}
          {tipo === 'enviado' && status === 'pendente' && (
            <button
              className="rede-apoio-btn-danger rede-apoio-btn-sm"
              onClick={() => onUpdateStatus(encaminhamento.id, 'cancelado')}
            >
              <Ban size={14} />
              Cancelar
            </button>
          )}
        </div>
      </div>
    </div>

    {showRejectionModal && (
      <RejectionModal
        encaminhamento={encaminhamento}
        onClose={() => setShowRejectionModal(false)}
        onConfirm={(motivo, detalhes) => {
          onUpdateStatus(encaminhamento.id, 'recusado', motivo, detalhes);
        }}
      />
    )}
    </>
  );
}
