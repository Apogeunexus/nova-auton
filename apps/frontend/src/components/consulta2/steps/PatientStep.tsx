'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import { LayoutGroup, motion } from 'framer-motion';
import { PatientPickCard } from '../cards/PatientPickCard';
import { gatewayClient } from '@/lib/gatewayClient';
import { PatientForm } from '@/components/patients/PatientForm';
import type { PatientReturnType, WizardPatient } from '@/hooks/useNovaConsultaWizard';

const USE_MOCK = true;

const MOCK_PATIENTS: WizardPatient[] = [
  { id: 'p1', name: 'Ana Silva', email: 'ana@exemplo.com', phone: '(11) 99999-1111', status: 'active', created_at: '2025-04-10T10:00:00Z' },
  { id: 'p2', name: 'Bruno Costa', email: 'bruno@exemplo.com', phone: '(11) 99999-2222', status: 'active', created_at: '2025-03-22T14:30:00Z' },
  { id: 'p3', name: 'Camila Ferreira', email: 'camila@exemplo.com', phone: '(11) 99999-3333', status: 'active', created_at: '2025-02-15T09:15:00Z' },
  { id: 'p4', name: 'Diego Oliveira', email: 'diego@exemplo.com', phone: '(11) 99999-4444', status: 'inactive', created_at: '2024-11-03T16:45:00Z' },
  { id: 'p5', name: 'Eduarda Rocha', email: 'eduarda@exemplo.com', phone: '(11) 99999-5555', status: 'active', created_at: '2026-01-08T11:20:00Z' },
];

interface PatientsResponse {
  patients?: WizardPatient[];
  success?: boolean;
}

interface PatientStepProps {
  patient: WizardPatient | null;
  returnType: PatientReturnType;
  onSelect: (p: WizardPatient) => void;
  onReturnTypeChange: (t: PatientReturnType) => void;
}

export function PatientStep({ patient, returnType, onSelect, onReturnTypeChange }: PatientStepProps) {
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<WizardPatient[]>([]);
  const [loading, setLoading] = useState(false);
  const [showNewPatient, setShowNewPatient] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchPatients = useCallback(async (q: string) => {
    setLoading(true);
    if (USE_MOCK) {
      const term = q.trim().toLowerCase();
      const filtered = term
        ? MOCK_PATIENTS.filter(
            (p) =>
              p.name.toLowerCase().includes(term) ||
              (p.email ?? '').toLowerCase().includes(term),
          )
        : MOCK_PATIENTS;
      setItems(filtered);
      setLoading(false);
      return;
    }
    try {
      const params = new URLSearchParams({ limit: '20', ...(q ? { search: q } : {}) });
      const data = await gatewayClient.get<PatientsResponse>(`/patients?${params.toString()}`);
      if (data?.success !== false) {
        setItems(data?.patients ?? []);
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchPatients(search), 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search, fetchPatients]);

  const handleCreate = useCallback(
    async (data: any) => {
      if (USE_MOCK) {
        const novo: WizardPatient = {
          id: `new-${Date.now()}`,
          name: data.name ?? 'Novo paciente',
          email: data.email,
          phone: data.phone,
          status: 'active',
          created_at: new Date().toISOString(),
        };
        setItems((prev) => [novo, ...prev]);
        onSelect(novo);
        setShowNewPatient(false);
        return;
      }
      try {
        const resp: any = await gatewayClient.post('/patients', data);
        const created = resp?.patient ?? resp;
        if (created?.id) {
          onSelect(created as WizardPatient);
          setShowNewPatient(false);
        }
      } catch {
        /* form mostra erros */
      }
    },
    [onSelect],
  );

  const pillItems = useMemo(
    () =>
      [
        { key: 'novo' as PatientReturnType, label: 'Primeira consulta' },
        { key: 'retorno' as PatientReturnType, label: 'Consulta de retorno' },
      ] as const,
    [],
  );

  return (
    <>
      <div className="nc2-step__header">
        <span className="nc2-step__kicker">Etapa 3 · Paciente</span>
        <h2 className="nc2-step__title">Quem será atendido?</h2>
        <p className="nc2-step__subtitle">
          Busque pelo nome ou e-mail. Se o paciente ainda não estiver cadastrado, crie o registro em poucos cliques.
        </p>
      </div>

      <div className="nc2-patient-search">
        <div className="nc2-patient-search__input-wrap">
          <Search size={16} className="nc2-patient-search__icon" aria-hidden />
          <input
            type="search"
            className="nc2-patient-search__input"
            placeholder="Buscar paciente por nome ou e-mail..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          type="button"
          className="nc2-btn nc2-btn--new-patient"
          onClick={() => setShowNewPatient(true)}
        >
          <UserPlus size={14} />
          Novo paciente
        </button>
      </div>

      <div className="nc2-patient-list">
        {loading && items.length === 0 ? (
          <div className="nc2-tab-empty">Buscando pacientes...</div>
        ) : items.length === 0 ? (
          <div className="nc2-tab-empty">
            Nenhum paciente encontrado. {search ? 'Tente outro termo ou cadastre um novo.' : 'Cadastre o primeiro paciente para começar.'}
          </div>
        ) : (
          items.map((p, i) => (
            <PatientPickCard
              key={p.id}
              index={i}
              patient={p}
              selected={patient?.id === p.id}
              onSelect={() => onSelect(p)}
            />
          ))
        )}
      </div>

      <LayoutGroup id="nc2-return-type">
        <div className="nc2-pill-group" role="radiogroup" aria-label="Tipo de consulta">
          {pillItems.map((item) => {
            const active = returnType === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onReturnTypeChange(item.key)}
                className={`nc2-pill${active ? ' is-active' : ''}`}
              >
                {active ? <motion.span layoutId="nc2-return-pill" className="nc2-pill__bg" aria-hidden /> : null}
                {item.label}
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {showNewPatient ? (
        <NewPatientDrawer onClose={() => setShowNewPatient(false)} onSubmit={handleCreate} />
      ) : null}
    </>
  );
}

// ─── New Patient Drawer (portal-ish overlay) ──────────────────────────────

function NewPatientDrawer({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (data: any) => void | Promise<void>;
}) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <>
      <motion.div
        className="nc2-drawer-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.aside
        className="nc2-drawer"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        role="dialog"
        aria-label="Cadastrar novo paciente"
      >
        <div className="nc2-drawer__body nc2-drawer__body--flush">
          <PatientForm onSubmit={onSubmit} onCancel={onClose} title="Novo paciente" />
        </div>
      </motion.aside>
    </>
  );
}
