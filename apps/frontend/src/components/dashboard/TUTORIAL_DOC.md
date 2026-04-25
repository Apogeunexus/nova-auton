# Sistema de Tutorial Guiado - Documentacao de Desenvolvimento

## Visao Geral

Sistema de onboarding interativo com spotlight overlay que guia o usuario pelas funcionalidades de cada tela da plataforma Auton Health. Inclui popup de boas-vindas no primeiro acesso, tour passo a passo com destaque nos elementos, e botao de capelo no header para reiniciar o tutorial a qualquer momento.

---

## Arquivos do Sistema

| Arquivo | Caminho | Descricao |
|---------|---------|-----------|
| **TutorialPopup.tsx** | `src/components/dashboard/TutorialPopup.tsx` | Componente principal do tutorial (overlay, spotlight, tooltip, welcome) |
| **tutorialSteps.ts** | `src/components/dashboard/tutorialSteps.ts` | Definicao de todos os passos por pagina |
| **Header.tsx** | `src/components/shared/Header.tsx` | Botao capelo + dropdown "Central de Ajuda" + modal de video |
| **Sidebar.tsx** | `src/components/shared/Sidebar.tsx` | `data-tutorial-nav` nos itens de menu para o spotlight |
| **globals.css** | `src/app/globals.css` | Classes `.tutorial-active` para bloquear sidebar e scroll |

### Paginas que utilizam o tutorial

| Pagina | Arquivo | pageKey | showWelcome | Total de Steps |
|--------|---------|---------|-------------|----------------|
| Dashboard | `src/app/(dashboard)/dashboard/page.tsx` | `dashboard` | `true` | 17 |
| Consultas | `src/app/consultas/page.tsx` | `consultas` | `false` | 5 |
| Agenda | `src/app/agenda/page.tsx` | `agenda` | `false` | 6 |
| Pacientes | `src/app/pacientes/page.tsx` | `pacientes` | `false` | 10 |
| Nova Consulta | `src/app/(consulta)/consulta/nova/page.tsx` | `nova-consulta` | `false` | 6 |
| Configuracoes | `src/app/configuracoes/page.tsx` | `configuracoes` | `false` | 2 |

---

## Componente TutorialPopup

### Props

```typescript
interface TutorialPopupProps {
  steps: TutorialStep[];     // Array de passos do tutorial
  pageKey: string;            // Identificador unico da pagina (ex: 'dashboard')
  showWelcome?: boolean;      // Se true, mostra popup de boas-vindas antes do tour
}
```

### Fases do Tutorial

| Fase | Descricao |
|------|-----------|
| `welcome` | Popup central de boas-vindas com botoes "Iniciar Tutorial" e "Pular Tutorial" |
| `tour` | Tour guiado com spotlight overlay + tooltip posicionado |
| `hidden` | Tutorial nao visivel |

### Fluxo Completo

1. Usuario faz login e acessa `/dashboard`
2. Popup de boas-vindas aparece no centro da tela (fase `welcome`)
3. Se clicar **"Iniciar Tutorial"**: localStorage recebe `auton_tutorial_active = true`, fase muda para `tour`
4. Se clicar **"Pular Tutorial"**: confirmacao aparece ("Tem certeza?")
   - "Voltar": retorna ao popup de boas-vindas
   - "Sim, Pular": remove flag, marca pagina como concluida, fecha tutorial
5. Durante o tour: cada step destaca um elemento com spotlight e mostra tooltip
6. Ao concluir todos os steps: marca `auton_tutorial_done_{pageKey} = true`
7. Ao navegar para outra pagina: se `auton_tutorial_active = true` e pagina nao concluida, tour inicia automaticamente (sem welcome)

---

## Interface TutorialStep

```typescript
interface TutorialStep {
  selector: string;                           // CSS selector do elemento a destacar
  title: string;                              // Titulo do tooltip
  description: string;                        // Descricao do tooltip
  position: 'top' | 'bottom' | 'left' | 'right';  // Posicao preferida do tooltip
  expandSidebar?: boolean;                    // Se true, expande o sidebar antes de destacar
}
```

### Como o selector funciona

- Elementos no sidebar usam `data-tutorial-nav`: `[data-tutorial-nav="home"]`
- Elementos no conteudo usam classes CSS: `.kpi.kpi--cyan`, `.chart-card`, etc.
- Elementos especificos usam `data-tutorial`: `[data-tutorial="resumo-mes"]`
- Se o elemento nao for encontrado, o step e pulado automaticamente

