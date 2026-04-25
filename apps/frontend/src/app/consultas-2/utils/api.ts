// ── Consultas 2.0 — API Helpers ──────────────────────

import { gatewayClient } from '@/lib/gatewayClient';
import type { Consultation, ConsultationsResponse } from '../types';

export async function fetchConsultations(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  scope?: 'minhas' | 'encaminhamentos';
} = {}): Promise<ConsultationsResponse> {
  const { page = 1, limit = 10, search, status, scope = 'minhas' } = params;
  const query = new URLSearchParams({ page: String(page), limit: String(limit), scope });
  if (search) query.append('search', search);
  if (status && status !== 'all') query.append('status', status);

  const res = await gatewayClient.get<ConsultationsResponse>(`/consultations?${query}`);
  if (!res.success) throw new Error(res.error || 'Erro ao buscar consultas');
  return res;
}

export async function fetchConsultationById(id: string): Promise<Consultation> {
  const res = await gatewayClient.get<{ consultation: Consultation }>(`/consultations/${id}`);
  if (!res.success) throw new Error(res.error || 'Consulta não encontrada');
  return res.consultation || res.data?.consultation || res;
}

export async function updateConsultation(id: string, data: Partial<Consultation>): Promise<void> {
  const res = await gatewayClient.patch(`/consultations/${id}`, data);
  if (!res.success) throw new Error(res.error || 'Erro ao atualizar consulta');
}

export async function deleteConsultation(id: string): Promise<void> {
  const res = await gatewayClient.delete(`/consultations/${id}`);
  if (!res.success) throw new Error(res.error || 'Erro ao excluir consulta');
}
