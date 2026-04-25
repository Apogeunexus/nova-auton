'use client';

import { Suspense } from 'react';
import { NovaConsultaWizardClient } from '@/components/consulta2/NovaConsultaWizard';

export default function NovaConsultaPage() {
  return (
    <Suspense fallback={null}>
      <NovaConsultaWizardClient />
    </Suspense>
  );
}
