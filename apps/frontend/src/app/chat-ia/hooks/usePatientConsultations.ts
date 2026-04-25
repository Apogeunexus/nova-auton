'use client';

import { useEffect, useRef, useState } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';

export interface ConsultationOption {
  id: string;
  label: string;
  date: string;
  type: 'PRESENCIAL' | 'TELEMEDICINA' | string;
}

interface ConsultationRaw {
  id: string;
  patient_id: string;
  consultation_type?: string;
  created_at?: string;
  status?: string;
}

interface ConsultationsResponse {
  data?: ConsultationRaw[];
  consultations?: ConsultationRaw[];
  items?: ConsultationRaw[];
}

function formatConsultationLabel(raw: ConsultationRaw): string {
  const dt = raw.created_at ? new Date(raw.created_at) : null;
  const datePart = dt
    ? `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`
    : 'Sem data';
  const typePart =
    raw.consultation_type === 'TELEMEDICINA'
      ? 'Telemedicina'
      : raw.consultation_type === 'PRESENCIAL'
      ? 'Presencial'
      : raw.consultation_type ?? '—';
  return `${datePart} · ${typePart}`;
}

/**
 * Busca consultas do gateway (MOCK hoje) e filtra por patient_id.
 * Cacheia resultado por patientId em memória (durante a sessão da página).
 */
export function usePatientConsultations(patientId: string | null) {
  const [consultations, setConsultations] = useState<ConsultationOption[]>([]);
  const [loading, setLoading] = useState(false);
  const cacheRef = useRef<Map<string, ConsultationOption[]>>(new Map());

  useEffect(() => {
    if (!patientId) {
      setConsultations([]);
      return;
    }
    const cached = cacheRef.current.get(patientId);
    if (cached) {
      setConsultations(cached);
      return;
    }
    let cancelled = false;
    setLoading(true);
    gatewayClient
      .get<ConsultationsResponse>(`/consultations?scope=minhas&limit=200&page=1`)
      .then((res: ConsultationsResponse) => {
        if (cancelled) return;
        const raw: ConsultationRaw[] =
          res?.data ?? res?.consultations ?? res?.items ?? [];
        const filtered = raw
          .filter((r) => r.patient_id === patientId)
          .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))
          .map<ConsultationOption>((r) => ({
            id: r.id,
            label: formatConsultationLabel(r),
            date: r.created_at ?? '',
            type: r.consultation_type ?? '',
          }));
        cacheRef.current.set(patientId, filtered);
        setConsultations(filtered);
      })
      .catch(() => {
        if (!cancelled) setConsultations([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [patientId]);

  return { consultations, loading };
}
