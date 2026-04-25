# AUTON Health — Home 2.0 Complete Reference

**Projeto:** `apps/frontend`
**Rota:** `/dashboard-2`
**Stack:** Next.js 14 App Router + TypeScript + Framer Motion + Supabase

---

## 1. Estrutura de Arquivos

```
apps/frontend/src/
├── app/(dashboard)/dashboard-2/
│   ├── page.tsx            ← orquestrador principal, grid layout, computações heroKpi
│   ├── home2.css           ← todos os estilos .h2-* da tela
│   └── tokens.css          ← design tokens CSS custom properties --h2-*
│
├── components/home2/
│   ├── GreetingBar.tsx     ← saudação animada + filtro de período
│   ├── KpiStrip.tsx        ← card horizontal 4 células (HOJE/Pacientes/Tempo/Finalização)
│   ├── HeroKpiCard.tsx     ← célula HOJE do strip (navy gradient, 2-zone layout)
│   ├── StatusDonut.tsx     ← anel SVG multi-segmento com strokeDashoffset
│   ├── RadialProgressCard.tsx ← taxa de finalização radial orange + empty state
│   ├── WeeklyBarCard.tsx   ← barras da semana com tooltip customizado
│   ├── TrendChart.tsx      ← wrapper Presencial vs Telemedicina + GranularityPicker
│   ├── LineChart.tsx       ← SVG puro, niceCeil, generateYTicks, tooltip hover
│   ├── GranularityPicker.tsx ← pills Dia / Intervalo / Mês (Ano REMOVIDO)
│   ├── AgendaMiniCalendar.tsx ← calendário mini com seleção de data + CTA agendar
│   ├── ScheduleModal.tsx   ← modal de agendamento (portal, validação time > now)
│   ├── ConsultasTableCard.tsx ← tabela últimas/próximas consultas
│   ├── PeriodFilter.tsx    ← pills hoje/7d/15d/30d do GreetingBar
│   ├── motion.ts           ← variants Framer reutilizáveis
│   └── types.ts            ← DashboardData, ChartOptions, PeriodKey, etc.
│
├── hooks/
│   └── useDashboardData.ts ← fetch + mock + abort + debounce + isEmptyDashboard
│
└── components/shell/
    ├── Rail.tsx            ← nav lateral v1/v2 com peek button
    ├── TopBar.tsx          ← barra superior com busca + user menu
    └── shell.css           ← estilos do shell
```

---

## 2. Design Tokens (`tokens.css`)

```css
/* Superfícies */
--h2-bg:           #f0f4f8   (light) / #0d1117   (dark)
--h2-surface:      #ffffff   (light) / #161b22   (dark)
--h2-surface-2:    #f8fafc   (light) / #1c2128   (dark)

/* Bordas */
--h2-border:       rgba(0,0,0,.08)   (light) / rgba(255,255,255,.08) (dark)
--h2-border-subtle:rgba(0,0,0,.04)

/* Texto */
--h2-text:         #0f172a   (light) / #e2e8f0   (dark)
--h2-text-muted:   #64748b   (light) / #8b949e   (dark)

/* Marca */
--h2-primary:      #1e3a5f   (navy — fundo do HeroKpiCard e KpiStrip hero cell)
--h2-action:       #4765eb   (azul elétrico — botões, links, hover line)
--h2-accent:       #ff6418   (laranja — today bar, radial progress, CTA nova consulta)

/* Séries de dados no gráfico */
--h2-series-presencial:  #4765eb
--h2-series-telemedicina:#10b981

/* Séries do StatusDonut */
--h2-series-nova:      #4765eb
--h2-series-retorno:   #10b981
--h2-series-cancelado: #94a3b8

/* Raio e sombra */
--h2-radius:  14px
--h2-radius-sm: 8px
--h2-shadow:  0 1px 3px rgba(0,0,0,.06), 0 1px 2px rgba(0,0,0,.04)
--h2-shadow-md: 0 4px 6px rgba(0,0,0,.07), 0 2px 4px rgba(0,0,0,.04)
```

---

## 3. Grid Layout

### Estrutura 12 colunas (`home2.css`)

```
.h2-grid = display:grid, grid-template-columns: repeat(12,1fr), gap:16px
.h2-col-3  = grid-column: span 3
.h2-col-4  = grid-column: span 4
.h2-col-6  = grid-column: span 6
.h2-col-8  = grid-column: span 8
.h2-col-12 = grid-column: span 12
```

### Layout atual da tela (page.tsx)

```
ROW 1: KpiStrip col-12       ← 4 células horizontais (HOJE | Pacientes | Tempo | Finalização)
ROW 2: TrendChart col-8  +  AgendaMiniCalendar col-4
ROW 3: StatusDonut col-3  +  WeeklyBarCard col-3  +  ConsultasTableCard col-6
```

**min-heights no CSS:**
- `.h2-trend` → `min-height: 480px`
- `.h2-calendar` → `min-height: 480px`
- `.h2-donut` → `min-height: 380px`
- `.h2-weekly` → `min-height: 380px`
- `.h2-consultas` → `min-height: 380px`

### Breakpoints responsivos

```
≥1280px: layout como acima
1024px:  TrendChart col-8 stacks, Calendar col-4 stacks
768px:   todos os cards col-12 (single column)
<640px:  idem 768, alturas reduzem
```

---

## 4. Componentes Principais

### 4.1 KpiStrip

- **Arquivo:** `components/home2/KpiStrip.tsx`
- Card horizontal com 4 células em flex row
- Célula 1 (HOJE): fundo navy `--h2-primary`, gradient interno, glow orange no canto inferior direito, número 64px (não 96)
- Células 2-4: fundo `--h2-surface`, hover com tint blue rgba(71,101,235,.04) + linha bottom ::after orange
- Props: `heroKpi {consultasHoje, concluidasHoje, heroLabel}`, `estatisticas`, `proximasConsultas`, `ultimasConsultas`
- `heroLabel` pode ser "Hoje" ou "21 abr" (quando data filtrada)
- Motion: `staggerContainer` no wrapper, `fadeUp` por `StripCell = motion.section`

### 4.2 StatusDonut

