'use client';

import { useCallback, useMemo, useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────

export type WizardStep = 'type' | 'mode' | 'patient' | 'schedule' | 'device' | 'review';
export type ConsultaType = 'instantanea' | 'agendamento';
export type ConsultaMode = 'online' | 'presencial';
export type MicMode = 'single' | 'dual';
export type PatientReturnType = 'novo' | 'retorno';

export interface WizardPatient {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  status?: 'active' | 'inactive' | 'archived';
  created_at?: string;
}

export interface WizardState {
  step: WizardStep;
  type: ConsultaType | null;
  mode: ConsultaMode | null;
  patient: WizardPatient | null;
  patientReturnType: PatientReturnType;
  scheduledDate: string;
  scheduledTime: string;
  scheduleObservation: string;
  syncCalendar: boolean;
  micMode: MicMode;
  cameraDeviceId: string | null;
  micDeviceId: string | null;
  patientMicDeviceId: string | null;
  recordingConsent: boolean;
  anamneseSent: boolean;
}

const INITIAL_STATE: WizardState = {
  step: 'type',
  type: null,
  mode: null,
  patient: null,
  patientReturnType: 'novo',
  scheduledDate: '',
  scheduledTime: '',
  scheduleObservation: '',
  syncCalendar: true,
  micMode: 'single',
  cameraDeviceId: null,
  micDeviceId: null,
  patientMicDeviceId: null,
  recordingConsent: false,
  anamneseSent: false,
};

// ─── Step ordering (dynamic based on type) ────────────────────────────────

function computeSteps(type: ConsultaType | null): WizardStep[] {
  if (type === 'agendamento') {
    return ['type', 'mode', 'patient', 'schedule', 'review'];
  }
  // default / instantanea
  return ['type', 'mode', 'patient', 'device', 'review'];
}

// ─── Validation per step ──────────────────────────────────────────────────

function validateStep(state: WizardState): boolean {
  switch (state.step) {
    case 'type':
      return state.type !== null;
    case 'mode':
      return state.mode !== null;
    case 'patient':
      return state.patient !== null;
    case 'schedule':
      return !!state.scheduledDate && !!state.scheduledTime && state.mode !== null;
    case 'device':
      // device is optional — we accept defaults if present
      return true;
    case 'review':
      return state.recordingConsent && state.anamneseSent;
    default:
      return false;
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────

export interface UseNovaConsultaWizardReturn {
  state: WizardState;
  steps: WizardStep[];
  activeIndex: number;
  canContinue: boolean;
  canGoBack: boolean;
  isFirstStep: boolean;
  isLastStep: boolean;
  setState: React.Dispatch<React.SetStateAction<WizardState>>;
  update: <K extends keyof WizardState>(key: K, value: WizardState[K]) => void;
  next: () => void;
  prev: () => void;
  goTo: (step: WizardStep) => void;
  reset: () => void;
}

export function useNovaConsultaWizard(
  initialPartial?: Partial<WizardState>,
): UseNovaConsultaWizardReturn {
  const [state, setState] = useState<WizardState>(() => ({ ...INITIAL_STATE, ...initialPartial }));

  const steps = useMemo(() => computeSteps(state.type), [state.type]);

  const activeIndex = useMemo(() => {
    const idx = steps.indexOf(state.step);
    return idx === -1 ? 0 : idx;
  }, [steps, state.step]);

  const canContinue = useMemo(() => validateStep(state), [state]);
  const canGoBack = activeIndex > 0;
  const isFirstStep = activeIndex === 0;
  const isLastStep = activeIndex === steps.length - 1;

  const update = useCallback(
    <K extends keyof WizardState>(key: K, value: WizardState[K]) => {
      setState((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const next = useCallback(() => {
    setState((prev) => {
      const currentSteps = computeSteps(prev.type);
      const idx = currentSteps.indexOf(prev.step);
      if (idx === -1 || idx >= currentSteps.length - 1) return prev;
      return { ...prev, step: currentSteps[idx + 1] };
    });
  }, []);

  const prev = useCallback(() => {
    setState((prevState) => {
      const currentSteps = computeSteps(prevState.type);
      const idx = currentSteps.indexOf(prevState.step);
      if (idx <= 0) return prevState;
      return { ...prevState, step: currentSteps[idx - 1] };
    });
  }, []);

  const goTo = useCallback((target: WizardStep) => {
    setState((prev) => {
      const currentSteps = computeSteps(prev.type);
      if (!currentSteps.includes(target)) return prev;
      return { ...prev, step: target };
    });
  }, []);

  const reset = useCallback(() => setState(INITIAL_STATE), []);

  return {
    state,
    steps,
    activeIndex,
    canContinue,
    canGoBack,
    isFirstStep,
    isLastStep,
    setState,
    update,
    next,
    prev,
    goTo,
    reset,
  };
}

// ─── Step labels (for stepper display) ────────────────────────────────────

export const STEP_LABELS: Record<WizardStep, string> = {
  type: 'Tipo',
  mode: 'Modalidade',
  patient: 'Paciente',
  schedule: 'Agenda',
  device: 'Dispositivos',
  review: 'Revisão',
};
