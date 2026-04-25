import {
  Home,
  CalendarDays,
  MessageCircle,
  Users,
  HeartHandshake,
  Sparkles,
  GraduationCap,
  Settings,
  ShieldCheck,
  Building2,
  LayoutDashboard,
  Plus,
  PlusCircle,
  FileText,
  type LucideIcon,
} from 'lucide-react';

export type NavSection = 'primary' | 'secondary' | 'admin';
export type NavGeneration = 'v1' | 'v2';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  section: NavSection;
  /** Only meaningful for section === 'primary'. Controls the split between "Normal" and "2.0" groups in the Rail. */
  generation?: NavGeneration;
  roles?: Array<'admin' | 'clinica_admin'>;
  shortcut?: string;
  shortcutLabel?: string;
  helpVideoId?: string;
  badge?: { label: string; untilISO?: string };
  keywords?: string[];
}

/**
 * Single source of truth for navigation.
 * Consumed by: Rail, CommandPalette, Breadcrumbs, HelpMenu, MobileBottomBar.
 *
 * Ordering in this list is the display order in the Rail.
 */
export const NAV_ITEMS: NavItem[] = [
  // ══════════════════════════════════════════════════════════════
  // PRIMARY · Telas "Normais" (v1 / atuais)
  // ══════════════════════════════════════════════════════════════
  {
    id: 'home',
    label: 'Home',
    href: '/dashboard',
    icon: Home,
    section: 'primary',
    generation: 'v1',
    shortcut: 'g h',
    shortcutLabel: 'G H',
    keywords: ['início', 'dashboard', 'resumo'],
    helpVideoId: 'dashboard',
  },
  {
    id: 'nova-consulta',
    label: 'Nova Consulta',
    href: '/consulta/nova',
    icon: Plus,
    section: 'primary',
    generation: 'v1',
    shortcut: 'n',
    shortcutLabel: 'N',
    keywords: ['nova consulta', 'iniciar consulta', 'atendimento'],
    helpVideoId: 'nova-consulta',
  },
  {
    id: 'agenda',
    label: 'Agenda',
    href: '/agenda',
    icon: CalendarDays,
    section: 'primary',
    generation: 'v1',
    shortcut: 'g a',
    shortcutLabel: 'G A',
    keywords: ['calendário', 'appointments'],
    helpVideoId: 'agenda',
  },
  {
    id: 'consultas',
    label: 'Consultas',
    href: '/consultas',
    icon: MessageCircle,
    section: 'primary',
    generation: 'v1',
    shortcut: 'g c',
    shortcutLabel: 'G C',
    keywords: ['prontuário', 'atendimentos'],
    helpVideoId: 'consultas',
  },
  {
    id: 'pacientes',
    label: 'Pacientes',
    href: '/pacientes',
    icon: Users,
    section: 'primary',
    generation: 'v1',
    shortcut: 'g p',
    shortcutLabel: 'G P',
    keywords: ['clientes', 'prontuário'],
    helpVideoId: 'pacientes',
  },
  {
    id: 'cadastro',
    label: 'Cadastro',
    href: '/cadastro',
    icon: FileText,
    section: 'primary',
    generation: 'v1',
    shortcut: 'g d',
    shortcutLabel: 'G D',
    keywords: ['cadastro', 'alimentos', 'refeições', 'treinos', 'prescrições'],
    helpVideoId: 'cadastro',
  },
  {
    id: 'treinamento',
    label: 'Treinamento',
    href: '/treinamento',
    icon: GraduationCap,
    section: 'primary',
    generation: 'v1',
    shortcut: 'g t',
    shortcutLabel: 'G T',
    keywords: ['curso', 'aulas'],
    helpVideoId: 'treinamento',
  },

  // ══════════════════════════════════════════════════════════════
  // PRIMARY · Telas 2.0
  // ══════════════════════════════════════════════════════════════
  {
    id: 'home-2',
    label: 'Home 2.0',
    href: '/dashboard-2',
    icon: Home,
    section: 'primary',
    generation: 'v2',
    keywords: ['início 2.0', 'dashboard 2.0', 'home 2.0'],
    helpVideoId: 'dashboard',
  },
  {
    id: 'agenda-2',
    label: 'Agenda 2.0',
    href: '/agenda-2',
    icon: CalendarDays,
    section: 'primary',
    generation: 'v2',
    keywords: ['agenda 2.0', 'calendário 2.0', 'agendamentos'],
    helpVideoId: 'agenda',
  },
  {
    id: 'nova-consulta-2',
    label: 'Nova Consulta 2.0',
    href: '/consulta-2/nova',
    icon: PlusCircle,
    section: 'primary',
    generation: 'v2',
    shortcut: 'N',
    shortcutLabel: 'N',
    keywords: ['nova consulta 2.0', 'iniciar consulta', 'agendar consulta', 'videochamada', 'presencial'],
    helpVideoId: 'nova-consulta',
  },
  {
    id: 'consultas-2',
    label: 'Consultas 2.0',
    href: '/consultas-2',
    icon: MessageCircle,
    section: 'primary',
    generation: 'v2',
    keywords: ['consultas 2.0', 'nova consulta'],
    helpVideoId: 'consultas',
  },
  {
    id: 'cadastro-2',
    label: 'Cadastro 2.0',
    href: '/cadastro-2',
    icon: FileText,
    section: 'primary',
    generation: 'v2',
    shortcut: 'g d',
    shortcutLabel: 'G D',
    keywords: ['cadastro 2.0', 'alimentos', 'refeições', 'treinos', 'prescrições', 'catálogo'],
    helpVideoId: 'cadastro',
  },
  {
    id: 'pacientes-2',
    label: 'Pacientes 2.0',
    href: '/pacientes-2',
    icon: Users,
    section: 'primary',
    generation: 'v2',
    keywords: ['pacientes 2.0', 'nova pacientes'],
    helpVideoId: 'pacientes',
  },
  {
    id: 'rede-apoio',
    label: 'Rede de Apoio 2.0',
    href: '/rede-apoio',
    icon: HeartHandshake,
    section: 'primary',
    generation: 'v2',
    shortcut: 'g r',
    shortcutLabel: 'G R',
    keywords: ['encaminhamentos', 'referência', 'rede apoio'],
  },
  {
    id: 'chat-ia',
    label: 'Chat IA 2.0',
    href: '/chat-ia',
    icon: Sparkles,
    section: 'primary',
    generation: 'v2',
    shortcut: 'g i',
    shortcutLabel: 'G I',
    keywords: ['assistente', 'ia', 'ai'],
  },
  {
    id: 'clinica-gestao-2',
    label: 'Gestão de Clínica 2.0',
    href: '/clinica-gestao-2',
    icon: LayoutDashboard,
    section: 'primary',
    generation: 'v2',
    roles: ['clinica_admin'],
    keywords: ['clínica 2.0', 'gestão 2.0', 'equipe médica'],
  },
  {
    id: 'treinamento-2',
    label: 'Treinamento 2.0',
    href: '/treinamento-2',
    icon: GraduationCap,
    section: 'primary',
    generation: 'v2',
    keywords: ['treinamento 2.0', 'aulas 2.0', 'cursos', 'videoaulas'],
    helpVideoId: 'treinamento',
  },
  {
    id: 'configuracoes-2',
    label: 'Configurações 2.0',
    href: '/configuracoes-2/conta',
    icon: Settings,
    section: 'primary',
    generation: 'v2',
    shortcut: 'g c',
    shortcutLabel: 'G C',
    keywords: [
      'configurações 2.0',
      'perfil',
      'preferências',
      'notificações',
      'segurança',
      'senha',
      'tema',
      'integrações',
      'privacidade',
      'plano',
      'assinatura',
    ],
    helpVideoId: 'configuracoes',
  },

  // Admin (conditional, appear only with proper roles) — agrupados junto
  // aos primary v1 no Rail, mas role-gated.
  {
    id: 'clinica-gestao',
    label: 'Gestão de Clínica',
    href: '/clinica/gestao',
    icon: LayoutDashboard,
    section: 'primary',
    generation: 'v1',
    roles: ['clinica_admin'],
    keywords: ['clínica', 'gestão'],
  },
  {
    id: 'administracao',
    label: 'Administração',
    href: '/administracao',
    icon: Building2,
    section: 'primary',
    generation: 'v1',
    roles: ['admin'],
    keywords: ['administração'],
  },
  {
    id: 'consultas-admin',
    label: 'Admin Sistema',
    href: '/consultas-admin',
    icon: ShieldCheck,
    section: 'primary',
    generation: 'v1',
    roles: ['admin'],
    keywords: ['sistema', 'admin'],
  },

  // Secondary / hidden from rail but searchable in palette
  {
    id: 'configuracoes',
    label: 'Configurações',
    href: '/configuracoes',
    icon: Settings,
    section: 'secondary',
    keywords: ['preferências', 'perfil', 'conta'],
    helpVideoId: 'configuracoes',
  },
  {
    id: 'dashboard-legado',
    label: 'Dashboard (legado)',
    href: '/dashboard',
    icon: Home,
    section: 'secondary',
    keywords: ['dashboard antigo', 'home 1.0'],
  },
];

