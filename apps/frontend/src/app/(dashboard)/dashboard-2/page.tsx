'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

import { useDashboardData } from '@/hooks/useDashboardData';
import { LoadingScreen } from '@/components/shared/LoadingScreen';
import { TutorialPopup } from '@/components/dashboard/TutorialPopup';
import { DASHBOARD_STEPS } from '@/components/dashboard/tutorialSteps';

import { GreetingBar } from '@/components/home2/GreetingBar';
import { KpiStrip } from '@/components/home2/KpiStrip';
import { StatusDonut } from '@/components/home2/StatusDonut';
import { TrendChart } from '@/components/home2/TrendChart';
import { AgendaMiniCalendar } from '@/components/home2/AgendaMiniCalendar';
import { WeeklyBarCard } from '@/components/home2/WeeklyBarCard';
import { ConsultasTableCard } from '@/components/home2/ConsultasTableCard';
import { GlobalLoadingBar } from '@/components/home2/GlobalLoadingBar';
import { CardErrorState } from '@/components/home2/CardErrorState';
import { staggerContainer } from '@/components/home2/motion';
import type { ConsultaItem } from '@/components/home2/types';

import './tokens.css';
import './home2.css';
import '@/components/Calendar.css';

function firstName(full: string | undefined): string {
  if (!full) return 'Paciente';
  return full.trim().split(/\s+/)[0];
}

