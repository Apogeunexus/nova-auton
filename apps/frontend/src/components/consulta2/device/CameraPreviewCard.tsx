'use client';

import { useEffect, useRef, useState } from 'react';
import { VideoOff } from 'lucide-react';

interface CameraPreviewCardProps {
  deviceId: string | null;
  /** Pausa o preview (desliga a câmera) */
  paused?: boolean;
}

export function CameraPreviewCard({ deviceId, paused = false }: CameraPreviewCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (paused || !deviceId) {
      cleanup();
      return;
    }
    let cancelled = false;

    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { deviceId: { exact: deviceId } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          try {
            await videoRef.current.play();
          } catch {
            /* autoplay policies */
          }
        }
        setError(null);
      } catch (err: any) {
        setError(err?.message ?? 'Não foi possível acessar a câmera');
      }
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [deviceId, paused]);

  function cleanup() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
  }

  return (
    <div className="nc2-camera-preview">
      <video ref={videoRef} playsInline muted autoPlay />
      {paused || !deviceId || error ? (
        <div className="nc2-camera-preview__empty">
          <VideoOff size={24} aria-hidden />
          <span>{error ? 'Câmera indisponível' : 'Selecione uma câmera para visualizar'}</span>
        </div>
      ) : null}
    </div>
  );
}
