'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { PresencialRoomV2 } from '@/components/consulta2/room/PresencialRoomV2';

export default function PresencialRoomPage() {
  return (
    <Suspense fallback={null}>
      <PresencialRoomClient />
    </Suspense>
  );
}

function PresencialRoomClient() {
  const search = useSearchParams();
  const consultationId = search?.get('consultationId') ?? '';
  const patientId = search?.get('patientId') ?? undefined;
  const patientName = search?.get('patientName') ?? undefined;
  const micMode = (search?.get('micMode') as 'single' | 'dual') ?? 'single';

  if (!consultationId) {
    return (
      <div className="nc2-root" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
        <h2 style={{ margin: 0 }}>Consulta inválida</h2>
        <p style={{ color: 'var(--h2-text-muted)', marginTop: 8 }}>
          Não foi possível identificar a consulta. Volte e crie uma nova.
        </p>
      </div>
    );
  }

  return (
    <PresencialRoomV2
      consultationId={consultationId}
      patientId={patientId}
      patientName={patientName}
      micMode={micMode}
    />
  );
}
