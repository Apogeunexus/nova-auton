'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';
import {
  ChartOptions,
  DashboardData,
  PeriodKey,
  defaultChartOptions,
  normalizeDashboardData,
} from '@/components/home2/types';

interface UseDashboardDataResult {
  data: DashboardData | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  period: PeriodKey;
  setPeriod: (p: PeriodKey) => void;
  chartOptions: ChartOptions;
  setChartOptions: (opts: Partial<ChartOptions>) => void;
  refetch: () => void;
}

function buildQueryParams(period: PeriodKey, chart: ChartOptions): Record<string, string | number> {
  const params: Record<string, string | number> = {
    year: chart.year,
    period: period === '7d' ? '7dias' : period === '15d' ? '15dias' : period === '30d' ? '30dias' : 'hoje',
  };

  if (chart.periodType === 'day') {
    params.chartPeriod = 'day';
    params.chartDate = chart.date;
  } else if (chart.periodType === 'range') {
    params.chartPeriod = 'range';
    params.chartDateFrom = chart.rangeFrom;
    params.chartDateTo = chart.rangeTo;
  } else {
    // periodType === 'month' → mostra agregação mensal do ano inteiro
    params.chartPeriod = 'year';
    params.chartYear = chart.year;
  }

  return params;
}

/** Gera ISO string de um horário específico no dia `base` (em horário local). */
function mockTodayAt(base: Date, hour: number, minute = 0): string {
  const d = new Date(base);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

/** Retorna um novo Date com offset de dias e horário específico (local). */
function mockDateAt(base: Date, dayOffset: number, hour: number, minute = 0): string {
  const d = new Date(base);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function buildMockData(): DashboardData {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  return normalizeDashboardData({
    medico: {
      id: 'mock-medico-1',
      name: 'Dra. Mock',
      specialty: 'Clínico Geral',
      crm: '000000-MOCK',
      subscription_type: 'PRO',
    },
    estatisticas: {
      totalPacientes: 342,
      consultasHoje: 7,
      consultasConcluidasMes: 128,
      duracaoMediaSegundos: 872,       // 14:32 min
      duracaoMediaPresencialSegundos: 1020, // 17 min
      duracaoMediaTelemedicinaSegundos: 720, // 12 min
      taxaSucesso: 87,
      variacaoPacientes: 8,
      variacaoConsultas: 4,
    },
    distribuicoes: {
      porStatus: { CREATED: 8, COMPLETED: 128, PROCESSING: 3 },
      porAndamento: { NOVA: 22, RETORNO: 18, CANCELADO: 4 },
      concluidosPorAndamento: { NOVA: 18, RETORNO: 15 },
      porTipo: { PRESENCIAL: 78, TELEMEDICINA: 50 },
    },
    atividades: {
      ultimasConsultas: [
        // ── Consultas de hoje (5) ─────────────────────────────────
        {
          id: 'c1',
          patient_name: 'João Silva',
          consultation_type: 'PRESENCIAL',
          status: 'COMPLETED',
          duration: 1200,
          created_at: mockTodayAt(today, 8, 30),
          consulta_inicio: mockTodayAt(today, 8, 30),
          patients: { name: 'João Silva', email: 'joao@email' },
        },
        {
          id: 'c2',
          patient_name: 'Maria Santos',
          consultation_type: 'TELEMEDICINA',
          status: 'COMPLETED',
          duration: 900,
          created_at: mockTodayAt(today, 10, 15),
          consulta_inicio: mockTodayAt(today, 10, 15),
          patients: { name: 'Maria Santos', email: 'maria@email' },
        },
        {
          id: 'c3',
          patient_name: 'Pedro Oliveira',
          consultation_type: 'PRESENCIAL',
          status: 'COMPLETED',
          duration: 1500,
          created_at: mockTodayAt(today, 11, 45),
          consulta_inicio: mockTodayAt(today, 11, 45),
          patients: { name: 'Pedro Oliveira', email: 'pedro@email' },
        },
        {
          id: 'c4',
          patient_name: 'Ana Costa',
          consultation_type: 'TELEMEDICINA',
          status: 'COMPLETED',
          duration: 720,
          created_at: mockTodayAt(today, 14, 0),
          consulta_inicio: mockTodayAt(today, 14, 0),
          patients: { name: 'Ana Costa', email: 'ana@email' },
        },
        {
          id: 'c5',
          patient_name: 'Carlos Mendes',
          consultation_type: 'PRESENCIAL',
          status: 'COMPLETED',
          duration: 1800,
          created_at: mockTodayAt(today, 15, 30),
          consulta_inicio: mockTodayAt(today, 15, 30),
          patients: { name: 'Carlos Mendes', email: 'carlos@email' },
        },
        // ── Consultas de ontem (5) ─────────────────────────────────
        {
          id: 'c6',
          patient_name: 'Lucas Ferreira',
          consultation_type: 'PRESENCIAL',
          status: 'COMPLETED',
          duration: 1500,
          created_at: mockDateAt(today, -1, 9, 0),
          consulta_inicio: mockDateAt(today, -1, 9, 0),
          patients: { name: 'Lucas Ferreira', email: 'lucas@email' },
        },
        {
          id: 'c7',
          patient_name: 'Patrícia Lima',
          consultation_type: 'TELEMEDICINA',
          status: 'COMPLETED',
          duration: 900,
          created_at: mockDateAt(today, -1, 10, 30),
          consulta_inicio: mockDateAt(today, -1, 10, 30),
          patients: { name: 'Patrícia Lima', email: 'patricia@email' },
        },
        {
          id: 'c8',
          patient_name: 'Rafael Souza',
          consultation_type: 'PRESENCIAL',
          status: 'COMPLETED',
          duration: 1350,
          created_at: mockDateAt(today, -1, 14, 0),
          consulta_inicio: mockDateAt(today, -1, 14, 0),
          patients: { name: 'Rafael Souza', email: 'rafael@email' },
        },
        {
          id: 'c9',
          patient_name: 'Camila Dias',
          consultation_type: 'TELEMEDICINA',
          status: 'COMPLETED',
          duration: 720,
          created_at: mockDateAt(today, -1, 15, 30),
          consulta_inicio: mockDateAt(today, -1, 15, 30),
          patients: { name: 'Camila Dias', email: 'camila@email' },
        },
        {
          id: 'c10',
          patient_name: 'Marcos Pinheiro',
          consultation_type: 'PRESENCIAL',
          status: 'COMPLETED',
          duration: 1620,
          created_at: mockDateAt(today, -1, 17, 0),
          consulta_inicio: mockDateAt(today, -1, 17, 0),
          patients: { name: 'Marcos Pinheiro', email: 'marcos@email' },
        },
      ],
      proximasConsultas: [
        {
          id: 'p1',
          patient_name: 'Beatriz Rocha',
          consultation_type: 'TELEMEDICINA',
          created_at: mockTodayAt(today, 16, 45),
          consulta_inicio: mockTodayAt(today, 16, 45),
          patients: { name: 'Beatriz Rocha', email: 'bea@email' },
        },
        {
          id: 'p2',
          patient_name: 'Felipe Almeida',
          consultation_type: 'PRESENCIAL',
          created_at: mockTodayAt(today, 18, 0),
          consulta_inicio: mockTodayAt(today, 18, 0),
          patients: { name: 'Felipe Almeida', email: 'felipe@email' },
        },
        {
          id: 'p3',
          patient_name: 'Júlia Pereira',
          consultation_type: 'TELEMEDICINA',
          created_at: new Date(tomorrow.getTime() + 3 * 3600 * 1000).toISOString(),
          consulta_inicio: new Date(tomorrow.getTime() + 3 * 3600 * 1000).toISOString(),
          patients: { name: 'Júlia Pereira', email: 'julia@email' },
        },
      ],
    },
    graficos: {
      consultasPorDia: buildMockConsultasPorDia(today),
      atendimentosSemanaAtual: buildMockSemana(today),
    },
  });
}

/** Gera 30 dias (últimos 30 até hoje) com variação realista presencial/telemedicina. */
function buildMockConsultasPorDia(today: Date) {
  const days = 30;
  const out = [] as Array<{ date: string; total: number; presencial: number; telemedicina: number; concluidas: number }>;
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().split('T')[0];
    const dow = d.getDay();
    // Menos consultas aos domingos, mais segundas/terças
    const baseline = dow === 0 ? 0 : dow === 6 ? 1 : 2;
    const presencial = baseline + Math.floor(Math.sin((i + 1) * 0.7) * 1.5 + 1.5);
    const telemedicina = baseline + Math.floor(Math.cos((i + 2) * 0.8) * 1.2 + 1);
    const total = presencial + telemedicina;
    out.push({
      date: iso,
      total,
      presencial: Math.max(0, presencial),
      telemedicina: Math.max(0, telemedicina),
      concluidas: Math.max(0, total - (i % 5 === 0 ? 1 : 0)),
    });
  }
  return out;
}

/**
 * Detecta dashboard com KPIs principais zerados (médico novo/sem dados agregados).
 * Quando verdadeiro, a tela recebe o mock completo para demo visual coerente.
 * Intencionalmente ignora `atividades` — mesmo que haja 1 consulta futura agendada,
 * se todos os KPIs estão zerados, é melhor mostrar a demo consistente.
 */
function isEmptyDashboard(d: DashboardData): boolean {
  const s = d.estatisticas;
  return (
    (s.totalPacientes ?? 0) === 0 &&
    (s.consultasHoje ?? 0) === 0 &&
    (s.consultasConcluidasMes ?? 0) === 0 &&
    (s.duracaoMediaSegundos ?? 0) === 0 &&
    (s.taxaSucesso ?? 0) === 0
  );
}

/** Gera semana atual (seg-sáb) com contagens típicas. */
function buildMockSemana(today: Date) {
  const ref = new Date(today);
  const dayOfWeek = ref.getDay(); // 0=dom
  const monday = new Date(ref);
  monday.setDate(ref.getDate() - ((dayOfWeek + 6) % 7)); // volta para segunda
  const totals = [5, 5, 4, 5, 3, 2]; // Seg..Sáb
  return totals.map((total, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const presencial = Math.ceil(total * 0.6);
    const telemedicina = total - presencial;
    return {
      date: d.toISOString().split('T')[0],
      total,
      presencial,
      telemedicina,
      concluidas: Math.max(0, total - (i === 2 ? 1 : 0)),
    };
  });
}

export function useDashboardData(): UseDashboardDataResult {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [period, setPeriodState] = useState<PeriodKey>('hoje');
  const [chartOptions, setChartOptionsState] = useState<ChartOptions>(() => defaultChartOptions());

  const isMock = useMemo(
    () => process.env.NEXT_PUBLIC_MOCK === 'true' || process.env.MOCK_MODE === 'true',
    [],
  );

  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);
  const initialLoadRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const fetchData = useCallback(
    async (isInitial: boolean) => {
      if (isMock) {
        setData(buildMockData());
        setLoading(false);
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        if (isInitial) setLoading(true);
        else setRefreshing(true);
        setError(null);

        const queryParams = buildQueryParams(period, chartOptions);
        const response = await gatewayClient.get('/dashboard', { queryParams });

        if (controller.signal.aborted || !mountedRef.current) return;

        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar dados do dashboard');
        }

        const normalized = normalizeDashboardData(response.data);
        // Fallback demo: se o backend retorna empty state completo, usa mock para preencher a tela.
        setData(isEmptyDashboard(normalized) ? buildMockData() : normalized);
      } catch (err) {
        if (controller.signal.aborted) return;
        const message = err instanceof Error ? err.message : 'Erro ao carregar dados do dashboard';
        setError(message);
        // Em erro total (backend caiu etc.), usa mock para a tela não ficar quebrada na demo.
        if (isInitial) setData(buildMockData());
      } finally {
        if (!mountedRef.current) return;
        if (isInitial) setLoading(false);
        else setRefreshing(false);
      }
    },
    [isMock, period, chartOptions],
  );

  // Initial load
  useEffect(() => {
    if (initialLoadRef.current) return;
    initialLoadRef.current = true;
    fetchData(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced refetch when period or chart options change (after initial load)
  useEffect(() => {
    if (!initialLoadRef.current || loading) return;

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchData(false);
    }, 250);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [period, chartOptions, fetchData, loading]);

  const setChartOptions = useCallback((opts: Partial<ChartOptions>) => {
    setChartOptionsState((prev) => ({ ...prev, ...opts }));
  }, []);

  const setPeriod = useCallback((p: PeriodKey) => {
    setPeriodState(p);
  }, []);

  const refetch = useCallback(() => {
    fetchData(data === null);
  }, [fetchData, data]);

  return {
    data,
    loading,
    refreshing,
    error,
    period,
    setPeriod,
    chartOptions,
    setChartOptions,
    refetch,
  };
}
