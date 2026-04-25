'use client';

import { useCallback, useEffect, useState } from 'react';
import { useClinicDoctors, type Doctor } from '@/hooks/useClinicDoctors';
import { DoctorRegistrationCard } from '@/components/clinica-gestao-2/DoctorRegistrationCard';
import { DoctorsListCard } from '@/components/clinica-gestao-2/DoctorsListCard';
import { EditDoctorModal } from '@/components/clinica-gestao-2/EditDoctorModal';
import { BlockDoctorModal } from '@/components/clinica-gestao-2/BlockDoctorModal';
import '@/app/(dashboard)/clinica-gestao-2/clinica2.css';

interface ClinicaTabProps {
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
  onCountChange?: (n: number) => void;
}

export function ClinicaTab({ onMessage, onCountChange }: ClinicaTabProps) {
  const ctx = useClinicDoctors();

  const [editDoctor, setEditDoctor] = useState<Doctor | null>(null);
  const [blockDoctor, setBlockDoctor] = useState<{ doctor: Doctor; block: boolean } | null>(null);

  useEffect(() => { onCountChange?.(ctx.doctors.length); }, [ctx.doctors.length, onCountChange]);

  const handleBlockToggle = useCallback((d: Doctor, block: boolean) => {
    setBlockDoctor({ doctor: d, block });
  }, []);

  return (
    <div className="cg2-root" style={{ padding: 0, background: 'transparent', minHeight: 0 }}>
      <div className="cg2-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', display: 'grid', gap: '1.25rem' }}>
        <div className="h2-col-4 cg2-col">
          <DoctorRegistrationCard
            submitting={ctx.submitting}
            onRegister={ctx.registerDoctor}
            onMessage={onMessage}
          />
        </div>
        <div className="h2-col-8 cg2-col">
          <DoctorsListCard
            doctors={ctx.doctors}
            loading={ctx.loading}
            onRefresh={ctx.refresh}
            onEdit={setEditDoctor}
            onBlockToggle={handleBlockToggle}
          />
        </div>
      </div>

      <EditDoctorModal
        doctor={editDoctor}
        onClose={() => setEditDoctor(null)}
        onSave={ctx.updateDoctorName}
        onMessage={onMessage}
      />

      <BlockDoctorModal
        state={blockDoctor}
        onClose={() => setBlockDoctor(null)}
        onConfirm={ctx.setBlocked}
        onMessage={onMessage}
      />
    </div>
  );
}
