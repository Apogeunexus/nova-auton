'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useNovaConsultaWizard, type WizardPatient } from '@/hooks/useNovaConsultaWizard';
import { WizardHeader } from './WizardHeader';
import { WizardFooter } from './WizardFooter';
import { WizardStepContainer } from './WizardStepContainer';
import { TypeStep } from './steps/TypeStep';
import { ModeStep } from './steps/ModeStep';
import { PatientStep } from './steps/PatientStep';
import { ScheduleStep } from './steps/ScheduleStep';
import { DeviceStep } from './steps/DeviceStep';
import { ReviewStep } from './steps/ReviewStep';

const MOCK_PATIENT_BY_ID: Record<string, WizardPatient> = {
  p1: { id: 'p1', name: 'Ana Silva', email: 'ana@exemplo.com', phone: '(11) 99999-1111', status: 'active' },
  p2: { id: 'p2', name: 'Bruno Costa', email: 'bruno@exemplo.com', phone: '(11) 99999-2222', status: 'active' },
};

export function NovaConsultaWizardClient() {
  const router = useRouter();
  const search = useSearchParams();

  // Pre-fill from query params
  const initialPartial = {
    type: (search?.get('type') as 'instantanea' | 'agendamento' | null) || null,
    mode: (search?.get('mode') as 'online' | 'presencial' | null) || null,
    patient: search?.get('patientId') ? MOCK_PATIENT_BY_ID[search.get('patientId')!] ?? null : null,
  };

  const wizard = useNovaConsultaWizard(initialPartial);
  const [starting, setStarting] = useState(false);

  const handleCancel = useCallback(() => {
    const go = window.confirm('Cancelar e descartar esta nova consulta?');
    if (go) router.push('/consultas-2');
  }, [router]);

  const handleHeaderBack = useCallback(() => {
    if (wizard.isFirstStep) {
      handleCancel();
    } else {
      wizard.prev();
    }
  }, [wizard, handleCancel]);

  const handleStart = useCallback(async () => {
    setStarting(true);
    const s = wizard.state;

    try {
      if (s.type === 'agendamento') {
        // MOCK: in production, POST /consultations/schedule + optional calendar sync.
        await new Promise((r) => setTimeout(r, 600));
        router.push('/consultas-2?scheduled=1');
        return;
      }
      if (s.type === 'instantanea' && s.mode === 'online') {
        // MOCK: in production, emit socket createRoom and get roomId back.
        const roomId = `room-${Date.now()}`;
        const qs = new URLSearchParams({
          roomId,
          patientId: s.patient?.id ?? '',
          patientName: s.patient?.name ?? '',
        });
        router.push(`/consulta-2/online?${qs.toString()}`);
        return;
      }
      if (s.type === 'instantanea' && s.mode === 'presencial') {
        // MOCK: in production, insert consultations row in Supabase and use its id.
        const consultationId = `pres-${Date.now()}`;
        const qs = new URLSearchParams({
          consultationId,
          micMode: s.micMode,
          patientId: s.patient?.id ?? '',
          patientName: s.patient?.name ?? '',
        });
        router.push(`/consulta-2/presencial?${qs.toString()}`);
        return;
      }
    } finally {
      setStarting(false);
    }
  }, [router, wizard.state]);

  // On type change, reset the mode (agendamento still needs modalidade, but default null)
  useEffect(() => {
    // noop — kept for future side effects
  }, [wizard.state.type]);

  return (
    <div className="nc2-root">
      <div className="nc2-wizard">
        <WizardHeader
          steps={wizard.steps}
          activeIndex={wizard.activeIndex}
          onBack={handleHeaderBack}
        />

        <main className="nc2-wizard-main">
          <div className="nc2-wizard-main__inner">
          <WizardStepContainer stepKey={wizard.state.step}>
            {wizard.state.step === 'type' ? (
              <TypeStep
                value={wizard.state.type}
                onChange={(t) => {
                  wizard.update('type', t);
                  wizard.update('mode', null);
                }}
              />
            ) : null}

            {wizard.state.step === 'mode' ? (
              <ModeStep
                type={wizard.state.type}
                value={wizard.state.mode}
                onChange={(m) => wizard.update('mode', m)}
              />
            ) : null}

            {wizard.state.step === 'patient' ? (
              <PatientStep
                patient={wizard.state.patient}
                returnType={wizard.state.patientReturnType}
                onSelect={(p) => wizard.update('patient', p)}
                onReturnTypeChange={(t) => wizard.update('patientReturnType', t)}
              />
            ) : null}

            {wizard.state.step === 'schedule' ? (
              <ScheduleStep
                date={wizard.state.scheduledDate}
                time={wizard.state.scheduledTime}
                observation={wizard.state.scheduleObservation}
                syncCalendar={wizard.state.syncCalendar}
                onDateChange={(v) => wizard.update('scheduledDate', v)}
                onTimeChange={(v) => wizard.update('scheduledTime', v)}
                onObservationChange={(v) => wizard.update('scheduleObservation', v)}
                onSyncCalendarChange={(v) => wizard.update('syncCalendar', v)}
              />
            ) : null}

            {wizard.state.step === 'device' ? (
              <DeviceStep
                mode={wizard.state.mode}
                cameraDeviceId={wizard.state.cameraDeviceId}
                micDeviceId={wizard.state.micDeviceId}
                patientMicDeviceId={wizard.state.patientMicDeviceId}
                micMode={wizard.state.micMode}
                onCameraChange={(id) => wizard.update('cameraDeviceId', id)}
                onMicChange={(id) => wizard.update('micDeviceId', id)}
                onPatientMicChange={(id) => wizard.update('patientMicDeviceId', id)}
                onMicModeChange={(m) => wizard.update('micMode', m)}
              />
            ) : null}

            {wizard.state.step === 'review' ? (
              <ReviewStep
                state={wizard.state}
                onUpdate={wizard.update}
                onConsentChange={(v) => wizard.update('recordingConsent', v)}
                onStart={handleStart}
                starting={starting}
              />
            ) : null}
          </WizardStepContainer>

            <WizardFooter
              onCancel={handleCancel}
              onBack={wizard.prev}
              onNext={wizard.next}
              canGoBack={wizard.canGoBack}
              canContinue={wizard.canContinue}
              isLastStep={wizard.isLastStep}
              hideContinueOnLast={true}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