function formatHHMM(iso: string | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function isToday(iso: string | undefined): boolean {
  if (!iso) return false;
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

/** Converte Date local para ISO `YYYY-MM-DD` (sem deslocamento de TZ). */
function toLocalISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Compara se Date é o mesmo dia local que a string ISO YYYY-MM-DD. */
function isSameLocalDay(d: Date, iso: string): boolean {
  return toLocalISO(d) === iso;
}

/** Formata "Date" para "15 abr" para usar como label do kicker. */
function formatDayShort(d: Date): string {
  const day = String(d.getDate()).padStart(2, '0');
  const month = d
    .toLocaleDateString('pt-BR', { month: 'short' })
    .replace('.', '');
  return `${day} ${month}`;
}

/** Derive "próxima consulta" a partir de ultimas/próximas — sem dado novo do backend. */
function deriveProxima(
  ultimas: ConsultaItem[],
  proximas: ConsultaItem[],
): { time: string; name: string } | null {
  const now = Date.now();
  const upcoming = [...proximas, ...ultimas]
    .filter((c) => {
      const iso = c.consulta_inicio || c.created_at;
      return iso && new Date(iso).getTime() >= now;
    })
    .sort((a, b) => {
      const ta = new Date(a.consulta_inicio || a.created_at).getTime();
      const tb = new Date(b.consulta_inicio || b.created_at).getTime();
      return ta - tb;
    });
  const next = upcoming[0];
  if (!next) return null;
  return {
    time: formatHHMM(next.consulta_inicio || next.created_at),
    name: firstName(next.patients?.name || next.patient_name),
  };
}

export default function DashboardHome2Page() {
  const router = useRouter();
  const {
    data,
    loading,
    refreshing,
    error,
    period,
    setPeriod,
    chartOptions,
    setChartOptions,
    refetch,
  } = useDashboardData();

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [filterDate, setFilterDate] = useState<Date | null>(null);

  const consultationDates = useMemo(() => {
    const list = data?.graficos?.consultasPorDia ?? [];
    const set = new Set<string>();
    list.forEach((d) => {
      const [yyyy, mm, dd] = d.date.split('-').map(Number);
      const localDate = new Date(yyyy, (mm || 1) - 1, dd || 1);
      set.add(localDate.toDateString());
    });
    return Array.from(set).map((s) => new Date(s));
  }, [data]);

  const proximaConsulta = useMemo(
    () =>
      deriveProxima(
        data?.atividades?.ultimasConsultas ?? [],
        data?.atividades?.proximasConsultas ?? [],
      ),
    [data],
  );

  const concluidasHoje = useMemo(() => {
    const list = data?.atividades?.ultimasConsultas ?? [];
    return list.filter(
      (c) =>
        isToday(c.consulta_inicio || c.created_at) &&
        (c.status === 'COMPLETED' || (c.duration && c.duration > 0)),
    ).length;
  }, [data]);

  /**
   * Quando `filterDate` está ativo, re-calcula os valores do KPI "HOJE" para refletir
   * a data selecionada no calendário (consultasHoje → consultasDoDia).
   * Demais KPIs (Pacientes, Tempo médio, Finalização) são agregados globais e não filtram.
   */
  const heroKpi = useMemo(() => {
    if (!filterDate || !data) {
      return {
        consultasHoje: data?.estatisticas?.consultasHoje ?? 0,
        concluidasHoje,
        label: 'Hoje',
      };
    }
    const iso = toLocalISO(filterDate);
    const all = [
      ...(data.atividades?.ultimasConsultas ?? []),
      ...(data.atividades?.proximasConsultas ?? []),
    ];
    const ofDay = all.filter((c) => {
      const src = c.consulta_inicio || c.created_at;
      if (!src) return false;
      return isSameLocalDay(new Date(src), iso);
    });
    const concluidas = ofDay.filter(
      (c) => c.status === 'COMPLETED' || (c.duration && c.duration > 0),
    ).length;
    return {
      consultasHoje: ofDay.length,
      concluidasHoje: concluidas,
      label: formatDayShort(filterDate),
    };
  }, [filterDate, data, concluidasHoje]);

  /** Consultas do dia selecionado (modo "Dia" do TrendChart) — histograma por hora. */
  const trendDayActivities = useMemo(() => {
    if (chartOptions.periodType !== 'day') return [];
    const target = chartOptions.date;
    const all = [
      ...(data?.atividades?.ultimasConsultas ?? []),
      ...(data?.atividades?.proximasConsultas ?? []),
    ];
    return all.filter((c) => {
      const iso = (c.consulta_inicio || c.created_at || '').split('T')[0];
      return iso === target;
    });
  }, [data, chartOptions.periodType, chartOptions.date]);

  const handleDateSelect = (d: Date) => {
    const today = new Date();
    const clickedToday =
      d.getFullYear() === today.getFullYear() &&
      d.getMonth() === today.getMonth() &&
      d.getDate() === today.getDate();

    setSelectedDate(d);

    if (clickedToday) {
      // Clicar em hoje limpa o filtro
      setFilterDate(null);
      setChartOptions({ periodType: 'month' });
    } else {
      setFilterDate(d);
      // Trend entra em modo Dia com a data selecionada
      setChartOptions({ periodType: 'day', date: toLocalISO(d) });
    }
  };

  const handleClearFilter = () => {
    setFilterDate(null);
    setSelectedDate(new Date());
    setChartOptions({ periodType: 'month' });
  };

  const handleRowClick = (id: string) => {
    router.push(`/consultas-2?consulta_id=${id}`);
  };

  if (loading) return <LoadingScreen message="Carregando dashboard..." />;

  if (error && !data) {
    return (
      <main className="h2-root" role="main">
        <CardErrorState
          title="Não foi possível carregar o dashboard"
          description={error}
          onRetry={refetch}
        />
      </main>
    );
  }

  if (!data) return null;

  const { medico, estatisticas, distribuicoes, atividades, graficos } = data;

  const donutDistribution = distribuicoes?.porAndamento ?? {};
  const donutDone = distribuicoes?.concluidosPorAndamento ?? {};

  return (
    <main id="main-content" className="h2-root" role="main">
      <GlobalLoadingBar visible={refreshing} />

      <GreetingBar
        medicoName={medico?.name}
        specialty={medico?.specialty}
        crm={medico?.crm}
        subscriptionType={medico?.subscription_type}
        period={period}
        onPeriodChange={setPeriod}
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="h2-grid"
      >
        {/* LINHA 1 — KPI Strip (4 células em card único horizontal) */}
        <KpiStrip
          consultasHoje={heroKpi.consultasHoje}
          concluidasHoje={heroKpi.concluidasHoje}
          heroLabel={heroKpi.label}
          totalPacientes={estatisticas?.totalPacientes ?? 0}
          variacaoPacientes={estatisticas?.variacaoPacientes}
          duracaoMediaSegundos={estatisticas?.duracaoMediaSegundos ?? 0}
          duracaoMediaPresencialSegundos={estatisticas?.duracaoMediaPresencialSegundos}
          duracaoMediaTelemedicinaSegundos={estatisticas?.duracaoMediaTelemedicinaSegundos}
          taxaSucesso={estatisticas?.taxaSucesso ?? 0}
          variacaoConsultas={estatisticas?.variacaoConsultas}
          proximaConsulta={proximaConsulta}
        />

        {/* LINHA 2 — Trend + Calendar (8-4) */}
        <div className="h2-col-8">
          <TrendChart
            data={graficos?.consultasPorDia ?? []}
            dayActivities={trendDayActivities}
            options={chartOptions}
            onOptionsChange={setChartOptions}
            index={1}
          />
        </div>

        <div className="h2-col-4">
          <AgendaMiniCalendar
            selectedDate={selectedDate}
            onDateSelect={handleDateSelect}
            highlightedDates={consultationDates}
            onScheduled={refetch}
            index={2}
          />
        </div>

        {/* LINHA 3 — Donut + Weekly + Consultas (3-3-6) */}
        <div className="h2-col-3">
          <StatusDonut
            nova={donutDistribution.NOVA ?? 0}
            retorno={donutDistribution.RETORNO ?? 0}
            cancelado={donutDistribution.CANCELADO ?? 0}
            concluidosNova={donutDone.NOVA ?? 0}
            concluidosRetorno={donutDone.RETORNO ?? 0}
            period={period}
            index={3}
          />
        </div>

        <div className="h2-col-3">
          <WeeklyBarCard
            data={graficos?.atendimentosSemanaAtual ?? graficos?.consultasPorDia ?? []}
            index={4}
          />
        </div>

        <div className="h2-col-6">
          <ConsultasTableCard
            ultimas={atividades?.ultimasConsultas ?? []}
            proximas={atividades?.proximasConsultas ?? []}
            filterDate={filterDate}
            onClearFilter={handleClearFilter}
            onRowClick={handleRowClick}
            index={5}
          />
        </div>
      </motion.div>

      <TutorialPopup steps={DASHBOARD_STEPS} pageKey="dashboard-2" showWelcome={true} />
    </main>
  );
}
