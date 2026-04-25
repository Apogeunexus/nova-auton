'use client';

import { useEffect, useRef, useState } from 'react';

interface MicLevelMeterProps {
  deviceId: string | null;
  label?: string;
  /** Stop listening when this is false (e.g., leaving the step) */
  active?: boolean;
}

/**
 * Medidor de nível de áudio em dB (-60 a 0).
 * Usa getUserMedia + AnalyserNode para obter RMS → converte em dBFS.
 * Limpa streams e AudioContext no unmount.
 */
export function MicLevelMeter({ deviceId, label = 'Microfone', active = true }: MicLevelMeterProps) {
  const [level, setLevel] = useState(0); // 0–100
  const [db, setDb] = useState(-60);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!active || !deviceId) {
      cleanup();
      return;
    }
    let cancelled = false;

    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { deviceId: { exact: deviceId } },
          video: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const AudioContextCtor =
          (window as any).AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextCtor) return;
        const ctx = new AudioContextCtor();
        ctxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.75;
        source.connect(analyser);
        const data = new Uint8Array(analyser.fftSize);

        const loop = () => {
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) {
            const v = (data[i] - 128) / 128;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / data.length);
          const decibels = rms > 0 ? 20 * Math.log10(rms) : -60;
          const clamped = Math.max(-60, Math.min(0, decibels));
          const pct = ((clamped + 60) / 60) * 100;
          setDb(clamped);
          setLevel(pct);
          rafRef.current = requestAnimationFrame(loop);
        };
        loop();
      } catch {
        setLevel(0);
        setDb(-60);
      }
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deviceId, active]);

  function cleanup() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
  }

  const dbText = db <= -60 ? '—' : `${db.toFixed(0)} dB`;

  return (
    <div className="nc2-mic-meter" role="meter" aria-label={`Nível de ${label}`}>
      <span className="nc2-mic-meter__label">{label}</span>
      <div className="nc2-mic-meter__track">
        <div className="nc2-mic-meter__fill" style={{ width: `${Math.max(2, level)}%` }} />
      </div>
      <span className="nc2-mic-meter__value">{dbText}</span>
    </div>
  );
}
