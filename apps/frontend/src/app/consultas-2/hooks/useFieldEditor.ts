'use client';

import { gatewayClient } from '@/lib/gatewayClient';

export function useFieldEditor() {
  const saveAnamneseField = async (fieldPath: string, newValue: string, consultaId: string) => {
    const response = await gatewayClient.post(`/anamnese/${consultaId}/update-field`, { fieldPath, value: newValue });
    if (!response.success) throw new Error(response.error || 'Erro ao salvar campo');
  };

  const saveDiagnosticoField = async (fieldPath: string, newValue: string, consultaId: string) => {
    const response = await gatewayClient.post(`/diagnostico/${consultaId}/update-field`, { fieldPath, value: newValue });
    if (!response.success) throw new Error(response.error || 'Erro ao salvar campo');
  };

  const saveSinteseField = async (fieldPath: string, newValue: string, consultaId: string) => {
    const response = await gatewayClient.post(`/sintese-analitica/${consultaId}/update-field`, { fieldPath, value: newValue });
    if (!response.success) throw new Error(response.error || 'Erro ao salvar campo');
  };

  const saveMentalidadeField = async (fieldPath: string, newValue: string, consultaId: string) => {
    const response = await gatewayClient.post(`/solucao-mentalidade/${consultaId}/update-field`, { fieldPath, value: newValue });
    if (!response.success) throw new Error(response.error || 'Erro ao salvar campo');
  };

  const saveAlimentacaoField = async (fieldPath: string, newValue: string, consultaId: string) => {
    const response = await gatewayClient.post(`/alimentacao/${consultaId}/update-field`, { fieldPath, value: newValue });
    if (!response.success) throw new Error(response.error || 'Erro ao salvar campo');
  };

  const saveSuplementacaoField = async (fieldPath: string, newValue: string, consultaId: string) => {
    const response = await gatewayClient.post(`/solucao-suplementacao/${consultaId}/update-field`, { fieldPath, value: newValue });
    if (!response.success) throw new Error(response.error || 'Erro ao salvar campo');
  };

  const saveAtividadeFisicaField = async (fieldPath: string, newValue: string, consultaId: string) => {
    const response = await gatewayClient.post(`/atividade-fisica/${consultaId}/update-field`, { fieldPath, value: newValue });
    if (!response.success) throw new Error(response.error || 'Erro ao salvar campo');
  };

  return { saveAnamneseField, saveDiagnosticoField, saveSinteseField, saveMentalidadeField, saveAlimentacaoField, saveSuplementacaoField, saveAtividadeFisicaField };
}