- **Arquivo:** `components/home2/StatusDonut.tsx`
- SVG `<circle>` com `size=160`, `stroke=14`, `radius = (size-stroke)/2`
- `circumference = 2 * π * radius`
- Segmentos: NOVA (azul #4765eb), RETORNO (verde #10b981), CANCELADO (cinza #94a3b8)
- **BUG CRÍTICO RESOLVIDO:** usar `strokeDashoffset` para animar, NUNCA `pathLength`
  - `pathLength: 0→1` sobrescreve strokeDasharray e colapsa todos segmentos → anel fica uniforme cinza
  - Correto: `strokeDasharray={s.length + ' ' + circumference}` estático + `initial={{ strokeDashoffset: circumference }}` `animate={{ strokeDashoffset: -s.offset }}`
- Track (anel cinza de fundo): `strokeDasharray={circumference}` sem offset

### 4.3 RadialProgressCard

- **Arquivo:** `components/home2/RadialProgressCard.tsx`
- Anel orange SVG (similar ao Donut mas single-segment)
- **Empty state:** quando `taxaSucesso===0 && consultasConcluidas===0` → mostrar "—" cinza no centro + texto "Aguardando a primeira consulta do período", sem chip de variação
- Com dados: centro "87 %" 44px + "finalização" abaixo; lateral: número concluídas (24px) + "concluídas" (12px muted) + chip

### 4.4 TrendChart + LineChart

- **TrendChart** (`components/home2/TrendChart.tsx`): wrapper que prepara `labels[]` e `series[]` para LineChart
  - Modo `day`: histograma por hora 07h-20h de `dayActivities`; `isEmpty: false` sempre
  - Modo `month`: agrega 12 meses do ano em `aggregateByMonth(data, year)`; `isEmpty` se todos zeros
  - Modo `range`: `fillDateRange(data, from, to)` preenche buracos com zero; cap 90 pontos
  - Modo `year` foi **REMOVIDO** (não existe mais)

- **LineChart** (`components/home2/LineChart.tsx`): SVG puro
  - ViewBox `1000 × height`, padding `{top:10, right:16, bottom:36, left:36}`
  - `niceCeil(max)`: mínimo 4 mesmo para max=0 (garante ≥5 ticks: 0,1,2,3,4)
  - `hasData = nPoints > 0` (não filtrar valores zero — gráfico sempre renderiza se há pontos)
  - Tooltip: AnimatePresence, posição `left: (xOf(hover)/VB_W)*100%`
  - Gradiente de área por série com `linearGradient` (stopOpacity 0.22 → 0)
  - Animação de linha: `pathLength: 0→1` — correto para `<path>`, o problema de pathLength é só em `<circle>`

### 4.5 GranularityPicker

- **Arquivo:** `components/home2/GranularityPicker.tsx`
- **3 opções apenas:** Dia · Intervalo · Mês
- Modo `month`: exibe `<select>` de ano (mostra os 12 meses do ano selecionado)
- Modo `day`: exibe `<input type="date">` para selecionar o dia
- Modo `range`: exibe dois `<input type="date">` (from / to)
- Opção `year` foi removida completamente (array TYPES e branch de render)

### 4.6 AgendaMiniCalendar

- **Arquivo:** `components/home2/AgendaMiniCalendar.tsx`
- Prop `onDateSelect(date: Date | null)` conecta ao page.tsx como filtro global
- Data passada: sem CTA
- Data hoje: CTA "Agendar para hoje" com `nextHalfHourSlot()` como `initialTime`
- Data futura: CTA "Agendar para DD MMM"
- Ao clicar: abre `ScheduleModal` com `initialDate` e `initialTime` pré-preenchidos
- Prop `onScheduled` → chama `refetch()`

### 4.7 ScheduleModal

- **Arquivo:** `components/home2/ScheduleModal.tsx`
- Portal via `createPortal(modal, document.body)`
- Busca de pacientes: debounced dropdown
- `minTimeIfToday`: quando `date === hoje`, `<input type="time">` tem `min=HH:MM` atual
- Validação: `isTimeInPast` → input vermelho + hint text
- POST `/consultations/schedule`

### 4.8 WeeklyBarCard

- **Arquivo:** `components/home2/WeeklyBarCard.tsx`
- Barras CSS puras (não SVG), hoje em `--h2-accent`, demais em `--h2-primary`
- Tooltip customizado por coluna (AnimatePresence + fade-up), mostra: dia, total, presencial, telemedicina
- Hover: `filter: brightness(1.1)` na barra + bg tint na coluna

### 4.9 GreetingBar

- **Arquivo:** `components/home2/GreetingBar.tsx`
- Saudação: `Bom dia / Boa tarde / Boa noite`
- Nome: **sempre sanitizar** antes de adicionar prefixo:
  ```ts
  const cleanName = (medicoName || '').replace(/^\s*dr[a\.]*\s*/i, '').trim() || 'Carregando...';
  const words = `${greeting}, Dr(a) ${cleanName}`.split(' ');
  ```
  Evita "Dr(a) Dra. Mock" quando backend já retorna "Dra. Fulana"
- Palavras animadas com `wordsSlideUp` de `motion.ts`

---

## 5. Motion System (`motion.ts`)

```ts
// Variants disponíveis
staggerContainer  // container com staggerChildren 0.08s
fadeUp            // opacity 0→1, y 20→0, delay por custom index
heroScaleIn       // scale 0.93→1, opacity 0→1
wordsSlideUp      // y 100%→0 por palavra (para GreetingBar)
slideInRight      // x 40→0, opacity 0→1

// IMPORTANTE: usar arrays literais para ease, não Transition['ease']
// Ex: ease: [0.4, 0, 0.2, 1]  ← sem type cast
```

**Padrão de uso nos cards:**
```tsx
<motion.article
  custom={index}
  variants={fadeUp}
  initial="hidden"
  animate="show"
  whileHover={{ y: -3 }}
  transition={{ duration: 0.2 }}
>
```

---

## 6. Hook `useDashboardData`

**Arquivo:** `hooks/useDashboardData.ts`

### Estado gerenciado
- `data: DashboardData | null`
- `loading: boolean` (primeira carga)
- `refreshing: boolean` (recarga silenciosa)
- `period: PeriodKey` ('hoje' | '7d' | '15d' | '30d')
- `chartOptions: ChartOptions` (periodType, date, rangeFrom, rangeTo, year)

### Lógica chave
- `isEmptyDashboard(d)`: verifica só KPI stats (totalPacientes, consultasHoje, consultasConcluidasMes, duracaoMediaSegundos, taxaSucesso) — não verifica atividades
- Fallback: erro total ou empty dashboard → usa `buildMockData()` para nunca mostrar tela quebrada
- `isMock = NEXT_PUBLIC_MOCK === 'true'` → pula fetch completamente
- AbortController + debounce 250ms em mudanças de period/chartOptions
- `initialLoadRef` previne double-fetch no StrictMode

### Mock Data (`buildMockData`)
```
medico: { name: 'Dra. Mock', specialty: 'Clínico Geral', crm: '000000-MOCK', subscription_type: 'PRO' }
estatisticas: { totalPacientes: 342, consultasHoje: 7, consultasConcluidasMes: 128,
                duracaoMediaSegundos: 872, taxaSucesso: 87, variacaoPacientes: 8, variacaoConsultas: 4 }
```

Consultas hoje (c1-c5): 08:30, 10:15, 11:45, 14:00, 15:30
Consultas ontem (c6-c10): 09:00, 10:30, 14:00, 15:30, 17:00
Próximas (p1-p3): hoje 16:45, hoje 18:00, amanhã +3h

`buildMockConsultasPorDia(today)`: 30 dias com variação sine/cosine realista
`buildMockSemana(today)`: [5,5,4,5,3,2] para Seg-Sáb

---

## 7. Tipos Principais (`types.ts`)

```ts
type PeriodKey = 'hoje' | '7d' | '15d' | '30d'

type ChartPeriodType = 'day' | 'range' | 'month'  // 'year' REMOVIDO

interface ChartOptions {
  periodType: ChartPeriodType
  date: string       // YYYY-MM-DD (modo day)
  rangeFrom: string  // YYYY-MM-DD
  rangeTo: string    // YYYY-MM-DD
  year: number       // permanece para compat. payload, mas não exposto na UI
}

function defaultChartOptions(): ChartOptions {
  return { periodType: 'month', date: todayISO(), rangeFrom: firstDayOfMonthISO(),
           rangeTo: todayISO(), year: new Date().getFullYear() }
}

interface DashboardData {
  medico: { id, name, specialty, crm, subscription_type }
  estatisticas: { totalPacientes, consultasHoje, consultasConcluidasMes,
                  duracaoMediaSegundos, duracaoMediaPresencialSegundos,
                  duracaoMediaTelemedicinaSegundos, taxaSucesso,
                  variacaoPacientes, variacaoConsultas }
  distribuicoes: { porStatus, porAndamento, concluidosPorAndamento, porTipo }
  atividades: { ultimasConsultas: ConsultaItem[], proximasConsultas: ConsultaItem[] }
  graficos: { consultasPorDia: DailyPoint[], atendimentosSemanaAtual: DailyPoint[] }
}

interface ConsultaItem {
  id, patient_name, consultation_type, status?, duration?,
  created_at, consulta_inicio, patients: { name, email }
}

interface DailyPoint {
  date: string  // YYYY-MM-DD
  total, presencial, telemedicina, concluidas: number
}
```

---

## 8. page.tsx — Computações importantes

```tsx
// Filtro de data do calendário
const [filterDate, setFilterDate] = useState<Date | null>(null);
const [selectedDate, setSelectedDate] = useState<Date | null>(null);

// heroKpi: recalculado quando filterDate muda
const heroKpi = useMemo(() => {
  if (!filterDate || !data) {
    return { consultasHoje: data?.estatisticas.consultasHoje ?? 0, concluidasHoje, label: 'Hoje' };
  }
  const iso = toLocalISO(filterDate);  // YYYY-MM-DD local
  const all = [...ultimas, ...proximas];
  const ofDay = all.filter(c => isSameLocalDay(new Date(c.consulta_inicio || c.created_at), iso));
  const concluidas = ofDay.filter(c => c.status === 'COMPLETED' || c.duration > 0).length;
  return { consultasHoje: ofDay.length, concluidasHoje: concluidas, label: formatDayShort(filterDate) };
}, [filterDate, data, ...]);

// handleDateSelect: conectado ao AgendaMiniCalendar
function handleDateSelect(date: Date | null) {
  if (!date || isToday(date)) {
    setFilterDate(null); setSelectedDate(null);
    setChartOptions({ periodType: 'month' });
    return;
  }
  setFilterDate(date); setSelectedDate(date);
  setChartOptions({ periodType: 'day', date: toLocalISO(date) });
}

// trendDayActivities: consultas do dia filtrado para histograma
const trendDayActivities = useMemo(() => {
  if (!filterDate || !data) return [];
  const iso = toLocalISO(filterDate);
  return [...ultimas, ...proximas].filter(c =>
    isSameLocalDay(new Date(c.consulta_inicio || c.created_at), iso)
  );
}, [filterDate, data, ...]);
```

---

## 9. Shell de Navegação

### Rail (`components/shell/Rail.tsx`)

- Dois grupos: `primaryV1` e `primaryV2` separados por divider + label "2.0"
- Estado: `isExpanded` (localStorage persistence), toggle por `PeekButton`
- **Peek button:** posição absoluta `top: 50%, right: -14px`, aparece em hover via `opacity: 0 → 1`
  - Collapsed → mostra ChevronRight pulsando direita
  - Expanded → mostra ChevronLeft pulsando esquerda
- Collapsed: labels hidden, apenas ícones visíveis

### Rotas (`lib/nav/routes.ts`)

```ts
interface NavItem { href, label, icon, generation?: 'v1' | 'v2' }

v1: /dashboard, /agenda, /consultas, /pacientes, /treinamento
v2: /dashboard-2, /consultas-2, /pacientes-2, /rede-apoio, /chat-ia
```

---

## 10. Bugs Conhecidos e Fixes

| Bug | Causa | Fix |
|-----|-------|-----|
| StatusDonut todo cinza | `pathLength` framer sobrescreve `strokeDasharray` | Usar `strokeDashoffset: circumference → -s.offset` |
| Y-axis só tick "1" | `niceCeil` retornava 1 para max=1 | `if (max <= 4) return 4` (mínimo 4) |
| Y-axis 0-100 para max=60 | `niceCeil` branch `n<=8` não existia, caía no `niceN=10` | Adicionar `n<=6 → 6`, `n<=8 → 8` |
| TrendChart vazio com valores zero | `hasData` checava `values.some(v > 0)` | `hasData = nPoints > 0` apenas |
| Greeting "Dr(a) Dra. Mock" | Prefixo adicionado sobre nome já prefixado | Sanitizar com regex antes de adicionar |
| Dia 21 sem dados no histograma | Mock só tinha consultas de hoje | Adicionar 5 consultas para `dayOffset=-1` |
| `isEmptyDashboard` muito restritivo | Checava atividades que backend pode ter | Checar só 5 KPI stats numéricos |
| `motion.ts` erro TS `Transition['ease']` | Tipo não exportado do Framer | Usar array `as const` diretamente |

---

## 11. Padrões CSS Importantes (`home2.css`)

### Card base
```css
.h2-card {
  background: var(--h2-surface);
  border: 1px solid var(--h2-border);
  border-radius: var(--h2-radius);
  box-shadow: var(--h2-shadow);
  padding: 20px 24px;
}
```

### Hover padrão de card
```css
/* NÃO usar translateY em CSS hover — quebra border alignment com cards adjacentes */
/* Framer whileHover={{ y: -3 }} cuida do lift */
.h2-card:hover { box-shadow: var(--h2-shadow-md); }
```

### LineChart tooltip
```css
.h2-linechart__tooltip {
  position: absolute;
  bottom: calc(100% + 8px);
  transform: translateX(-50%);
  /* left é calculado em JS: (xOf(hover)/VB_W)*100% */
}
```

### Regra geral: remover `animation:` CSS de classes com Framer motion
Evita conflito entre CSS animation e Framer variants.

---

## 12. Outros Screens 2.0 com Motion

Mesmo padrão `fadeUp` + `staggerContainer` aplicado em:
- `/consultas-2/page.tsx` + `consultas2.css`
- `/pacientes-2/page.tsx` + `pacientes2.css`
- `/rede-apoio/` — `ProfessionalCard.tsx` com `motion.article`
- `/chat-ia/` — `ChatItem`, `ChatSidebar`, `NewChatModal`, `ContextMenu`, `EmptyState`

---

## 13. Gatilhos de Refetch

- Mudar `period` → debounce 250ms → `fetchData(false)` (refreshing=true)
- Mudar `chartOptions` → idem
- `refetch()` manual → `fetchData(data === null)`
- `onScheduled` no AgendaMiniCalendar → chama `refetch()`
- AbortController: cancela request anterior automaticamente

---

## 15. Agenda 2.0 (`/agenda-2`)

### Arquivos criados

```
hooks/useAgendaData.ts                            ← hook de dados + tipos
components/agenda2/AgendaKpiStrip.tsx             ← KPI strip da agenda
components/agenda2/AgendaCalendar.tsx             ← calendário mensal
components/agenda2/DayPanel.tsx                   ← painel do dia selecionado
app/(dashboard)/agenda-2/page.tsx                 ← orquestrador
app/(dashboard)/agenda-2/layout.tsx
app/(dashboard)/agenda-2/agenda2.css              ← estilos .ag2-* + extends h2-*
```

### Grid Layout
```
ROW 1: AgendaKpiStrip (col-12) — 4 células
  [Hoje: N consultas hero navy] [Esta semana] [Próxima consulta] [Agendadas no mês]

ROW 2: AgendaCalendar (ag2-col-8) + DayPanel (ag2-col-4)
  Left: Calendário mensal com chips coloridos por status
  Right: Timeline do dia selecionado (sticky top: 1.25rem)
```

### Hook `useAgendaData`
- Fetch: `GET /agenda?year=Y&month=M` com cancel em unmount
- Sorts por data asc
- Computados: `consultasHoje`, `consultasSemana`, `consultasMes`, `proximaConsulta`
- `openSchedule(date)`: pré-calcula `scheduleDate` + `scheduleTime` (next half-hour se hoje)
- `navigateMonth(dir)` / `goToToday()`

### Status → Color mapping
```
AGENDAMENTO, CREATED  → blue     (#4765eb)
RECORDING             → red      (#ef4444)
PROCESSING            → amber    (#f59e0b)
VALIDATION, VALID_*   → lavender (#8d9eeb)
COMPLETED             → green    (#10b981)
CANCELLED, ERROR      → gray     (#7a788f)
```

### CSS Namespace
- `.ag2-*` para estilos específicos da agenda
- Reutiliza: `.h2-card`, `.h2-kpi-strip`, `.h2-btn`, `.h2-icon-chip`, `.h2-schedule` (modal)
- `.ag2-calendar__cell--today` → fundo laranja sutil; `.ag2-calendar__cell--selected` → azul action
- `.ag2-tc` = timeline card com `::before` colored left bar
- `.ag2-tc__actions` = opacity 0 → 1 on hover (edit/delete/enter buttons)

### Modais (inline em page.tsx)
- `EditModal`: altera date/time/type via `PATCH /consultations/{id}`
- `DeleteModal`: confirma via `DELETE /consultations/{id}`
- Ambos via `createPortal(modal, document.body)` + `heroScaleIn` variant
- Reutiliza `ScheduleModal` de `components/home2/ScheduleModal.tsx`

### Rota registrada em `lib/nav/routes.ts`
```ts
{ id: 'agenda-2', label: 'Agenda 2.0', href: '/agenda-2', generation: 'v2' }
```

---

## 16. Treinamento 2.0 (`/treinamento-2`)

### Arquivos criados

```
hooks/useTrainingProgress.ts                      ← localStorage (chave auton:training-progress:v1)
components/treinamento2/lessonsData.ts            ← catálogo (11 aulas + 5 categorias) + tipos
components/treinamento2/TrainingKpiStrip.tsx      ← strip KPI (4 células)
components/treinamento2/TrainingFilterBar.tsx     ← busca + pills motion + sort select
components/treinamento2/CourseCard.tsx            ← card com capa 16:9 + overlay + toggle
components/treinamento2/CourseModal.tsx           ← modal iframe PandaVideo (heroScaleIn)
components/treinamento2/ContinueWatchingRow.tsx   ← card horizontal condicional
app/(dashboard)/treinamento-2/page.tsx
app/(dashboard)/treinamento-2/layout.tsx
app/(dashboard)/treinamento-2/treinamento2.css    ← estilos .tr2-* + reuse .h2-*
```

### Grid Layout
```
HEADER: Título "Treinamento" + subtítulo + botão [RotateCcw Resetar progresso] condicional
ROW 1:  TrainingKpiStrip (col-12) — [Progresso hero navy com pct gloss] [Categorias] [Tempo] [Próxima]
ROW 2:  TrainingFilterBar (col-12) — [🔍 busca] [pills motion layoutId] [sort select]
ROW 3:  ContinueWatchingRow (col-12, condicional) — se progress.lastOpenedId e !isWatched
ROW 4:  Grid de CourseCard (3-col → 2-col @1279 → 1-col @768)
```

### Sistema de progresso — `useTrainingProgress`
- Storage key: `auton:training-progress:v1`
- Estado: `{ watched: string[], lastOpenedId: string | null, lastOpenedAt: number | null }`
- Hidratação em `useEffect` + flag `hydrated` para evitar overwrite SSR
- Auto-marca "watched" após **5 segundos** de modal aberto (via `CourseModal` com timeout + `onWatchThreshold`)
- Toggle manual: botão 30px no hover do card + botão no footer do modal
- Reset com `window.confirm`

### Capas preservadas
- Referências `/UX/CAPA AULA {1-11}.png` mantidas intactas
- `loading="lazy"` nos `<img>` para não bloquear primeiro render
- Aspect-ratio 16/9 via CSS, não via manipulação da imagem
- Fundo fallback: `linear-gradient(135deg, #0f2b3d, var(--h2-primary), var(--h2-action))`

### Motion aplicado
- `staggerContainer` no grid + `fadeUp` custom={i} nos cards
- `whileHover={{ y: -4 }}` no card
- Cover image: `transform: scale(1.05)` no hover via CSS puro
- Overlay: `opacity 0 → 1` no hover
- Play button: `scale(0.88) → 1` com `--h2-ease-out-soft`
- LayoutGroup + `layoutId="tr2-chip-pill"` nas pills de categoria (motion pill animado)
- Modal: `heroScaleIn` + overlay fade
- ContinueWatching: `opacity 0, x 20 → 0` (slide-in da direita)

### Busca + ordenação
- Busca normalizada (lowercase + strip accents via NFD)
- Filtra por `title` + `description`
- Sort: `default` / `unwatched` (não assistidas primeiro) / `recent` (última aberta primeiro)

### Rota registrada
```ts
// lib/nav/routes.ts
{ id: 'treinamento-2', label: 'Treinamento 2.0', href: '/treinamento-2',
  icon: GraduationCap, generation: 'v2', helpVideoId: 'treinamento' }
// ROUTE_TITLES['/treinamento-2'] = 'Treinamento'
```

### Não tocar (v1 permanece)
- `/treinamento/*` (page.tsx + treinamento.css) continua funcional para comparação

---

## 17. Gestão de Clínica 2.0 (`/clinica-gestao-2`)

### Arquivos criados

```
hooks/useClinicDoctors.ts                              ← encapsula Supabase + gateway POST
components/clinica-gestao-2/DoctorRegistrationCard.tsx ← col-4: formulário
components/clinica-gestao-2/DoctorsListCard.tsx        ← col-8: tabela
components/clinica-gestao-2/DoctorRow.tsx              ← linha motion.tr
components/clinica-gestao-2/EditDoctorModal.tsx        ← portal modal edit
components/clinica-gestao-2/BlockDoctorModal.tsx       ← portal modal confirm (dinâmico: block/unblock)
app/(dashboard)/clinica-gestao-2/page.tsx              ← orquestrador + toast
app/(dashboard)/clinica-gestao-2/layout.tsx
app/(dashboard)/clinica-gestao-2/clinica2.css          ← estilos .cg2-* + reuse .h2-*
```

### Grid Layout

```
HEADER: Título "Gestão de Clínica" + subtítulo
ROW 1 (h2-grid 12 colunas):
  [DoctorRegistrationCard h2-col-4, sticky top: 1.25rem]
  [DoctorsListCard h2-col-8]
```

### Hook `useClinicDoctors`

- Init: `SELECT medicos.id, clinica_id WHERE user_auth = user.id` → `clinicId`
- List: `SELECT * FROM medicos WHERE clinica_id = X AND is_doctor = true AND user_auth != adminUserId ORDER BY medico_deletado ASC, created_at DESC`
- `registerDoctor`: `POST ${NEXT_PUBLIC_GATEWAY_HTTP_URL}/api/clinic/registry-doctor` + Bearer token; em sucesso chama refresh()
- `updateDoctorName`: UPDATE via Supabase
- `setBlocked(id, blocked)`: UPDATE `medico_deletado` via Supabase — **unifica block + unblock da v1** (mesma função)
- Retorna `{ success, error?, doctorName? }` em todas as ações mutáveis para feedback centralizado

### Preservação de funções 1:1

- ✅ Cadastrar médico (gateway POST)
- ✅ Listar médicos da clínica (filtros idênticos v1)
- ✅ Editar nome (email desabilitado no modal)
- ✅ Bloquear acesso (modal de confirmação)
- ✅ Desbloquear acesso (modal de confirmação dinâmico)
- ✅ Atualizar lista (botão RotateCcw)
- ✅ Feedback sucesso/erro (toast global + alert inline no card de cadastro)
- ✅ Texto "Senha: meuprimeiroacesso_123456789"
- ✅ Estado bloqueado (strikethrough + badge "Bloqueado" + avatar vermelho)

Zero features novas. Zero features removidas.

### CSS Namespace
- `.cg2-*` específico; reutiliza `.h2-card`, `.h2-icon-chip--blue/violet/orange/mint`
- `.cg2-tr.is-blocked` → opacity 0.65 + strikethrough no nome/email
- `.cg2-avatar` muda para vermelho-dangher quando bloqueado
- `.cg2-action-btn--edit/block/unblock` com hover colorido (azul/vermelho/verde)

### Motion aplicado
- `staggerContainer` no grid → `fadeUp custom={0,1}` nos dois cards
- `rowFadeIn` em cada `DoctorRow` (delay 0.05 × i)
- `AnimatePresence` + `layout` na lista → remoção suave ao bloquear/desbloquear
- Modais: `heroScaleIn` + overlay blur
- Toast: slide-in da direita inferior + auto-dismiss 3.8s
- `cg2-spin` anima o RotateCcw enquanto `loading`

### Rota registrada
```ts
// lib/nav/routes.ts
{ id: 'clinica-gestao-2', label: 'Gestão de Clínica 2.0', href: '/clinica-gestao-2',
  icon: LayoutDashboard, section: 'admin', roles: ['clinica_admin'] }
// ROUTE_TITLES['/clinica-gestao-2'] = 'Gestão de Clínica'
```

### Não tocar (v1 permanece)
- `/clinica/gestao/*` (page.tsx 843 linhas + gestao.css 918 linhas) intacta para comparação

---

## 18. Cadastro 2.0 (`/cadastro-2/[tab]`)

### Escopo
Monolito v1 de 3181 linhas (`app/cadastro/[tab]/CadastroTabContent.tsx`) decomposto em ~30 arquivos pequenos, todos abaixo de 500 linhas. Paridade 1:1 com v1 — mesmas 6 abas, 20+ endpoints, validações e fluxos preservados. V1 permanece intacta.

### Arquivos criados

```
app/(dashboard)/cadastro-2/
  layout.tsx
  page.tsx                                    ← redirect → /pacientes
  cadastro2.css                               ← ~1100 linhas de .cad2-*
  [tab]/page.tsx                              ← orchestrator com Toast
  [tab]/[id]/page.tsx                         ← drill-down refeicoes/treinos

components/cadastro2/
  types.ts                                    ← tipos + CATEGORIAS + helpers
  CadastroShell.tsx                           ← header + tabs motion pill
  CadastroToolbar.tsx                         ← busca + favoritos + CTA
  CadastroGrid.tsx                            ← stagger grid
  CadastroEmpty.tsx                           ← empty state compartilhado
  CadastroSkeleton.tsx                        ← skeleton de cards
  CadastroPagination.tsx                      ← botões numerados
  forms/TagInput.tsx                          ← input de tags multi
  forms/HorariosInput.tsx                     ← múltiplos horários time picker
  tabs/PacientesTab.tsx
  tabs/AlimentosTab.tsx
  tabs/RefeicoesTab.tsx
  tabs/TreinosTab.tsx
  tabs/PrescricoesTab.tsx                     ← sub-tabs motion pill (Todos/Supl/Fito)
  tabs/ClinicaTab.tsx                         ← reusa clinica-gestao-2
  cards/PacienteCard.tsx
  cards/AlimentoCard.tsx
  cards/RefeicaoCard.tsx
  cards/TreinoCard.tsx
  cards/PrescricaoCard.tsx
  modals/AlimentoModal.tsx                    ← autocomplete TACO inline
  modals/RefeicaoModal.tsx                    ← create simples; drill-down gerencia alimentos
  modals/TreinoModal.tsx                      ← create simples; drill-down gerencia exercícios
  modals/PrescricaoModal.tsx                  ← catálogo autocomplete + horários
  modals/FoodSearchDrawer.tsx                 ← drawer direita: Meus + TACO + criar inline
  modals/ExerciseSearchDrawer.tsx             ← drawer direita: busca + criar inline
  details/RefeicaoDetailShell.tsx             ← drill-down com KPI mini-strip
  details/RefeicaoFoodRow.tsx                 ← linha com gramatura live + obs inline
  details/TreinoDetailShell.tsx               ← drill-down com KPI mini-strip
  details/TreinoExerciseRow.tsx               ← linha com séries/reps/descanso edit

hooks/
  useRolePermissions.ts                       ← supabase: admin || clinica_admin
  useCadastroPacientes.ts
  useCadastroAlimentos.ts                     ← com searchTaco
  useCadastroRefeicoes.ts                     ← com add/update/remove sub-itens + TACO
  useCadastroTreinos.ts                       ← com add/update/remove sub-itens
  useCadastroPrescricoes.ts                   ← unifica suplementos + fitoterapicos
```

### Arquitetura diferente da v1 (100% reorganizada)
- **Drill-down via URL** (`/cadastro-2/refeicoes/[id]`, `/cadastro-2/treinos/[id]`) em vez de estado interno da v1 — bookmarkable, browser back funciona
- **Drawer lateral** (slide-in direita) substituiu modal expansível da v1 para busca de alimentos/exercícios
- **KPI mini-strip** no detalhe (somas nutricionais, total de séries, grupos musculares distintos) — reusa `.h2-kpi-strip`
- **Motion pill** em tabs principais + sub-tabs de prescrições (LayoutGroup + layoutId)
- **Tabs com count badge** animando cor on-active

### Endpoints preservados (zero mudanças de API)
```
Pacientes:    GET /patients, POST /patients
Alimentos:    GET/POST/PUT/DELETE /cadastro/alimentos, PATCH /cadastro/alimentos/:id/favorito
TACO:         GET /alimentos-nutricionais (busca em tempo real)
Meus alim:    GET /cadastro-alimentos (busca drawer refeições)
Exercícios:   GET/POST /cadastro-exercicios
Refeições:    GET/POST/PUT/DELETE /cadastro-refeicoes + /:id/alimentos, PATCH favorito
Treinos:      GET/POST/PUT/DELETE /cadastro-treinos + /:id/exercicios, PATCH favorito
Prescrições:  GET/POST/PUT/DELETE /cadastro-prescricoes/{tipo}, PATCH favorito
Catálogo:     GET /cadastro/{suplementos|fitoterapicos} (autocomplete)
```

### Paridade funcional 1:1 (zero features novas, zero removidas)
- ✅ 6 abas com count badge
- ✅ Regra de admin para aba Clínica
- ✅ Busca com debounce 500ms (drawer: 400ms)
- ✅ Filtro favoritos (toggle Star)
- ✅ Paginação 20/página (pacientes) / 50/página (refeições, treinos)
- ✅ Sub-tabs Todos/Suplementos/Fitoterápicos em prescrições
- ✅ Autocomplete TACO em alimentos com valores por 100g + recalculo por porção
- ✅ Drawer busca alimentos com 2 fontes (Meus + TACO) + criar inline
- ✅ Drawer busca exercícios + criar inline
- ✅ Gramatura editável ao vivo com recalculo nutricional
- ✅ Observação inline com Pencil edit → Check/X
- ✅ Séries/reps/descanso com auto-save debounce
- ✅ Tags personalizadas (refeições/treinos)
- ✅ Horários múltiplos (prescrições) com time picker
- ✅ Confirm antes de deletar
- ✅ Status "Já adicionado" bloqueia duplicatas no drawer
- ✅ Reutiliza `<PatientForm />` v1 no modal de novo paciente
- ✅ Reutiliza `DoctorRegistrationCard`/`DoctorsListCard` de clinica-gestao-2 na aba Clínica

### Rota registrada em `lib/nav/routes.ts`
```ts
{ id: 'cadastro-2', label: 'Cadastro 2.0', href: '/cadastro-2',
  icon: FileText, section: 'primary', generation: 'v2',
  shortcut: 'g d', helpVideoId: 'cadastro' }
// ROUTE_TITLES para todas as sub-rotas /cadastro-2/*
```

### Não tocar (v1 permanece)
- `/cadastro/*` (3181 + 882 linhas) — intacta
- `components/patients/PatientForm.tsx` — reutilizado
- `components/clinica-gestao-2/*` — reutilizado pela aba Clínica

---

## 19. Nova Consulta 2.0 (`/consulta-2/*`)

### Escopo
Wizard de criação + salas online e presencial reescritos do zero. V1 em `/consulta/*` (CreateConsultationRoom 2500+ linhas, ConsultationRoom 6019 linhas) permanece intacta como fallback. Paridade 1:1 de funções: mesmo fluxo de 3 destinos (Instantânea Online, Instantânea Presencial, Agendamento), mesmos hooks WebRTC, mesmos endpoints.

### Arquivos criados

```
app/(dashboard)/consulta-2/
  layout.tsx
  page.tsx                                    ← redirect → /consulta-2/nova
  nc2.css                                     ← ~1100 linhas de .nc2-*
  nova/page.tsx                               ← wizard orchestrator (Suspense + client)
  online/page.tsx                             ← sala online (query ?roomId)
  presencial/page.tsx                         ← sala presencial (query ?consultationId)

components/consulta2/
  NovaConsultaWizard.tsx                      ← orchestrator do wizard
  WizardHeader.tsx                            ← header + stepper motion
  WizardFooter.tsx                            ← Cancelar / Voltar / Continuar
  WizardStepContainer.tsx                     ← AnimatePresence por step
  cards/
    ChoiceCard.tsx                            ← card selecionável grande (tipo/modo)
    PatientPickCard.tsx                       ← card compacto de paciente
    SummaryRow.tsx                            ← linha do Review
  steps/
    TypeStep.tsx                              ← Instantânea vs Agendamento
    ModeStep.tsx                              ← Online vs Presencial
    PatientStep.tsx                           ← search + drawer novo paciente
    ScheduleStep.tsx                          ← data/hora + modalidade + calendar
    DeviceStep.tsx                            ← cam preview + mic level OU mic mode
    ReviewStep.tsx                            ← resumo + consent + CTA
  device/
    CameraPreviewCard.tsx                     ← preview 16:9 getUserMedia
    MicLevelMeter.tsx                         ← barra animada dBFS (AnalyserNode)
    MicModeSelector.tsx                       ← single vs dual mic
    DeviceDropdown.tsx                        ← select genérico de devices
  room/
    ConsultationRoomV2.tsx                    ← sala online (composição)
    PresencialRoomV2.tsx                      ← sala presencial (composição)
    RoomHeader.tsx                            ← breadcrumb + timer + rec + network
    RoomDock.tsx                              ← dock inferior pill com toggles + END
    RoomSidebar.tsx                           ← tabs motion pill (5 abas)
    VideoStage.tsx                            ← canvas 16:9 + PIP local
    EndCallModal.tsx                          ← portal + heroScaleIn
    RecordingConsentModal.tsx                 ← portal + heroScaleIn
    tabs/
      PatientTab.tsx                          ← card paciente + ações
      AnamneseTab.tsx                         ← lista com rowFadeIn
      ExamsTab.tsx                            ← upload dropzone + list
      SuggestionsTab.tsx                      ← AI cards com feedback
      TranscriptTab.tsx                       ← stream transcrição com auto-scroll

hooks/
  useNovaConsultaWizard.ts                    ← state machine do wizard + skip rules
  useConsultationRoomActions.ts               ← agregador WebRTC (USE_MOCK=true)
```

### Wizard — stepper linear 5 steps

```
HEADER (sticky): [← Voltar]  Nova Consulta · Etapa 2 de 5  [●●○○○] Tipo→Modo→Pac→Setup→Rev
MAIN (max-w 980px): <AnimatePresence fadeUp>Step content</>
FOOTER (sticky): [Cancelar]                         [Voltar] [Continuar →]
```

- Motion pill no stepper via `Stepper` inline com dots coloridos (active=azul, done=verde)
- `AnimatePresence mode="wait"` + `fadeUp` custom no WizardStepContainer
- Skip rules: `type==='agendamento'` remove `device`, adiciona `schedule`; `instantanea` inverso
- Deep link: `/consulta-2/nova?type=X&mode=Y&patientId=Z` pre-popula state
- Patient step: drawer lateral para `<PatientForm />` v1 (reuso)
- Device step detecta permissão; enumera via `navigator.mediaDevices.enumerateDevices()`
- Review step: `SummaryRow` com edit link que chama `wizard.goTo(step)`

### Sala Online (ConsultationRoomV2)

```
HEADER: [◀ Consultas] · Paciente · [timer navy] [● Gravando] [signal 85ms]
MAIN:   [VIDEO STAGE 16:9 + PIP local top-right]  |  [SIDEBAR tabs motion pill]
DOCK:   [🎤 📷] | [● REC ScrollText] | [⚙️]  [✕ Finalizar]
```

- `VideoStage` com `heroScaleIn` + preview local via getUserMedia
- `RoomSidebar` LayoutGroup com 5 tabs (Patient/Anamnese/Exams/IA/Transcript), motion pill `layoutId="nc2-room-sidebar-pill"`
- `RoomDock` bottom-centered pill, toggle states coloridos (is-active blue, is-muted red, is-recording red+pulse ring)
- `EndCallModal` portal + heroScaleIn + warning se gravação ativa
- `RecordingConsentModal` portal + heroScaleIn + lista LGPD

### Sala Presencial (PresencialRoomV2)

Mesma chrome (header + sidebar + dock) mas:
- **KPI strip no topo** com 4 células: Duração (hero navy) · Mic Médico · Mic Paciente · Gravação
- **TranscriptCard grande** no centro (em vez de VideoStage) com auto-scroll e speaker pills (médico azul, paciente laranja)
- Single-mic: Mic Médico ocupa 2 colunas; Mic Paciente colapsa
- Dock sem camera toggle (presencial não tem vídeo)

### Hook `useConsultationRoomActions`
Agregador que expõe API compacta: `call`, `media`, `recording`, `transcription`, `network`, `patient`, `anamneses`, `exams`, `suggestions`. Em modo `USE_MOCK=true`, simula tudo (timer real-time, transcription chunks a cada 5s, network jitter). Em produção, importa hooks WebRTC v1 reais (`useRecording`, `useMediaDevices`, `useMicMonitor`, `useNetworkQuality`, etc.) sem reescrevê-los.

### Paridade 1:1 com v1 (zero features novas/removidas)

- ✅ Seleção tipo (Instantânea/Agendamento), modo (Online/Presencial), paciente, devices
- ✅ Single-mic vs dual-mic para presencial com warning de posicionamento
- ✅ Camera preview + mic level meter antes de iniciar
- ✅ Novo paciente inline via `<PatientForm />` v1 em drawer
- ✅ Agendamento com date/time/modalidade + Google Calendar toggle
- ✅ Consentimento de gravação obrigatório
- ✅ Sala: video local+remote, mic toggle, cam toggle, rec com consent modal, transcrição ao vivo minimizável
- ✅ Sidebar: Paciente, Anamnese, Exames, AI Sugestões, Transcrição
- ✅ Copy link + exam upload + questionário (MOCK ainda)
- ✅ End call modal de confirmação
- ✅ Cleanup streams + redirect /consultas-2
- ✅ Hooks WebRTC v1 disponíveis para conectar em produção (não reescritos)

### Motion aplicado

- **Stepper:** dots com transition de cor e `box-shadow` ring no ativo
- **Steps:** `AnimatePresence mode="wait"` + `fadeUp`
- **ChoiceCard:** `staggerContainer` grid + `fadeUp custom={i}`, hover `translateY(-4px)` + shadow colorida + top accent strip scaleX(0→1)
- **PatientPickCard:** `rowFadeIn` stagger 0.05s
- **Sidebar tabs:** LayoutGroup + `motion.span layoutId="nc2-room-sidebar-pill"`
- **VideoStage:** `heroScaleIn`
- **Transcript chunks:** CSS `nc2-row-fade-in` animation por chunk; auto-scroll to bottom
- **Dock:** pulse ring quando gravando (CSS keyframe `nc2-pulse-ring`)
- **Modais:** portal + `heroScaleIn` + overlay fade/blur
- **Drawer novo paciente:** slide from right + spring damping 28

### CSS Namespace
`.nc2-*` específico; reutiliza tokens `--h2-*`. Principais grupos:
- `.nc2-wizard*` — wizard shell + header + footer + stepper
- `.nc2-step*` — container de step + kicker + title
- `.nc2-choice-card*` — choice card com variants (--action / --accent) via CSS vars
- `.nc2-patient-pick*` — patient search results
- `.nc2-pill*` — motion pill group (return type, schedule mode)
- `.nc2-device-card*`, `.nc2-camera-preview`, `.nc2-mic-meter*`, `.nc2-mic-mode-card*`
- `.nc2-review*` + `.nc2-summary-row*`
- `.nc2-room-shell*`, `.nc2-room-header*`, `.nc2-room-main`
- `.nc2-video-stage*`, `.nc2-pip*`
- `.nc2-sidebar*` (room tabs) + `.nc2-room-patient-card*` + `.nc2-room-action-btn`
- `.nc2-dock*`
- `.nc2-pres-strip*`, `.nc2-pres-cell*`, `.nc2-pres-main`
- `.nc2-transcript-card*`, `.nc2-speaker-pill*`
- `.nc2-modal*`, `.nc2-drawer*`
- `.nc2-btn*`, `.nc2-field*`, `.nc2-input`, `.nc2-textarea`, `.nc2-select`, `.nc2-checkbox-row`
- `.nc2-rec-badge`, `.nc2-net-chip`, `.nc2-timer-chip`

### Rota registrada
```ts
// lib/nav/routes.ts — primaryV2 group
{ id: 'nova-consulta-2', label: 'Nova Consulta 2.0', href: '/consulta-2/nova',
  icon: PlusCircle, section: 'primary', generation: 'v2',
  shortcut: 'N', shortcutLabel: 'N' }

// ROUTE_TITLES
'/consulta-2': 'Nova Consulta',
'/consulta-2/nova': 'Nova Consulta',
'/consulta-2/online': 'Consulta Online',
'/consulta-2/presencial': 'Consulta Presencial',
```

### Entry points 2.0 migrados para `/consulta-2/nova`
- `components/home2/HeroKpiCard.tsx:123` — Link CTA "Nova consulta" (empty state)
- `components/home2/ConsultasTableCard.tsx:149` — ghost button
- `components/home2/KpiStrip.tsx:92` — CTA cell
- `app/pacientes-2/detalhes/tabs/HistoricoConsultasTab.tsx:80` — deep link com `type=instantanea&patientId=X`

### Não tocar (v1 permanece)
- `/consulta/*` (CreateConsultationRoom + ConsultationRoom + PresencialConsultationContent + webrtc-styles.css) — intactos
- `components/shared/Sidebar.tsx` (sidebar v1) — continua `/consulta/nova`
- `app/consultas/page.tsx` (consultas v1) — continua `/consulta/nova`
- `components/webrtc/*` — reutilizados em produção dentro de `useConsultationRoomActions`
- `components/patients/PatientForm.tsx` — reutilizado dentro do drawer do PatientStep

---

## 14. Checklist de Verificação Visual

1. [ ] `cd apps/frontend && npx tsc --noEmit` → 65 erros pré-existentes, zero novos
2. [ ] StatusDonut: 3 cores distintas ao carregar (azul/verde/cinza)
3. [ ] KpiStrip: hover em cada célula mostra linha bottom orange
4. [ ] TrendChart: 3 pills (Dia/Intervalo/Mês), default em Mês
5. [ ] Modo Dia: 14 pontos no eixo X (07h-20h)
6. [ ] Calendário: data passada → sem CTA; hoje/futuro → CTA agendar
7. [ ] ScheduleModal abre com data pré-preenchida
8. [ ] ScheduleModal hoje: bloqueia horários passados
9. [ ] GreetingBar: sem duplo prefixo Dr
10. [ ] Responsive 768px: single column, nada cortado

---

## 20. Configurações 2.0 (`/configuracoes-2/[section]`)

### Escopo
Substitui o monolito `/configuracoes/page.tsx` (820 linhas, CSS hardcoded `#1B4266`, sem motion system) por um hub centralizado com 7 categorias navegadas via sidebar esquerda (estilo GitHub/Linear settings) + motion-pill vertical. V1 em `/configuracoes` permanece intacta. Consolida funções que viviam dispersas (tema no UserMenu, senha em `/auth/update-password`, WhatsApp em `/conexao`, OAuth Google sem UI).

### Arquivos criados (~22 arquivos)

```
app/(dashboard)/configuracoes-2/
  layout.tsx                                 ← import cad2.css + cfg2.css
  page.tsx                                   ← server redirect → /conta
  configuracoes2.css                         ← ~900 linhas .cfg2-*
  [section]/page.tsx                         ← dynamic: valida section + renderiza Shell

components/configuracoes2/
  ConfiguracoesShell.tsx                     ← PageHeader + Sidebar + SectionRouter
  ConfiguracoesSidebar.tsx                   ← nav vertical com LayoutGroup + layoutId
  PageHeader.tsx                             ← avatar 72px + título + botão logout
  ui/
    Toggle.tsx                               ← Apple-switch Framer spring
    RadioCard.tsx                            ← card seleção (tema) com anel animado
    StatusBadge.tsx                          ← chip connected/disconnected/pending/soon
    SettingCard.tsx                          ← wrapper genérico (icon chip + title + body + foot)
    SettingRow.tsx                           ← linha label/hint/control
    Toast.tsx                                ← portal + AnimatePresence, 3 variantes
    InfoCallout.tsx                          ← banner azul (info) ou laranja (warning)
  cards/
    AvatarUploadCard.tsx                     ← 128×128 circle + hover overlay camera
    LogoUploadCard.tsx                       ← 160×96 dropzone (JPG/PNG max 500KB)
    IntegrationCard.tsx                      ← chip marca + status + CTA (whatsapp/gcal/community)
    PlanCard.tsx                             ← hero gradient navy→blue + chip PRO + features
  sections/
    ContaSection.tsx                         ← form (nome, email, phone, cpf, birth, spec, crm)
    NotificacoesSection.tsx                  ← toggles optimistic subheaders Consultas/Pacientes/Sistema
    IntegracoesSection.tsx                   ← 3 IntegrationCards + InfoCallout
    SegurancaSection.tsx                     ← ChangePasswordModal + slots 2FA/sessões
    AparenciaSection.tsx                     ← 3 RadioCards tema + idioma select + densidade + reduced motion
    AssinaturaSection.tsx                    ← PlanCard + método pagamento + histórico colapsado
    PrivacidadeSection.tsx                   ← export LGPD + links + DangerZone
  modals/
    ChangePasswordModal.tsx                  ← portal + heroScaleIn + strength meter
    DeleteAccountModal.tsx                   ← portal + 2-step (typed "EXCLUIR" + re-auth)
    DisconnectIntegrationModal.tsx           ← portal, reutilizado para logout-all também

hooks/
  useMedicoProfile.ts                        ← load/save Supabase medicos (mock fallback)
  useUnsavedChangesGuard.ts                  ← beforeunload em estado dirty
  useNotificationPreferences.ts              ← localStorage + optimistic + debounce 300ms
  useIntegrationStatus.ts                    ← agrega whatsapp/gcal/community
  useAccountDeletion.ts                      ← state machine 3 passos (typed/reauth/confirmed)
```

### Decisão UX — Sidebar esquerda (NÃO abas horizontais)

7 categorias + labels PT longos quebrariam motion-pill horizontal. Sidebar vertical:
- Permite sacádio único (Hick's law otimizado para recall)
- Disclosure progressivo estrutural (cada categoria é uma URL deep-linkable)
- `LayoutGroup id="cfg2-nav-pill"` + `motion.span layoutId="cfg2-nav-pill"` com barra 3px esquerda anima entre itens
- Responsive: 1024px → 72px só-ícones com tooltips; <768px → pill horizontal sticky no topo

### Taxonomia (7 categorias, 3 clusters visuais)

| # | URL | Label | Accent | Conteúdo |
|---|---|---|---|---|
| 1 | `/conta` | Conta | navy `#1e3a5f` | dados pessoais + avatar + logo |
| 2 | `/notificacoes` | Notificações | teal `#06b6d4` | 6 toggles optimistic |
| 3 | `/integracoes` | Integrações | verde `#10b981` | WhatsApp + GCal + Comunidade |
| 4 | `/seguranca` | Segurança | laranja `#ff6418` | senha + slots 2FA/sessões |
| 5 | `/aparencia` | Aparência | violeta `#8b5cf6` | tema + idioma + densidade |
| 6 | `/assinatura` | Assinatura | navy→blue gradient | plano + pagamento + histórico |
| 7 | `/privacidade` | Privacidade e dados | vermelho `#ef4444` | export LGPD + danger zone |

Dividers separam cluster "Eu" (1) · "Preferências" (2,3,5) · "Conta & Sistema" (4,6,7).

### Feedback model (misto por tipo)

- **Notificações + Aparência:** optimistic inline, sem botão salvar — toggle é o controle
- **Conta + Segurança:** explicit per-card save + unsaved-changes guard (`beforeunload`)
- **Integrações:** action direta (connect/disconnect)
- **Assinatura:** read-only + CTA de upgrade
- **Privacidade:** destrutivos sempre via modal 2-step com typed "EXCLUIR"

**Banido:** botão salvar page-level (falha core da v1 — usuário temia perder edições de outras seções).

### Paridade 1:1 com v1 (zero features removidas)

- ✅ Nome, Email (read-only), Telefone, CPF (validação real-time via `validateCPF`), Data nasc, Especialidade, CRM
- ✅ Avatar upload JPG/PNG/WEBP max 5MB (reusa `AvatarUpload.tsx` v1)
- ✅ Logo para prescrições JPG/PNG max 500KB (160×96 dropzone)
- ✅ Subscription type read-only com features list
- ✅ Comunidade AUTON connect/disconnect
- ✅ WhatsApp status sincronizado via `useIntegrationStatus` (link "Gerenciar" leva a `/conexao`)
- ✅ Dark mode auto via tokens `--h2-*`

**Features novas:** Notificações preferences (localStorage mock), trocar senha inline (modal), tema via RadioCards, Google Calendar slot, LGPD export slot, Excluir conta 2-step, 2FA/sessões slots "Em breve".

### Visual & Motion

- **Namespace:** `.cfg2-*` (930 linhas CSS)
- **Reuso:** `.cad2-field`, `.cad2-input`, `.cad2-field__row` importados via layout — **não duplica** primitives de formulário
- **Hero Plan Card:** gradient `#1e3a5f → #4765eb` com radial glow + chip "PRO" + features + CTA
- **Motion aplicado:**
  - `staggerContainer` + `fadeUp` por seção
  - `heroScaleIn` no PageHeader e PlanCard
  - `LayoutGroup + layoutId="cfg2-nav-pill"` barra vertical esquerda spring 500/36
  - Toggle: Framer spring `{ stiffness: 500, damping: 30 }` no thumb
  - RadioCard selection: anel anima via `layoutId="cfg2-theme-ring"`
  - Integration cards: `whileHover={{ y: -4 }}` + shadow colorido por marca (WhatsApp green, GCal blue, Comunidade orange)
  - Modais: `createPortal` + `backdrop-filter: blur(6px)` + `heroScaleIn`
  - Toast: fixed bottom-right, spring entry, auto-dismiss 3.8s
  - Reduced motion: transitions 0.01s

### Role gating

- Assinatura oculta para médicos não-admin de clínica (via `useRolePermissions().isClinicAdmin`)
- Link "Administração" no rodapé da sidebar aparece só para `admin` global (não é categoria)

### Acessibilidade

- `<nav aria-label="Configurações">` + `role="list"`
- `aria-current="page"` no item ativo
- Toggles `role="switch"` com `aria-checked`
- Modais: focus trap + `role="dialog"` + `aria-modal="true"` + `aria-labelledby` + Esc + scroll lock
- Toast: `role="status" aria-live="polite"` (ou "assertive" em erro)
- DeleteAccount exige typed "EXCLUIR" + re-auth senha (dois gates)
- Danger zone: ícone `ShieldAlert` + texto "Irreversível" (cor nunca único indicador)

### Rota registrada
```ts
// lib/nav/routes.ts — primaryV2
{
  id: 'configuracoes-2', label: 'Configurações 2.0',
  href: '/configuracoes-2/conta', icon: Settings,
  section: 'primary', generation: 'v2',
  shortcut: 'g c', shortcutLabel: 'G C',
  keywords: [...], helpVideoId: 'configuracoes',
}

// ROUTE_TITLES
'/configuracoes-2': 'Configurações',
'/configuracoes-2/conta': 'Conta', (+ 6 outras seções)
```

Link do `UserMenu.tsx` migrado de `/configuracoes` → `/configuracoes-2/conta`.

### Não tocar (v1 permanece)
- `/configuracoes/*` (page + css + layout) — intacto
- `/conexao/*` — intacto (cfg2 apenas consome status)
- `components/shared/AvatarUpload.tsx` — reutilizado
- `/auth/update-password` — continua para primeiro acesso
