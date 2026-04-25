'use client';

import Image from 'next/image';
import { Signal, Timer } from 'lucide-react';
import { formatDuration } from '@/hooks/useConsultationRoomActions';
import type { NetworkQuality } from '@/hooks/useConsultationRoomActions';

interface RoomHeaderProps {
  patientName: string;
  callDuration: number;
  isConnected: boolean;
  isRecording: boolean;
  network: { quality: NetworkQuality; latency: number };
  mode: 'online' | 'presencial';
}

export function RoomHeader({
  callDuration,
  isRecording,
  network,
  mode,
}: RoomHeaderProps) {
  const netClass =
    network.quality === 'bad'
      ? 'nc2-net-chip--bad'
      : network.quality === 'warn'
      ? 'nc2-net-chip--warn'
      : '';

  return (
    <header className="nc2-room-header">
      <div className="nc2-room-header__brand" aria-label="AUTON Health">
        <Image
          src="/logo.svg"
          alt=""
          width={30}
          height={30}
          priority
          onError={(e) => (e.currentTarget.style.display = 'none')}
        />
        <span className="nc2-room-header__wordmark">AUTON</span>
        <span className="nc2-room-header__brand-divider" aria-hidden />
        <span className="nc2-room-header__mode">
          Consulta {mode === 'online' ? 'Online' : 'Presencial'}
        </span>
      </div>

      <div className="nc2-room-header__status">
        <span
          className="nc2-room-header__timer"
          role="timer"
          aria-label={`Duração ${formatDuration(callDuration)}`}
        >
          <Timer size={13} aria-hidden />
          <span className="nc2-room-header__timer-value">{formatDuration(callDuration)}</span>
        </span>

        {isRecording ? (
          <span className="nc2-room-header__rec" role="status">
            <span className="nc2-rec-badge__dot" aria-hidden />
            Gravando
          </span>
        ) : null}

        <span
          className={`nc2-net-chip ${netClass}`}
          aria-label={`Rede ${network.quality}, ${network.latency} ms`}
        >
          <span className="nc2-net-chip__dot" aria-hidden />
          <Signal size={12} />
          {network.latency} ms
        </span>
      </div>
    </header>
  );
}
