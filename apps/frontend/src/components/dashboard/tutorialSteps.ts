export interface TutorialStep {
  selector: string;
  title: string;
  description: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  expandSidebar?: boolean;
}

// ── Dashboard: nav items + dashboard elements ──
export const DASHBOARD_STEPS: TutorialStep[] = [
  {
    selector: '[data-tutorial-nav="home"]',
    title: 'Home',
    description: 'Sua tela principal. Aqui voce tem uma visao geral com KPIs, graficos e as ultimas consultas realizadas.',
    position: 'right',
    expandSidebar: true,
  },
  {
    selector: '[data-tutorial-nav="nova-consulta"]',
    title: 'Nova Consulta',
    description: 'Inicie uma nova consulta presencial ou por telemedicina. A IA transcreve e analisa em tempo real.',
    position: 'right',
    expandSidebar: true,
  },
  {
    selector: '[data-tutorial-nav="consultas"]',
    title: 'Consultas',
    description: 'Historico completo das suas consultas. Filtre por data, paciente, tipo e status.',
    position: 'right',
    expandSidebar: true,
  },
  {
    selector: '[data-tutorial-nav="agenda"]',
    title: 'Agenda',
    description: 'Gerencie seus horarios e agendamentos. Visualize por dia, semana ou mes.',
    position: 'right',
    expandSidebar: true,
  },
  {
    selector: '[data-tutorial-nav="pacientes"]',
    title: 'Pacientes',
    description: 'Cadastre e gerencie seus pacientes. Acesse prontuarios, historico e informacoes de contato.',
    position: 'right',
    expandSidebar: true,
  },
  {
    selector: '[data-tutorial-nav="configuracoes"]',
    title: 'Configuracoes',
    description: 'Personalize sua conta, altere dados pessoais, preferencias de notificacao e integracoes.',
    position: 'right',
    expandSidebar: true,
  },
  {
    selector: '.tutorial-restart-btn',
    title: 'Reiniciar Tutorial',
    description: 'Clique aqui a qualquer momento para rever o tutorial da pagina atual.',
    position: 'bottom',
  },
  {
    selector: '.dark-mode-toggle-btn',
    title: 'Modo Escuro / Claro',
    description: 'Alterne entre o tema claro e escuro da plataforma conforme sua preferencia.',
    position: 'bottom',
  },
  {
    selector: '.user-menu',
    title: 'Seu Perfil',
    description: 'Veja seu nome e email. Clique para acessar as configuracoes da conta ou sair da plataforma.',
    position: 'bottom',
  },
  {
    selector: '.kpi.kpi--cyan',
    title: 'Consultas no Dia',
    description: 'Aqui voce ve quantas consultas estao agendadas para hoje.',
    position: 'bottom',
  },
  {
    selector: '.kpi.kpi--amber',
    title: 'Pacientes Cadastrados',
    description: 'Total de pacientes cadastrados na sua base.',
    position: 'bottom',
  },
  {
    selector: '.kpi.kpi--lilac',
    title: 'Tempo Medio de Consulta',
    description: 'A duracao media das suas consultas, separada por telemedicina e presencial.',
    position: 'bottom',
  },
  {
    selector: '.status-card',
    title: 'Status de Consultas',
    description: 'Acompanhe o status das consultas: novas, retornos, canceladas e concluidas, com filtros por periodo.',
    position: 'left',
  },
  {
    selector: '.chart-card',
    title: 'Presencial vs Telemedicina',
    description: 'Grafico comparativo entre consultas presenciais e por telemedicina. Use os filtros para ver por dia, semana, mes ou ano.',
    position: 'right',
  },
  {
    selector: '.calendar-card',
    title: 'Calendario',
    description: 'Visualize seus dias com consultas marcadas e acesse a agenda completa.',
    position: 'left',
  },
  {
    selector: '.weekly-chart',
    title: 'Atendimentos na Semana',
    description: 'Resumo visual dos atendimentos realizados em cada dia da semana.',
    position: 'right',
  },
  {
    selector: '.consultations-table',
    title: 'Ultimas Consultas',
    description: 'Lista das consultas mais recentes com paciente, horario, duracao e tipo de sala. Clique para ver detalhes.',
    position: 'top',
  },
];

// ── Consultas page ──
export const CONSULTAS_STEPS: TutorialStep[] = [
  {
    selector: '.consultas-stats-badge',
    title: 'Total de Consultas',
    description: 'Aqui voce ve o total de consultas encontradas com os filtros atuais.',
    position: 'bottom',
  },
  {
    selector: '.btn-new-consultation',
    title: 'Nova Consulta',
    description: 'Clique aqui para iniciar uma nova consulta presencial ou por telemedicina com transcricao por IA.',
    position: 'bottom',
  },
  {
    selector: '.search-input',
    title: 'Buscar Consultas',
    description: 'Pesquise consultas pelo nome do paciente.',
    position: 'bottom',
  },
  {
    selector: '.filters-section',
    title: 'Filtros',
    description: 'Filtre por status (criada, gravando, concluida, etc.) e por periodo (dia, semana, mes).',
    position: 'bottom',
  },
  {
    selector: '.consultas-table',
    title: 'Lista de Consultas',
    description: 'Todas as suas consultas com paciente, data, tipo, status e origem. Clique em uma para ver transcricao, diagnostico e solucoes da IA.',
    position: 'top',
  },
];

