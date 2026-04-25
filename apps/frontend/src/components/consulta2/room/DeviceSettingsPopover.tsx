'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, Mic } from 'lucide-react';

interface DeviceSettingsPopoverProps {
  open: boolean;
  onClose: () => void;
  mode: 'online' | 'presencial';
  selectedCameraId: string | null;
  selectedMicId: string | null;
  onSelectCamera: (id: string) => void;
  onSelectMic: (id: string) => void;
}

export function DeviceSettingsPopover({
  open,
  onClose,
  mode,
  selectedCameraId,
  selectedMicId,
  onSelectCamera,
  onSelectMic,
}: DeviceSettingsPopoverProps) {
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [mics, setMics] = useState<MediaDeviceInfo[]>([]);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    (async () => {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        if (cancelled) return;
        const cams = devices.filter((d) => d.kind === 'videoinput');
        const mcs = devices.filter((d) => d.kind === 'audioinput');
        setCameras(cams);
        setMics(mcs);
        // Inicializa seleção com o primeiro device se nada estiver selecionado
        if (!selectedCameraId && cams[0]) onSelectCamera(cams[0].deviceId);
        if (!selectedMicId && mcs[0]) onSelectMic(mcs[0].deviceId);
      } catch {
        /* permissão pode não ter sido dada */
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    // delay 1 frame para que o click que abriu o popover não o feche logo
    const t = setTimeout(() => document.addEventListener('mousedown', onClick), 0);
    return () => {
      document.removeEventListener('keydown', onKey);
      clearTimeout(t);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={rootRef}
      className="nc2-device-popover"
      role="dialog"
      aria-label="Configurações de dispositivo"
    >
      {mode === 'online' ? (
        <div className="nc2-device-popover__group">
          <label className="nc2-device-popover__label">
            <Camera size={13} /> Câmera
          </label>
          <select
            className="nc2-device-popover__select"
            value={selectedCameraId ?? ''}
            onChange={(e) => onSelectCamera(e.target.value)}
          >
            {cameras.length === 0 ? <option value="">Nenhuma câmera detectada</option> : null}
            {cameras.map((c) => (
              <option key={c.deviceId} value={c.deviceId}>
                {c.label || 'Câmera sem nome'}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="nc2-device-popover__group">
        <label className="nc2-device-popover__label">
          <Mic size={13} /> Microfone
        </label>
        <select
          className="nc2-device-popover__select"
          value={selectedMicId ?? ''}
          onChange={(e) => onSelectMic(e.target.value)}
        >
          {mics.length === 0 ? <option value="">Nenhum microfone detectado</option> : null}
          {mics.map((m) => (
            <option key={m.deviceId} value={m.deviceId}>
              {m.label || 'Microfone sem nome'}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