---

## Chaves do localStorage

| Chave | Valor | Descricao |
|-------|-------|-----------|
| `auton_tutorial_active` | `'true'` | Tutorial globalmente ativo (usuario clicou "Iniciar") |
| `auton_tutorial_done_dashboard` | `'true'` | Tour da pagina dashboard concluido |
| `auton_tutorial_done_consultas` | `'true'` | Tour da pagina consultas concluido |
| `auton_tutorial_done_agenda` | `'true'` | Tour da pagina agenda concluido |
| `auton_tutorial_done_pacientes` | `'true'` | Tour da pagina pacientes concluido |
| `auton_tutorial_done_nova-consulta` | `'true'` | Tour da pagina nova consulta concluido |
| `auton_tutorial_done_configuracoes` | `'true'` | Tour da pagina configuracoes concluido |

---

## Comportamentos Implementados

### Bloqueio de Interacao
- Overlay SVG com mask impede cliques fora do tooltip
- Scroll bloqueado via `wheel`, `touchmove` e `keydown` (ArrowUp, ArrowDown, PageUp, PageDown, Home, End, Space)
- Sidebar recebe `pointer-events: none` durante o tutorial
- Classe `.tutorial-active` adicionada ao `body` e `html`

### Scroll Automatico
- `scrollIntoView({ behavior: 'smooth', block: 'center' })` e chamado antes de posicionar o spotlight
- Flag `allowProgrammaticScroll` permite scroll programatico mas bloqueia manual
- Delay de 350ms apos scroll para recalcular posicao do elemento

### Expansao do Sidebar
- Steps com `expandSidebar: true` forcam a classe `.expanded` no sidebar
- Delay de 400ms para aguardar a animacao de expansao antes de posicionar o spotlight

### Posicionamento do Tooltip
- Tenta a posicao preferida (`position` do step)
- Fallback automatico: bottom > right > left > top
- Clamping ao viewport com margem de 10px
- Largura fixa de 340px com `!important` para evitar heranca de CSS pai
- Recalcula posicao no `resize` da janela

### Spotlight Overlay
- SVG com `<mask>` cria o efeito de "buraco" iluminado
- Padding de 8px ao redor do elemento destacado
- Border radius de 12px no spotlight
- Borda branca semi-transparente (stroke) no spotlight
- Fundo escuro com 65% opacidade

---

## Todos os Steps por Pagina

### Dashboard (17 steps)

| # | Selector | Titulo | Posicao | expandSidebar |
|---|----------|--------|---------|---------------|
| 1 | `[data-tutorial-nav="home"]` | Home | right | true |
| 2 | `[data-tutorial-nav="nova-consulta"]` | Nova Consulta | right | true |
| 3 | `[data-tutorial-nav="consultas"]` | Consultas | right | true |
| 4 | `[data-tutorial-nav="agenda"]` | Agenda | right | true |
| 5 | `[data-tutorial-nav="pacientes"]` | Pacientes | right | true |
| 6 | `[data-tutorial-nav="configuracoes"]` | Configuracoes | right | true |
| 7 | `.tutorial-restart-btn` | Reiniciar Tutorial | bottom | - |
| 8 | `.dark-mode-toggle-btn` | Modo Escuro / Claro | bottom | - |
| 9 | `.user-menu` | Seu Perfil | bottom | - |
| 10 | `.kpi.kpi--cyan` | Consultas no Dia | bottom | - |
| 11 | `.kpi.kpi--amber` | Pacientes Cadastrados | bottom | - |
| 12 | `.kpi.kpi--lilac` | Tempo Medio de Consulta | bottom | - |
| 13 | `.status-card` | Status de Consultas | left | - |
| 14 | `.chart-card` | Presencial vs Telemedicina | right | - |
| 15 | `.calendar-card` | Calendario | left | - |
| 16 | `.weekly-chart` | Atendimentos na Semana | right | - |
| 17 | `.consultations-table` | Ultimas Consultas | top | - |

### Consultas (5 steps)

| # | Selector | Titulo | Posicao |
|---|----------|--------|---------|
| 1 | `.consultas-stats-badge` | Total de Consultas | bottom |
| 2 | `.btn-new-consultation` | Nova Consulta | bottom |
| 3 | `.search-input` | Buscar Consultas | bottom |
| 4 | `.filters-section` | Filtros | bottom |
| 5 | `.consultas-table` | Lista de Consultas | top |

