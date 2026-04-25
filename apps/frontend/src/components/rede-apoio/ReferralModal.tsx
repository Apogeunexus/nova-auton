'use client';

import { useState } from 'react';
import { X, Search, Send } from 'lucide-react';
import { ProfissionalRedeApoio, MOCK_PACIENTES, PacienteMock } from '@/lib/mock-rede-apoio';
import { SpecialtyBadge } from './SpecialtyBadge';

interface ReferralModalProps {
  profissional: ProfissionalRedeApoio;
  onClose: () => void;
  onSuccess: () => void;
}

export function ReferralModal({ profissional, onClose, onSuccess }: ReferralModalProps) {
  const [selectedPaciente, setSelectedPaciente] = useState<PacienteMock | null>(null);
  const [pacienteSearch, setPacienteSearch] = useState('');
  const [motivo, setMotivo] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPacienteList, setShowPacienteList] = useState(false);

  const filteredPacientes = MOCK_PACIENTES.filter((p) =>
    p.nome.toLowerCase().includes(pacienteSearch.toLowerCase())
  );

  function handleSelectPaciente(paciente: PacienteMock) {
    setSelectedPaciente(paciente);
    setPacienteSearch(paciente.nome);
    setShowPacienteList(false);
    setErrors((prev) => ({ ...prev, paciente: '' }));
  }

  function handleSubmit() {
    const newErrors: Record<string, string> = {};

    if (!selectedPaciente) {
      newErrors.paciente = 'Selecione um paciente';
    }
    if (!motivo.trim()) {
      newErrors.motivo = 'Informe o motivo do encaminhamento';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Simula sucesso
    onSuccess();
  }

  return (
    <div className="rede-apoio-modal-overlay" onClick={onClose}>
      <div className="rede-apoio-modal" onClick={(e) => e.stopPropagation()}>
        <div className="rede-apoio-modal-header">
          <h2>Encaminhar Paciente</h2>
          <button className="rede-apoio-modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="rede-apoio-modal-body">
          {/* Profissional Info */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 16px',
            background: 'rgba(30, 58, 95, 0.04)',
            borderRadius: 12,
          }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                {profissional.nome}
              </div>
              <div style={{ marginTop: 4 }}>
                <SpecialtyBadge especialidade={profissional.especialidade} size="sm" />
              </div>
            </div>
          </div>

          {/* Paciente Search */}
          <div className="rede-apoio-field">
            <label className="rede-apoio-label rede-apoio-label-required">Paciente</label>
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="text"
                  className="rede-apoio-input"
                  style={{ paddingLeft: 36, width: '100%' }}
                  placeholder="Buscar paciente por nome..."
                  value={pacienteSearch}
                  onChange={(e) => {
                    setPacienteSearch(e.target.value);
                    setSelectedPaciente(null);
                    setShowPacienteList(true);
                  }}
                  onFocus={() => setShowPacienteList(true)}
                />
              </div>
              {showPacienteList && pacienteSearch && !selectedPaciente && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  background: 'var(--card-bg, #fff)',
                  border: '1px solid var(--border-color, #C4D9E5)',
                  borderRadius: 10,
                  marginTop: 4,
                  maxHeight: 200,
                  overflowY: 'auto',
                  zIndex: 10,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                }}>
                  {filteredPacientes.length > 0 ? (
                    filteredPacientes.map((pac) => (
                      <button
                        key={pac.id}
                        type="button"
                        onClick={() => handleSelectPaciente(pac)}
                        style={{
                          display: 'block',
                          width: '100%',
                          padding: '10px 14px',
                          border: 'none',
                          background: 'transparent',
                          textAlign: 'left',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                          color: 'var(--text-primary)',
                          borderBottom: '1px solid var(--border-color, #C4D9E5)',
                          transition: 'background 0.1s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(30,58,95,0.04)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <div style={{ fontWeight: 500 }}>{pac.nome}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                          {pac.email} · {pac.telefone}
                        </div>
                      </button>
                    ))
                  ) : (
                    <div style={{ padding: '12px 14px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Nenhum paciente encontrado
                    </div>
                  )}
                </div>
              )}
            </div>
            {errors.paciente && <span className="rede-apoio-field-error">{errors.paciente}</span>}
          </div>

          {/* Motivo */}
          <div className="rede-apoio-field">
            <label className="rede-apoio-label rede-apoio-label-required">Motivo do Encaminhamento</label>
            <textarea
              className="rede-apoio-textarea"
              placeholder="Descreva o motivo clínico para o encaminhamento..."
              value={motivo}
              onChange={(e) => {
                setMotivo(e.target.value);
                setErrors((prev) => ({ ...prev, motivo: '' }));
              }}
              rows={3}
            />
            {errors.motivo && <span className="rede-apoio-field-error">{errors.motivo}</span>}
          </div>

          {/* Observacoes */}
          <div className="rede-apoio-field">
            <label className="rede-apoio-label">Observações (opcional)</label>
            <textarea
              className="rede-apoio-textarea"
              placeholder="Informações adicionais, exames relevantes, etc."
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              rows={2}
            />
          </div>
        </div>

        <div className="rede-apoio-modal-footer">
          <button className="rede-apoio-btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="rede-apoio-btn-primary" onClick={handleSubmit}>
            <Send size={16} />
            Enviar Encaminhamento
          </button>
        </div>
      </div>
    </div>
  );
}
