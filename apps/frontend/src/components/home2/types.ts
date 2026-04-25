export type PeriodKey = 'hoje' | '7d' | '15d' | '30d';
export type ChartPeriodType = 'day' | 'range' | 'month';

export interface ChartOptions {
  periodType: ChartPeriodType;
  date: string;
  rangeFrom: string;
  rangeTo: string;
  month: string;
  year: number;
}

export interface DashboardData {
  medico: {
    id: string;
    name: string;
    specialty?: string;
    crm?: string;
    subscription_type: string;
  };
  estatisticas: {
    totalPacientes: number;
    consultasHoje: number;
    consultasConcluidasMes: number;
    duracaoMediaSegundos: number;
    duracaoMediaPresencialSegundos?: number;
    duracaoMediaTelemedicinaSegundos?: number;
    taxaSucesso: number;
    variacaoPacientes?: number;
    variacaoConsultas?: number;
  };
  distribuicoes: {
    porStatus: Record<string, number>;
    porAndamento: Record<string, number>;
    concluidosPorAndamento: Record<string, number>;
    porTipo: Record<string, number>;
  };
  atividades: {
    ultimasConsultas: Array<ConsultaItem>;
    proximasConsultas: Array<ConsultaItem>;
  };
  graficos: {
    consultasPorDia: Array<DailyPoint>;
    atendimentosSemanaAtual?: Array<DailyPoint>;
  };
}

export interface ConsultaItem {
  id: string;
  patient_name: string;
  consultation_type: string;
  status?: string;
  duration?: number;
  created_at: string;
  consulta_inicio?: string;
  duracao?: number;
  patients?: {
    name: string;
    email?: string;
  };
}

export interface DailyPoint {
  date: string;
  total: number;
  presencial: number;
  telemedicina: number;
  concluidas: number;
}

export function normalizeDashboardData(raw: any): DashboardData {
  const data = raw || {};
  return {
    medico: {
      id: data.medico?.id ?? '',
      name: data.medico?.name ?? '',
      specialty: data.medico?.specialty,
      crm: data.medico?.crm,
      subscription_type: data.medico?.subscription_type ?? '',
    },
    estatisticas: {
      totalPacientes: data.estatisticas?.totalPacientes ?? 0,
      consultasHoje: data.estatisticas?.consultasHoje ?? 0,
      consultasConcluidasMes: data.estatisticas?.consultasConcluidasMes ?? 0,
      duracaoMediaSegundos: data.estatisticas?.duracaoMediaSegundos ?? 0,
      duracaoMediaPresencialSegundos: data.estatisticas?.duracaoMediaPresencialSegundos,
      duracaoMediaTelemedicinaSegundos: data.estatisticas?.duracaoMediaTelemedicinaSegundos,
      taxaSucesso: data.estatisticas?.taxaSucesso ?? 0,
      variacaoPacientes: data.estatisticas?.variacaoPacientes,
      variacaoConsultas: data.estatisticas?.variacaoConsultas,
    },
    distribuicoes: {
      porStatus: data.distribuicoes?.porStatus ?? {},
      porAndamento: data.distribuicoes?.porAndamento ?? {},
      concluidosPorAndamento: data.distribuicoes?.concluidosPorAndamento ?? {},
      porTipo: data.distribuicoes?.porTipo ?? {},
    },
    atividades: {
      ultimasConsultas: data.atividades?.ultimasConsultas ?? [],
      proximasConsultas: data.atividades?.proximasConsultas ?? [],
    },
    graficos: {
      consultasPorDia: data.graficos?.consultasPorDia ?? [],
      atendimentosSemanaAtual: data.graficos?.atendimentosSemanaAtual ?? [],
    },
  };
}

export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function currentMonthISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function defaultChartOptions(): ChartOptions {
  const now = new Date();
  return {
    periodType: 'month',
    date: todayISO(),
    rangeFrom: todayISO(),
    rangeTo: todayISO(),
    month: currentMonthISO(),
    year: now.getFullYear(),
  };
}