/** Primary action surfaced prominently in the TopBar */
export const PRIMARY_ACTION = {
  id: 'nova-consulta',
  label: 'Nova consulta',
  href: '/consulta/nova',
  icon: Plus,
  shortcut: 'n',
  shortcutLabel: 'N',
  helpVideoId: 'nova-consulta',
};

/** Help videos from PAGE_VIDEO_MAP — lifted out of Header for reuse */
export const HELP_VIDEOS: Record<string, { title: string; url: string; videoId: string }> = {
  dashboard: {
    videoId: 'dashboard',
    title: 'Home',
    url: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=64ac31ae-3355-46fd-b793-f32e0f30bc38',
  },
  consultas: {
    videoId: 'consultas',
    title: 'Análise de Consultas',
    url: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=57f89471-a9e7-41b1-89a4-a256a4b14d19',
  },
  agenda: {
    videoId: 'agenda',
    title: 'Agenda',
    url: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=64ac31ae-3355-46fd-b793-f32e0f30bc38',
  },
  pacientes: {
    videoId: 'pacientes',
    title: 'Como cadastrar e gerenciar seus pacientes',
    url: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=373a51cc-5775-4b5d-ac8b-66229822a978',
  },
  'nova-consulta': {
    videoId: 'nova-consulta',
    title: 'Como criar uma consulta online',
    url: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=904afd55-a7ec-4d45-bd99-dd5a3a0941e8',
  },
  configuracoes: {
    videoId: 'configuracoes',
    title: 'Configurações',
    url: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=768c5ec4-96d0-416d-9ddd-9f1c20936056',
  },
  cadastro: {
    videoId: 'cadastro',
    title: 'Cadastro',
    url: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=4989a010-2833-43ea-96ec-4f03c8dadae6',
  },
  treinamento: {
    videoId: 'treinamento',
    title: 'Boas vindas à plataforma',
    url: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=a383051d-1155-49bd-81d0-66d560ee5a1e',
  },
  welcome: {
    videoId: 'welcome',
    title: 'Boas vindas à plataforma',
    url: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=a383051d-1155-49bd-81d0-66d560ee5a1e',
  },
};

