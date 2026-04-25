'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Ban } from 'lucide-react';
import { Encaminhamento } from '@/lib/mock-rede-apoio';
import '@/app/rede-apoio/rede-apoio.css';

interface RejectionModalProps {
  encaminhamento?: Encaminhamento;
  pacienteNome?: string;
  medicoOrigemNome?: string;
  onClose: () => void;
  onConfirm: (motivo: string, detalhes: string) => void;
}

const MOTIVOS_REJEICAO: { value: string; label: string }[] = [
  { value: 'agenda_indisponivel', label: 'Agenda sem disponibilidade' },
  { value: 'fora_especialidade', label: 'Caso fora da minha especialidade/área de atuação' },
  { value: 'informacoes_insuficientes', label: 'Informações clínicas insuficientes no encaminhamento' },
  { value: 'fora_regiao', label: 'Paciente fora da minha região de atendimento' },
  { value: 'perfil_inadequado', label: 'Perfil do paciente não adequado' },
  { value: 'outro', label: 'Outro (descrever abaixo)' },
];

export function RejectionModal({
  encaminhamento,
  pacienteNome,
  medicoOrigemNome,
  onClose,
  onConfirm,
}: RejectionModalProps) {
  const [motivoSelecionado, setMotivoSelecionado] = useState('');
  const [detalhes, setDetalhes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const displayPaciente = pacienteNome ?? encaminhamento?.paciente.nome;
  const displayMedicoOrigem = medicoOrigemNome ?? encaminhamento?.medico_origem.nome;

  function handleConfirm() {
    const newErrors: Record<string, string> = {};

    if (!motivoSelecionado) {
      newErrors.motivo = 'Selecione um motivo';
    }
    if (motivoSelecionado === 'outro' && !detalhes.trim()) {
      newErrors.detalhes = 'Descreva o motivo da rejeição';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const motivoLabel =
      MOTIVOS_REJEICAO.find((m) => m.value === motivoSelecionado)?.label ?? motivoSelecionado;
    onConfirm(motivoLabel, detalhes.trim());
    onClose();
  }

  const modalContent = (
    <div className="rede-apoio-modal-overlay" onClick={onClose}>
      <div className="rede-apoio-modal" onClick={(e) => e.stopPropagation()}>
        <div className="rede-apoio-modal-header">
          <h2>Recusar Encaminhamento</h2>
          <button className="rede-apoio-modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="rede-apoio-modal-body">
          {(displayPaciente || displayMedicoOrigem) && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                padding: '12px 16px',
                background: 'rgba(30, 58, 95, 0.04)',
                borderRadius: 12,
              }}
            >
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Você está recusando o encaminhamento{displayPaciente ? ' de:' : ''}
              </div>
              {displayPaciente && (
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                  {displayPaciente}
                </div>
              )}
              {displayMedicoOrigem && (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Enviado por <strong>{displayMedicoOrigem}</strong>
                </div>
              )}
            </div>
          )}

          <div className="rede-apoio-field">
            <label className="rede-apoio-label rede-apoio-label-required">
              Motivo da rejeição
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
              {MOTIVOS_REJEICAO.map((opt) => (
                <label
                  key={opt.value}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 12px',
                    border: `1px solid ${
                      motivoSelecionado === opt.value
                        ? 'var(--accent-color, #1e3a5f)'
                        : 'var(--border-color, #C4D9E5)'
                    }`,
                    borderRadius: 10,
                    cursor: 'pointer',
                    background:
                      motivoSelecionado === opt.value
                        ? 'rgba(30, 58, 95, 0.05)'
                        : 'transparent',
                    transition: 'all 0.15s ease',
                    fontSize: '0.85rem',
                    color: 'var(--text-primary)',
                  }}
                >
                  <input
                    type="radio"
                    name="motivo-rejeicao"
                    value={opt.value}
                    checked={motivoSelecionado === opt.value}
                    onChange={() => {
                      setMotivoSelecionado(opt.value);
                      setErrors((prev) => ({ ...prev, motivo: '' }));
                    }}
                    style={{ cursor: 'pointer' }}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
            {errors.motivo && <span className="rede-apoio-field-error">{errors.motivo}</span>}
          </div>

          <div className="rede-apoio-field">
            <label className="rede-apoio-label">
              {motivoSelecionado === 'outro'
                ? 'Descreva com suas palavras'
                : 'Detalhes adicionais (opcional)'}
              {motivoSelecionado === 'outro' && (
                <span style={{ color: 'var(--danger-color, #dc2626)', marginLeft: 4 }}>*</span>
              )}
            </label>
            <textarea
              className="rede-apoio-textarea"
              placeholder="Explique com suas próprias palavras o motivo da rejeição..."
              value={detalhes}
              onChange={(e) => {
                setDetalhes(e.target.value);
                setErrors((prev) => ({ ...prev, detalhes: '' }));
              }}
              rows={4}
            />
            {errors.detalhes && (
              <span className="rede-apoio-field-error">{errors.detalhes}</span>
            )}
          </div>
        </div>

        <div className="rede-apoio-modal-footer">
          <button className="rede-apoio-btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="rede-apoio-btn-danger" onClick={handleConfirm}>
            <Ban size={16} />
            Confirmar Rejeição
          </button>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
}
