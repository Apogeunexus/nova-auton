'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, User as UserIcon, Check, Calendar, Sparkles } from 'lucide-react';
import type { ChatInit } from '../types';
import { DEFAULT_AGENT_ID } from '../types';
import { AGENTS } from '../data/agents';
import { usePatients, PatientOption } from '../hooks/usePatients';
import { usePatientConsultations } from '../hooks/usePatientConsultations';
import { heroScaleIn } from '@/components/home2/motion';
import AgentIcon from './AgentIcon';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (init: ChatInit) => void;
  folderId?: string | null;
}

export default function NewChatModal({ open, onClose, onCreate, folderId }: Props) {
  const { patients } = usePatients();
  const [selectedPatient, setSelectedPatient] = useState<PatientOption | null>(null);
  const [patientSearch, setPatientSearch] = useState('');
  const [showPatientList, setShowPatientList] = useState(false);
  const [selectedConsultationId, setSelectedConsultationId] = useState<string | ''>('');
  const [selectedAgentId, setSelectedAgentId] = useState<string>(DEFAULT_AGENT_ID);
  const searchRef = useRef<HTMLInputElement>(null);

  const { consultations, loading: loadingConsultations } = usePatientConsultations(
    selectedPatient?.id ?? null,
  );

  useEffect(() => {
    if (!open) return;
    setSelectedPatient(null);
    setPatientSearch('');
    setShowPatientList(false);
    setSelectedConsultationId('');
    setSelectedAgentId(DEFAULT_AGENT_ID);
    setTimeout(() => searchRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const filteredPatients = useMemo(() => {
    const term = patientSearch.trim().toLowerCase();
    if (!term) return patients.slice(0, 50);
    return patients
      .filter((p) => p.name.toLowerCase().includes(term) || (p.email ?? '').toLowerCase().includes(term))
      .slice(0, 50);
  }, [patients, patientSearch]);

  const canCreate = !!selectedPatient;

  const handleCreate = () => {
    if (!selectedPatient) return;
    const selectedConsultation = consultations.find((c) => c.id === selectedConsultationId);
    onCreate({
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      consultationId: selectedConsultation?.id,
      consultationLabel: selectedConsultation?.label,
      agentId: selectedAgentId,
      folderId: folderId ?? null,
    });
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
    <motion.div
      className="cia-modal-overlay"
      style={{ animation: 'none' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        className="cia-modal-card"
        style={{ animation: 'none' }}
        variants={heroScaleIn}
        initial="hidden"
        animate="show"
        exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
        role="dialog"
        aria-modal="true"
        aria-label="Criar novo chat"
      >
        <div className="cia-modal-header">
          <div>
            <h2 className="cia-modal-title">Novo chat</h2>
            <p className="cia-modal-subtitle">
              Escolha o paciente, uma consulta (opcional) e o agente treinado para iniciar.
            </p>
          </div>
          <button
            onClick={onClose}
            className="cia-modal-close"
            aria-label="Fechar"
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        <div className="cia-modal-body">
          {/* Paciente */}
          <div className="cia-field">
            <label className="cia-field-label cia-field-label-required">
              <UserIcon size={13} /> Paciente
            </label>
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--cia-text-muted)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  ref={searchRef}
                  type="text"
                  className="cia-input"
                  placeholder="Busque pelo nome do paciente..."
                  value={patientSearch}
                  onChange={(e) => {
                    setPatientSearch(e.target.value);
                    setSelectedPatient(null);
                    setShowPatientList(true);
                  }}
                  onFocus={() => setShowPatientList(true)}
                  style={{ paddingLeft: 38 }}
                />
              </div>
              {showPatientList && patientSearch && !selectedPatient && (
                <div className="cia-dropdown">
                  {filteredPatients.length === 0 ? (
                    <div className="cia-dropdown-empty">Nenhum paciente encontrado</div>
                  ) : (
                    filteredPatients.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="cia-dropdown-item"
                        onClick={() => {
                          setSelectedPatient(p);
                          setPatientSearch(p.name);
                          setShowPatientList(false);
                        }}
                      >
                        <span className="cia-dropdown-item-title">{p.name}</span>
                        {(p.email || p.phone) && (
                          <span className="cia-dropdown-item-sub">
                            {[p.email, p.phone].filter(Boolean).join(' · ')}
                          </span>
                        )}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
            {selectedPatient && (
              <div className="cia-selected-chip">
                <Check size={12} />
                <span>{selectedPatient.name}</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPatient(null);
                    setPatientSearch('');
                    searchRef.current?.focus();
                  }}
                  aria-label="Limpar paciente"
                >
                  <X size={12} />
                </button>
              </div>
            )}
          </div>

          {/* Consulta */}
          <div className="cia-field">
            <label className="cia-field-label">
              <Calendar size={13} /> Consulta específica <span className="cia-optional">(opcional)</span>
            </label>
            <select
              className="cia-input"
              disabled={!selectedPatient || loadingConsultations}
              value={selectedConsultationId}
              onChange={(e) => setSelectedConsultationId(e.target.value)}
            >
              <option value="">
                {!selectedPatient
                  ? 'Selecione um paciente primeiro'
                  : loadingConsultations
                  ? 'Carregando consultas…'
                  : consultations.length === 0
                  ? 'Nenhuma consulta encontrada — nenhuma específica'
                  : 'Nenhuma consulta específica'}
              </option>
              {consultations.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Agente */}
          <div className="cia-field">
            <label className="cia-field-label cia-field-label-required">
              <Sparkles size={13} /> Agente treinado
            </label>
            <div className="cia-agent-grid">
              {AGENTS.map((a) => {
                const selected = a.id === selectedAgentId;
                return (
                  <button
                    key={a.id}
                    type="button"
                    className={`cia-agent-card ${selected ? 'is-selected' : ''}`}
                    onClick={() => setSelectedAgentId(a.id)}
                    style={selected && a.accent ? { borderColor: a.accent } : undefined}
                  >
                    <span
                      className="cia-agent-icon"
                      style={a.accent ? { background: `${a.accent}1a`, color: a.accent } : undefined}
                    >
                      <AgentIcon icon={a.icon} size={18} />
                    </span>
                    <span className="cia-agent-card-texts">
                      <span className="cia-agent-card-name">{a.name}</span>
                      <span className="cia-agent-card-desc">{a.description}</span>
                    </span>
                    {selected && (
                      <span className="cia-agent-card-check" style={a.accent ? { color: a.accent } : undefined}>
                        <Check size={14} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="cia-modal-footer">
          {!canCreate && (
            <span className="cia-modal-hint">Selecione um paciente para continuar.</span>
          )}
          <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
            <button type="button" className="cia-btn cia-btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button
              type="button"
              className="cia-btn cia-btn-primary"
              onClick={handleCreate}
              disabled={!canCreate}
            >
              Criar chat
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