### Agenda (6 steps)

| # | Selector | Titulo | Posicao |
|---|----------|--------|---------|
| 1 | `.agenda-title-section` | Agenda | bottom |
| 2 | `.google-calendar-wrapper` | Google Calendar | bottom |
| 3 | `.agenda-actions .btn-primary` | Nova Consulta | bottom |
| 4 | `.calendar-section` | Calendario | right |
| 5 | `[data-tutorial="selecione-data"]` | Selecione uma Data | left |
| 6 | `[data-tutorial="resumo-mes"]` | Resumo do Mes | left |

### Pacientes (10 steps)

| # | Selector | Titulo | Posicao |
|---|----------|--------|---------|
| 1 | `.patients-count-badge` | Total de Pacientes | bottom |
| 2 | `.btn-novo-paciente` | Novo Paciente | bottom |
| 3 | `.search-container-inline` | Buscar Paciente | bottom |
| 4 | `.patients-table-body` | Lista de Pacientes | top |
| 5 | `.action-btn-table.email` | Enviar Email e WhatsApp | left |
| 6 | `.action-btn-table.copy` | Copiar Link | left |
| 7 | `.action-btn-table.details` | Ver Detalhes | left |
| 8 | `.action-btn-table.user-manage` | Gerenciar Acesso | left |
| 9 | `.action-btn-table.edit` | Editar Paciente | left |
| 10 | `.action-btn-table.delete` | Excluir Paciente | left |

### Nova Consulta (6 steps)

| # | Selector | Titulo | Posicao |
|---|----------|--------|---------|
| 1 | `.consultation-cards-container .consultation-card:nth-child(1)` | Selecionar Paciente | bottom |
| 2 | `.consultation-cards-container .consultation-card:nth-child(2)` | Tipo de Atendimento | bottom |
| 3 | `.consultation-cards-container .consultation-card:nth-child(3)` | Microfone / Agendamento | bottom |
| 4 | `.consultation-type-btn:first-child` | Consulta Imediata | top |
| 5 | `.consultation-type-btn:last-child` | Agendar Consulta | top |
| 6 | `.btn-criar` | Criar Consulta | top |

### Configuracoes (2 steps)

| # | Selector | Titulo | Posicao |
|---|----------|--------|---------|
| 1 | `.configuracoes-header` | Configuracoes | bottom |
| 2 | `.form-card` | Dados do Perfil | top |

---

## Central de Ajuda (Header)

### Botao Capelo (GraduationCap)

- Classe: `.tutorial-restart-btn`
- Estilo: fundo azul `#1B4266`, border-radius `10px`, icone branco
- Posicao: header, antes do toggle de dark mode

### Dropdown

- Titulo: "CENTRAL DE AJUDA" (uppercase, 12px)
- Posicao: `position: fixed`, calculada a partir do `getBoundingClientRect()` do botao
- Fecha ao clicar fora (event listener `mousedown`)
- z-index: `9999`

### Opcoes do Dropdown

| Opcao | Icone | Acao |
|-------|-------|------|
| Reiniciar Tutorial | `RotateCcw` | Remove todas as chaves `auton_tutorial_done_*`, seta `auton_tutorial_active = true`, dispara evento `tutorial-restart` |
| Assistir Aula | `PlayCircle` | Abre modal de video com titulo dinamico baseado na rota atual |

### Modal de Video (Header)

- Tamanho: `90vw`, max-width `960px`, max-height `90vh`
- Header: icone azul + titulo da tela atual + subtitulo "Aprenda a utilizar esta tela"
- Video: placeholder "Video em breve" (pronto para `<iframe>` YouTube/Vimeo)
- Fecha ao clicar no X ou fora do modal
- z-index: `99999`

---

## CSS Global Necessario (globals.css)

```css
/* Bloqueia sidebar durante tutorial */
.tutorial-active .sidebar {
  z-index: 1 !important;
  pointer-events: none !important;
}

/* Bloqueia scroll do body */
.tutorial-active {
  overflow: hidden !important;
}

/* Bloqueia scroll em containers internos */
.tutorial-active .main-content,
.tutorial-active .dashboard-exact,
.tutorial-active .page-content {
  overflow: hidden !important;
}
```

---

## Como Adicionar Tutorial a uma Nova Pagina

