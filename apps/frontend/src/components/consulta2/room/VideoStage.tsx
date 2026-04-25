'use client';

import { useEffect, useRef } from 'react';
import { Video, VideoOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { heroScaleIn } from '@/components/home2/motion';

interface VideoStageProps {
  remoteName: string;
  localName?: string;
  isVideoEnabled: boolean;
  isConnected: boolean;
  /** Mock: animated bars indicate talking */
  isTalking?: boolean;
  localCameraDeviceId?: string | null;
}

export function VideoStage({
  remoteName,
  localName = 'Você',
  isVideoEnabled,
  isConnected,
  isTalking,
  localCameraDeviceId,
}: VideoStageProps) {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Local PIP preview (only when video enabled)
  useEffect(() => {
    if (!isVideoEnabled) {
      cleanup();
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const constraints: MediaStreamConstraints = {
          video: localCameraDeviceId ? { deviceId: { exact: localCameraDeviceId } } : true,
          audio: false,
        };
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
          try {
            await localVideoRef.current.play();
          } catch {
            /* autoplay */
          }
        }
      } catch {
        /* permission denied */
      }
    })();
    return () => {
      cancelled = true;
      cleanup();
    };

    function cleanup() {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (localVideoRef.current) localVideoRef.current.srcObject = null;
    }
  }, [isVideoEnabled, localCameraDeviceId]);

  return (
    <motion.div
      className={`nc2-video-stage${isTalking ? ' is-talking' : ''}`}
      variants={heroScaleIn}
      initial="hidden"
      animate="show"
    >
      {/* Remote placeholder — no real stream in mock */}
      <div className="nc2-video-stage__empty">
        <span className="nc2-video-stage__empty-icon">
          {isConnected ? <Video size={28} /> : <VideoOff size={28} />}
        </span>
        <span>{isConnected ? 'Aguardando vídeo do paciente...' : 'Conectando à sala...'}</span>
      </div>

      <span className="nc2-video-stage__name">{remoteName}</span>

      {/* Local PIP */}
      {isVideoEnabled ? (
        <div className="nc2-pip" role="img" aria-label="Sua câmera">
          <video ref={localVideoRef} playsInline muted autoPlay />
          <span className="nc2-pip__label">{localName}</span>
        </div>
      ) : null}
    </motion.div>
  );
}
