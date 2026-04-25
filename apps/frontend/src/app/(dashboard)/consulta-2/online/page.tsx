'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ConsultationRoomV2 } from '@/components/consulta2/room/ConsultationRoomV2';

export default function OnlineRoomPage() {
  return (
    <Suspense fallback={null}>
      <OnlineRoomClient />
    </Suspense>
  );
}

function OnlineRoomClient() {
  const search = useSearchParams();
  const roomId = search?.get('roomId') ?? '';
  const patientId = search?.get('patientId') ?? undefined;
  const patientName = search?.get('patientName') ?? undefined;

  if (!roomId) {
    return (
      <div className="nc2-root" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
        <h2 style={{ margin: 0 }}>Sala inválida</h2>
        <p style={{ color: 'var(--h2-text-muted)', marginTop: 8 }}>
          Não foi possível identificar a sala. Volte e crie uma nova consulta.
        </p>
      </div>
    );
  }

  return <ConsultationRoomV2 roomId={roomId} patientId={patientId} patientName={patientName} />;
}