### 1. Definir os steps em `tutorialSteps.ts`

```typescript
export const NOVA_PAGINA_STEPS: TutorialStep[] = [
  {
    selector: '.classe-do-elemento',
    title: 'Titulo do Step',
    description: 'Descricao do que o elemento faz.',
    position: 'bottom', // top | bottom | left | right
  },
  // ... mais steps
];
```

### 2. Importar e usar na pagina

```tsx
import { TutorialPopup } from '../../components/dashboard/TutorialPopup';
import { NOVA_PAGINA_STEPS } from '../../components/dashboard/tutorialSteps';

export default function NovaPagina() {
  return (
    <div>
      {/* conteudo da pagina */}
      <TutorialPopup
        steps={NOVA_PAGINA_STEPS}
        pageKey="nova-pagina"
        showWelcome={false}
      />
    </div>
  );
}
```

### 3. Adicionar `data-tutorial` nos elementos (se necessario)

Para elementos sem classe unica, use atributos `data-tutorial`:

```tsx
<div data-tutorial="meu-elemento">...</div>
```

E no step:

```typescript
{ selector: '[data-tutorial="meu-elemento"]', ... }
```

### 4. Para steps no sidebar

O Sidebar ja adiciona `data-tutorial-nav` automaticamente baseado no label do item:

```
"Home" → data-tutorial-nav="home"
"Nova Consulta" → data-tutorial-nav="nova-consulta"
"Configurações" → data-tutorial-nav="configuracoes"
```

Steps que usam sidebar devem ter `expandSidebar: true`.

---

## Design Tokens do Tutorial

| Token | Valor | Uso |
|-------|-------|-----|
| Cor primaria | `#1B4266` | Botoes, badge do step, dots ativos |
| Gradiente primario | `linear-gradient(135deg, #1B4266, #2a6a9e)` | Botao "Proximo", icone welcome |
| Overlay | `rgba(0, 0, 0, 0.65)` | Fundo escuro do spotlight |
| Spotlight border | `rgba(255, 255, 255, 0.4)` | Borda do spotlight |
| Tooltip width | `340px` | Largura fixa do tooltip |
| Tooltip border-radius | `14px` | Arredondamento do tooltip |
| Spotlight padding | `8px` | Espaco ao redor do elemento |
| Spotlight border-radius | `12px` | Arredondamento do spotlight |
| Badge step | `#EBF3F6` bg, `#1B4266` text | Indicador "1 / 17" |
| Dot ativo | `#1B4266`, `20px` width | Dot alargado do step atual |
| Dot concluido | `#93b5cf`, `8px` | Dots de steps anteriores |
| Dot pendente | `#ddd`, `8px` | Dots de steps futuros |
| Cor "Sim, Pular" | `#EF4444` | Botao de confirmacao de skip |
| Cor warning icon | `#D97706` sobre `#FEF3C7` | Icone do popup de confirmacao |

---

## Comportamento em Localhost vs Producao

| Cenario | Localhost | Producao |
|---------|-----------|----------|
| Primeiro acesso ao dashboard | Welcome popup aparece sempre | Welcome popup aparece se nao tem `tutorial_active` e pagina nao concluida |
| Reset de flags | `tutorial_done_{pageKey}` removido automaticamente | Persistido no localStorage |
| Auto-start em outras paginas | Inicia se pagina nao concluida | Inicia somente se `tutorial_active = true` |

Isso permite testar o tutorial repetidamente em desenvolvimento sem precisar limpar o localStorage manualmente.

---

## Evento Customizado

O header dispara um evento customizado para reiniciar o tutorial na pagina atual:

```typescript
// Disparar (Header.tsx)
window.dispatchEvent(new CustomEvent('tutorial-restart'));

// Escutar (TutorialPopup.tsx)
window.addEventListener('tutorial-restart', handleRestart);
```

Isso permite comunicacao entre o Header e o TutorialPopup sem prop drilling ou context.

---

## Dependencias

- `lucide-react` — GraduationCap, RotateCcw, PlayCircle, Sun, Moon, etc.
- `next/navigation` — `usePathname` para titulo dinamico no modal de video
- CSS variables globais — `--card-bg`, `--text-primary`, `--text-secondary`, `--border-color`, `--hover-bg`
- Nenhuma dependencia externa adicional (driver.js, intro.js, etc.) — implementacao 100% custom
