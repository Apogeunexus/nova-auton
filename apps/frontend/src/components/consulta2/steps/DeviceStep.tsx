'use client';

import { useEffect, useState } from 'react';
import { Camera, Mic, AlertTriangle } from 'lucide-react';
import { CameraPreviewCard } from '../device/CameraPreviewCard';
import { MicLevelMeter } from '../device/MicLevelMeter';
import { DeviceDropdown } from '../device/DeviceDropdown';
import { MicModeSelector } from '../device/MicModeSelector';
import type { ConsultaMode, MicMode } from '@/hooks/useNovaConsultaWizard';

interface DeviceStepProps {
  mode: ConsultaMode | null;
  cameraDeviceId: string | null;
  micDeviceId: string | null;
  patientMicDeviceId: string | null;
  micMode: MicMode;
  onCameraChange: (id: string) => void;
  onMicChange: (id: string) => void;
  onPatientMicChange: (id: string) => void;
  onMicModeChange: (m: MicMode) => void;
}

export function DeviceStep(props: DeviceStepProps) {
  const {
    mode,
    cameraDeviceId,
    micDeviceId,
    patientMicDeviceId,
    micMode,
    onCameraChange,
    onMicChange,
    onPatientMicChange,
    onMicModeChange,
  } = props;

  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [mics, setMics] = useState<MediaDeviceInfo[]>([]);
  const [permDenied, setPermDenied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // Pede permissão antes (navegador só retorna labels após autorizar)
        const probe = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: mode === 'online',
        });
        probe.getTracks().forEach((t) => t.stop());

        const devices = await navigator.mediaDevices.enumerateDevices();
        if (cancelled) return;
        const camList = devices.filter((d) => d.kind === 'videoinput');
        const micList = devices.filter((d) => d.kind === 'audioinput');
        setCameras(camList);
        setMics(micList);

        if (mode === 'online' && !cameraDeviceId && camList.length > 0) {
          onCameraChange(camList[0].deviceId);
        }
        if (!micDeviceId && micList.length > 0) {
          onMicChange(micList[0].deviceId);
        }
        if (micMode === 'dual' && !patientMicDeviceId && micList.length > 1) {
          onPatientMicChange(micList[1].deviceId);
        }
      } catch {
        if (!cancelled) setPermDenied(true);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, micMode]);

  if (mode === 'online') {
    return (
      <>
        <div className="nc2-step__header">
          <span className="nc2-step__kicker">Etapa 4 · Dispositivos</span>
          <h2 className="nc2-step__title">Teste câmera e microfone</h2>
          <p className="nc2-step__subtitle">
            Verifique o preview antes de abrir a sala. Você pode trocar o dispositivo a qualquer momento durante a consulta.
          </p>
        </div>

        {permDenied ? (
          <PermDeniedWarning />
        ) : null}

        <div className="nc2-device-grid">
          <div className="nc2-device-card">
            <div className="nc2-device-card__title">
              <Camera size={14} /> Câmera
            </div>
            <CameraPreviewCard deviceId={cameraDeviceId} />
            <DeviceDropdown
              label="Dispositivo de vídeo"
              devices={cameras.map((c) => ({ deviceId: c.deviceId, label: c.label }))}
              value={cameraDeviceId}
              onChange={onCameraChange}
            />
          </div>

          <div className="nc2-device-card">
            <div className="nc2-device-card__title">
              <Mic size={14} /> Microfone
            </div>
            <MicLevelMeter deviceId={micDeviceId} label="Nível" />
            <DeviceDropdown
              label="Dispositivo de áudio"
              devices={mics.map((m) => ({ deviceId: m.deviceId, label: m.label }))}
              value={micDeviceId}
              onChange={onMicChange}
            />
            <p style={{ fontSize: '.75rem', color: 'var(--h2-text-muted)', margin: 0 }}>
              Fale normalmente — a barra indica se o microfone está captando seu áudio corretamente.
            </p>
          </div>
        </div>
      </>
    );
  }

  // Presencial
  return (
    <>
      <div className="nc2-step__header">
        <span className="nc2-step__kicker">Etapa 4 · Configuração de áudio</span>
        <h2 className="nc2-step__title">Como vamos capturar o áudio?</h2>
        <p className="nc2-step__subtitle">
          Um único microfone ambiente ou dois microfones dedicados (um para médico, outro para paciente).
        </p>
      </div>

      {permDenied ? <PermDeniedWarning /> : null}

      <MicModeSelector value={micMode} onChange={onMicModeChange} />

      <div className="nc2-device-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="nc2-device-card__title">
          <Mic size={14} /> {micMode === 'single' ? 'Microfone' : 'Microfone do médico'}
        </div>
        <DeviceDropdown
          label="Dispositivo"
          devices={mics.map((m) => ({ deviceId: m.deviceId, label: m.label }))}
          value={micDeviceId}
          onChange={onMicChange}
        />
        <MicLevelMeter deviceId={micDeviceId} label={micMode === 'single' ? 'Nível' : 'Médico'} />
      </div>

      {micMode === 'dual' ? (
        <>
          <div
            className="nc2-device-card"
            style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
          >
            <div className="nc2-device-card__title">
              <Mic size={14} /> Microfone do paciente
            </div>
            <DeviceDropdown
              label="Dispositivo"
              devices={mics.map((m) => ({ deviceId: m.deviceId, label: m.label }))}
              value={patientMicDeviceId}
              onChange={onPatientMicChange}
            />
            <MicLevelMeter deviceId={patientMicDeviceId} label="Paciente" />
          </div>

          <div className="nc2-dualmic-warning" role="alert">
            <AlertTriangle size={16} />
            <span>
              Dica: posicione os microfones a pelo menos 30 cm um do outro para evitar eco cruzado.
              Peça para o paciente falar algumas palavras e confira a barra de nível.
            </span>
          </div>
        </>
      ) : null}
    </>
  );
}

function PermDeniedWarning() {
  return (
    <div className="nc2-dualmic-warning" role="alert">
      <AlertTriangle size={16} />
      <span>
        Precisamos da sua permissão para acessar câmera e microfone. Autorize no navegador e atualize a página.
      </span>
    </div>
  );
}