/** Route→breadcrumbs/title mapping. Fallback to matching NAV_ITEMS. */
export const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Home (legado)',
  '/dashboard-2': 'Home',
  '/agenda': 'Agenda',
  '/agenda-2': 'Agenda',
  '/consultas': 'Consultas',
  '/consultas-2': 'Consultas',
  '/consulta/nova': 'Nova consulta',
  '/consulta/online': 'Consulta online',
  '/consulta/presencial': 'Consulta presencial',
  '/pacientes': 'Pacientes',
  '/pacientes-2': 'Pacientes',
  '/pacientes/cadastro': 'Cadastrar paciente',
  '/pacientes-2/cadastro': 'Cadastrar paciente',
  '/cadastro': 'Cadastro',
  '/cadastro/pacientes': 'Cadastro',
  '/cadastro/alimentos': 'Cadastro',
  '/cadastro/refeicoes': 'Cadastro',
  '/cadastro/treinos': 'Cadastro',
  '/cadastro/prescricoes': 'Cadastro',
  '/cadastro/clinica': 'Cadastro',
  '/rede-apoio': 'Rede de Apoio',
  '/rede-apoio/encaminhamentos': 'Encaminhamentos',
  '/chat-ia': 'Chat IA',
  '/treinamento': 'Treinamento',
  '/treinamento-2': 'Treinamento',
  '/configuracoes': 'Configurações',
  '/configuracoes-2': 'Configurações',
  '/configuracoes-2/conta': 'Conta',
  '/configuracoes-2/notificacoes': 'Notificações',
  '/configuracoes-2/integracoes': 'Integrações',
  '/configuracoes-2/seguranca': 'Segurança',
  '/configuracoes-2/aparencia': 'Aparência',
  '/configuracoes-2/assinatura': 'Assinatura',
  '/configuracoes-2/privacidade': 'Privacidade e dados',
  '/clinica/gestao': 'Gestão de Clínica',
  '/clinica-gestao-2': 'Gestão de Clínica',
  '/cadastro-2': 'Cadastro',
  '/cadastro-2/pacientes': 'Pacientes',
  '/cadastro-2/alimentos': 'Alimentos',
  '/cadastro-2/refeicoes': 'Refeições',
  '/cadastro-2/treinos': 'Treinos',
  '/cadastro-2/prescricoes': 'Prescrições',
  '/cadastro-2/clinica': 'Equipe',
  '/consulta-2': 'Nova Consulta',
  '/consulta-2/nova': 'Nova Consulta',
  '/consulta-2/online': 'Consulta Online',
  '/consulta-2/presencial': 'Consulta Presencial',
  '/administracao': 'Administração',
  '/consultas-admin': 'Admin Sistema',
};
