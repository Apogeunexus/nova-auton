'use client';

import { useState, useEffect } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';
import type { Consultation } from '../types';

interface PatientData {
  nome_completo?: string;
  email?: string;
  phone?: string;
  cpf?: string;
  genero?: string;
  data_nascimento?: string;
  altura?: string;
  peso_atual?: string;
  objetivo_principal?: string;
  tipo_saguineo?: string;
  tipo_sanguineo?: string;
  alergias?: string;
  cidade?: string;
  estado?: string;
  profissao?: string;
}

export function useConsultation(consultaId: string | null) {
  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [patientData, setPatientData] = useState<PatientData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    if (!consultaId) return;
    try {
      const res = await gatewayClient.get(`/consultations/${consultaId}`);
      if (res.success) {
        const c = res.consultation || res.data?.consultation || res;
        setConsultation(c);
        // Fetch patient data if available
        if (c.patient_id) {
          try {
            const pRes = await gatewayClient.get(`/cadastro-anamnese/${c.patient_id}`);
            if (pRes.success) setPatientData(pRes.cadastro || pRes.data?.cadastro || pRes);
          } catch {}
        }
      } else {
        setError(res.error || 'Consulta não encontrada');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar consulta');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (consultaId) { setLoading(true); setError(null); refresh(); }
    else { setLoading(false); }
  }, [consultaId]);

  return { consultation, patientData, loading, error, refresh };
}
