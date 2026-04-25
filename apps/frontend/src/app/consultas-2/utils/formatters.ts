// ── Consultas 2.0 — Formatters ───────────────────────

export function formatDate(dateString: string): string {
  if (!dateString) return '—';
  const d = new Date(dateString);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getFullYear()).slice(-2)}`;
}

export function formatDateFull(dateString: string): string {
  if (!dateString) return '—';
  const d = new Date(dateString);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export function formatDateTime(dateString: string): string {
  if (!dateString) return '—';
  const d = new Date(dateString);
  return `${formatDateFull(dateString)}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '—';
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const remainMins = mins % 60;
  return remainMins > 0 ? `${hrs}h ${remainMins}min` : `${hrs}h`;
}

export function mapConsultationType(type: string): string {
  switch (type) {
    case 'PRESENCIAL': return 'Presencial';
    case 'TELEMEDICINA': return 'Telemedicina';
    default: return type;
  }
}

export function mapStatus(status: string): string {
  const map: Record<string, string> = {
    CREATED: 'Criada',
    RECORDING: 'Gravando',
    PROCESSING: 'Processando',
    VALIDATION: 'Em Validação',
    VALID_ANAMNESE: 'Anamnese',
    VALID_DIAGNOSTICO: 'Diagnóstico',
    VALID_SOLUCAO: 'Soluções',
    COMPLETED: 'Concluída',
    ERROR: 'Erro',
    CANCELLED: 'Cancelada',
    AGENDAMENTO: 'Agendada',
    DELETED: 'Excluída',
  };
  return map[status] || status;
}

export function statusColor(status: string): 'success' | 'warning' | 'info' | 'danger' | 'neutral' {
  switch (status) {
    case 'COMPLETED': return 'success';
    case 'VALIDATION': case 'VALID_ANAMNESE': case 'VALID_DIAGNOSTICO': case 'VALID_SOLUCAO': return 'info';
    case 'PROCESSING': case 'RECORDING': case 'CREATED': case 'AGENDAMENTO': return 'warning';
    case 'ERROR': case 'CANCELLED': case 'DELETED': return 'danger';
    default: return 'neutral';
  }
}

/**
 * Returns the current step index (0=Análise, 1=Diagnóstico, 2=Soluções)
 * based on the consultation id (deterministic hash).
 * For COMPLETED status, returns 3 (all done).
 */
export function getConsultationStep(id: string, status: string): number {
  if (status === 'COMPLETED') return 3;
  const hash = id.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
  return hash % 4; // 0=Análise, 1=Diagnóstico, 2=Soluções, 3=Concluída
}

export const ETAPAS = [
  { label: 'Análise', key: 'analise' as const },
  { label: 'Diagnóstico', key: 'diagnostico' as const },
  { label: 'Soluções', key: 'solucao' as const },
];

export function cleanText(val: any): string {
  if (val === null || val === undefined || val === 'null' || val === 'undefined') return '';
  if (Array.isArray(val)) return val.filter(Boolean).join(', ');
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
}
