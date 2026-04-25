import type { SelectedSection, SectionGroup } from './types';

/**
 * Substitui o nome do paciente por "Paciente" em qualquer texto.
 * Remove variantes (primeiro nome, sobrenome, nome completo).
 */
export function anonymizeField(value: unknown, patientName?: string): string {
  if (!value || typeof value !== 'string') return '';
  let text = String(value).trim();
  if (!text) return '';
  if (!patientName) return text;

  const parts = patientName.trim().split(/\s+/);
  // Replace nome completo primeiro, depois partes individuais (>= 3 letras)
  text = text.replace(new RegExp(escapeRegex(patientName), 'gi'), '[PACIENTE]');
  for (const part of parts) {
    if (part.length >= 3) {
      text = text.replace(new RegExp(`\\b${escapeRegex(part)}\\b`, 'gi'), '[PACIENTE]');
    }
  }
  // Remove emails e telefones
  text = text.replace(/[\w.-]+@[\w.-]+\.\w+/g, '[EMAIL REMOVIDO]');
  text = text.replace(/\(?\d{2}\)?\s?\d{4,5}-?\d{4}/g, '[TEL REMOVIDO]');
  // Remove CPF
  text = text.replace(/\d{3}\.?\d{3}\.?\d{3}-?\d{2}/g, '[CPF REMOVIDO]');
  return text;
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Gera resumo anonimizado do paciente: "Paciente, XX anos, sexo Y"
 */
export function buildAnonymizedSummary(
  patientData?: { birth_date?: string; gender?: string } | null,
): string {
  const parts = ['Paciente'];
  if (patientData?.birth_date) {
    const birth = new Date(patientData.birth_date);
    if (!isNaN(birth.getTime())) {
      const age = Math.floor((Date.now() - birth.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
      parts.push(`${age} anos`);
    }
  }
  if (patientData?.gender) {
    const g = patientData.gender.toUpperCase();
    if (g === 'M') parts.push('sexo masculino');
    else if (g === 'F') parts.push('sexo feminino');
  }
  return parts.join(', ') + '.';
}

/**
 * Resolve valor de um objeto por path aninhado. Suporta: obj.a.b ou obj['a']['b'].
 */
function dig(obj: Record<string, unknown> | null | undefined, ...keys: string[]): unknown {
  if (!obj) return undefined;
  for (const key of keys) {
    const val = obj[key];
    if (val !== undefined && val !== null) return val;
  }
  return undefined;
}

function sub(obj: Record<string, unknown> | null | undefined, key: string): Record<string, unknown> | null {
  if (!obj) return null;
  const v = obj[key];
  return v && typeof v === 'object' ? v as Record<string, unknown> : null;
}

function joinValues(obj: Record<string, unknown> | null | undefined, maxFields = 6): string {
  if (!obj) return '';
  const entries = Object.entries(obj).slice(0, maxFields);
  return entries
    .filter(([, v]) => v && typeof v === 'string' && (v as string).trim())
    .map(([, v]) => String(v).trim())
    .join('\n');
}

/**
 * Extrai seções selecionáveis dos dados de anamnese e diagnóstico.
 * Navega a estrutura real dos mocks (objetos aninhados por tópico).
 */
export function buildSectionContent(
  anamneseData: Record<string, unknown> | null,
  diagnosticoData: Record<string, unknown> | null,
  sinteseData: Record<string, unknown> | null,
  patientName?: string,
): SelectedSection[] {
  const sections: SelectedSection[] = [];

  const add = (id: string, label: string, raw: unknown, group: SectionGroup) => {
    const content = anonymizeField(raw, patientName);
    sections.push({
      id,
      label,
      content: content || '(Não preenchido)',
      selected: !!content && content !== '(Não preenchido)',
      group,
    });
  };

  // ── SÍNTESE ──
  if (sinteseData) {
    const text = dig(sinteseData, 'sintese', 'sintese_analitica', 'tres_linhas', 'resumo');
    add('sintese', 'Síntese Analítica', text, 'sintese');
  }

  // ── ANÁLISE (Anamnese) ──
  if (anamneseData) {
    const oq = sub(anamneseData, 'objetivos_queixas');
    add('queixa', 'Queixa Principal', dig(oq, 'queixa_principal', 'motivo_consulta'), 'analise');
    add('objetivos', 'Objetivos do Paciente', dig(oq, 'problemas_deseja_resolver', 'projeto_de_vida_corporal'), 'analise');

    const hr = sub(anamneseData, 'histórico_risco') ?? sub(anamneseData, 'historico_risco');
    add('historico', 'Histórico de Risco',
      [dig(hr, 'doencas_atuais_confirmadas'), dig(hr, 'antecedentes_familiares_pai'), dig(hr, 'medicacoes_atuais')]
        .filter(Boolean).join('\n') || joinValues(hr, 4),
      'analise',
    );
    add('alergias', 'Alergias', dig(hr, 'alergias_intolerâncias_conhecidas', 'alergias_intolerâncias_suspeitas'), 'analise');
    add('medicacoes', 'Medicações em Uso', dig(hr, 'medicacoes_atuais', 'medicacoes_continuas'), 'analise');

    const oc = sub(anamneseData, 'observação_clinica_lab') ?? sub(anamneseData, 'observacao_clinica_lab');
    add('observacao', 'Observação Clínica',
      [dig(oc, 'quando_sintomas_comecaram'), dig(oc, 'nível_energia_diaria'),
       dig(oc, 'medidas_antropometricas_peso_atual') ? `Peso: ${dig(oc, 'medidas_antropometricas_peso_atual')}` : null,
       dig(oc, 'medidas_antropometricas_pressão_arterial') ? `PA: ${dig(oc, 'medidas_antropometricas_pressão_arterial')}` : null]
        .filter(Boolean).join('\n') || joinValues(oc, 4),
      'analise',
    );

    const hv = sub(anamneseData, 'historia_vida');
    add('historia', 'História de Vida', dig(hv, 'narrativa_sintese', 'eventos_vida_marcantes'), 'analise');
  }

  // ── DIAGNÓSTICO ──
  if (diagnosticoData) {
    add('diagnostico', 'Diagnóstico Principal', dig(diagnosticoData, 'diagnóstico_final', 'hipotese_diagnóstica', 'diagnostico_principal'), 'diagnostico');
    add('conduta', 'Conduta / Plano', dig(diagnosticoData, 'conduta_terapêutica', 'conduta', 'plano_terapeutico'), 'diagnostico');
    add('exames', 'Exames Solicitados', dig(diagnosticoData, 'exames_solicitados'), 'diagnostico');
    add('obs_diagnostico', 'Observações', dig(diagnosticoData, 'observacoes'), 'diagnostico');
  }

  // ── SOLUÇÕES (placeholder — sem dados mock por ora, mas a estrutura existe) ──
  add('solucoes_alimentacao', 'Alimentação', null, 'solucoes');
  add('solucoes_suplementacao', 'Suplementação', null, 'solucoes');
  add('solucoes_atividade', 'Atividade Física', null, 'solucoes');
  add('solucoes_mentalidade', 'Livro da Vida', null, 'solucoes');

  return sections;
}

/**
 * Gera o conteúdo formatado do post a partir das seções selecionadas.
 */
export function formatPostContent(
  anonymizedPatient: string,
  sections: SelectedSection[],
  description?: string,
): string {
  const lines: string[] = [];
  lines.push(`**Resumo do Paciente**`);
  lines.push(anonymizedPatient);
  lines.push('');

  for (const s of sections) {
    if (!s.selected || s.content === '(Não preenchido)') continue;
    lines.push(`**${s.label}**`);
    lines.push(s.content);
    lines.push('');
  }

  if (description?.trim()) {
    lines.push('---');
    lines.push('');
    lines.push(`**Observações do autor**`);
    lines.push(description.trim());
  }

  return lines.join('\n').trim();
}