// ── Agenda page ──
export const AGENDA_STEPS: TutorialStep[] = [
  {
    selector: '.agenda-title-section',
    title: 'Agenda',
    description: 'Gerencie todas as suas consultas e compromissos em um so lugar.',
    position: 'bottom',
  },
  {
    selector: '.google-calendar-wrapper',
    title: 'Google Calendar',
    description: 'Conecte seu Google Calendar para sincronizar seus agendamentos automaticamente com sua agenda pessoal.',
    position: 'bottom',
  },
  {
    selector: '.agenda-actions .btn-primary',
    title: 'Nova Consulta',
    description: 'Clique aqui para agendar uma nova consulta presencial ou por telemedicina.',
    position: 'bottom',
  },
  {
    selector: '.calendar-section',
    title: 'Calendario',
    description: 'Visualize todos os seus agendamentos por mes, semana ou dia. Clique em uma data para ver os detalhes.',
    position: 'right',
  },
  {
    selector: '[data-tutorial="selecione-data"]',
    title: 'Selecione uma Data',
    description: 'Escolha uma data no calendario ou defina um intervalo com data de inicio e fim para filtrar consultas.',
    position: 'left',
  },
  {
    selector: '[data-tutorial="resumo-mes"]',
    title: 'Resumo do Mes',
    description: 'Veja um resumo rapido do mes: total de consultas, concluidas, agendadas, telemedicina e presencial.',
    position: 'left',
  },
];

// ── Pacientes page ──
export const PACIENTES_STEPS: TutorialStep[] = [
  {
    selector: '.patients-count-badge',
    title: 'Total de Pacientes',
    description: 'Veja quantos pacientes estao cadastrados na sua base.',
    position: 'bottom',
  },
  {
    selector: '.btn-novo-paciente',
    title: 'Novo Paciente',
    description: 'Clique para cadastrar um novo paciente com dados pessoais, contato e historico medico.',
    position: 'bottom',
  },
  {
    selector: '.search-container-inline',
    title: 'Buscar Paciente',
    description: 'Pesquise pacientes pelo nome para encontrar rapidamente quem voce procura.',
    position: 'bottom',
  },
  {
    selector: '.patients-table-body',
    title: 'Lista de Pacientes',
    description: 'Veja todos os seus pacientes com nome, status, dados de contato e acoes disponiveis.',
    position: 'top',
  },
  {
    selector: '.action-btn-table.email',
    title: 'Enviar Email e WhatsApp',
    description: 'Envia o formulario de anamnese inicial para o paciente por email e WhatsApp simultaneamente.',
    position: 'left',
  },
  {
    selector: '.action-btn-table.copy',
    title: 'Copiar Link',
    description: 'Copia o link da anamnese inicial do paciente para compartilhar manualmente.',
    position: 'left',
  },
  {
    selector: '.action-btn-table.details',
    title: 'Ver Detalhes',
    description: 'Acesse o prontuario completo do paciente com historico de consultas, metricas e evolucao.',
    position: 'left',
  },
  {
    selector: '.action-btn-table.user-manage',
    title: 'Gerenciar Acesso',
    description: 'Crie ou gerencie o acesso do paciente ao sistema, permitindo que ele preencha anamneses e acompanhe consultas.',
    position: 'left',
  },
  {
    selector: '.action-btn-table.edit',
    title: 'Editar Paciente',
    description: 'Altere os dados cadastrais do paciente: nome, email, telefone, historico medico e alergias.',
    position: 'left',
  },
  {
    selector: '.action-btn-table.delete',
    title: 'Excluir Paciente',
    description: 'Remove o paciente da sua base. Esta acao e irreversivel.',
    position: 'left',
  },
];

// ── Nova Consulta page ──
export const NOVA_CONSULTA_STEPS: TutorialStep[] = [
  {
    selector: '.consultation-cards-container .consultation-card:nth-child(1)',
    title: 'Selecionar Paciente',
    description: 'Escolha o paciente que sera atendido e indique se e uma consulta nova ou retorno.',
    position: 'bottom',
  },
  {
    selector: '.consultation-cards-container .consultation-card:nth-child(2)',
    title: 'Tipo de Atendimento',
    description: 'Escolha entre consulta Online (telemedicina) ou Presencial. Confirme o consentimento de gravacao e transcricao.',
    position: 'bottom',
  },
  {
    selector: '.consultation-cards-container .consultation-card:nth-child(3)',
    title: 'Microfone / Agendamento',
    description: 'Para consultas imediatas, selecione o microfone. Para agendamentos, defina data e horario.',
    position: 'bottom',
  },
  {
    selector: '.consultation-type-btn:first-child',
    title: 'Consulta Imediata',
    description: 'Inicia a consulta agora mesmo. O microfone sera ativado e a IA comecara a transcrever em tempo real.',
    position: 'top',
  },
  {
    selector: '.consultation-type-btn:last-child',
    title: 'Agendar Consulta',
    description: 'Agende a consulta para uma data e horario futuros. O paciente sera notificado sobre o agendamento.',
    position: 'top',
  },
  {
    selector: '.btn-criar',
    title: 'Criar Consulta',
    description: 'Apos preencher todos os campos, clique aqui para confirmar e criar a consulta.',
    position: 'top',
  },
];

// ── Configuracoes page ──
export const CONFIGURACOES_STEPS: TutorialStep[] = [
  {
    selector: '.configuracoes-header',
    title: 'Configuracoes',
    description: 'Gerencie suas informacoes pessoais e preferencias da conta.',
    position: 'bottom',
  },
  {
    selector: '.form-card',
    title: 'Dados do Perfil',
    description: 'Atualize seu nome, email, telefone, CRM, especialidade e foto de perfil. Clique em "Salvar" para confirmar as alteracoes.',
    position: 'top',
  },
];
