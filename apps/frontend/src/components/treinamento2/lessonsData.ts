// ─── Treinamento 2.0 — Catálogo de aulas ─────────────────────────────────────

export type TrainingCategory = 'primeiros-passos' | 'consultas' | 'analise' | 'gestao';

export interface Lesson {
  id: string;
  title: string;
  description: string;
  duration: string;        // ex: "5:30" ou "" quando desconhecido
  category: TrainingCategory;
  videoUrl: string;
  thumbnail: string;       // "/UX/CAPA AULA X.png"
}

export type CategoryKey = TrainingCategory | 'todos';

export interface CategoryMeta {
  key: CategoryKey;
  label: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'primeiros-passos', label: 'Primeiros Passos' },
  { key: 'consultas', label: 'Consultas' },
  { key: 'analise', label: 'Análise e Diagnóstico' },
  { key: 'gestao', label: 'Gestão' },
];

export const LESSONS: Lesson[] = [
  {
    id: 'boas-vindas',
    thumbnail: '/UX/CAPA AULA 1.png',
    title: 'Boas vindas à plataforma',
    description: 'Conheça a plataforma Auton Health, entenda como ela funciona e descubra como otimizar seus atendimentos.',
    duration: '',
    category: 'primeiros-passos',
    videoUrl: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=a383051d-1155-49bd-81d0-66d560ee5a1e',
  },
  {
    id: 'home',
    thumbnail: '/UX/CAPA AULA 2.png',
    title: 'Home',
    description: 'Explore a tela inicial da plataforma, atalhos rápidos e visão geral do seu dia a dia.',
    duration: '',
    category: 'primeiros-passos',
    videoUrl: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=64ac31ae-3355-46fd-b793-f32e0f30bc38',
  },
  {
    id: 'configuracoes',
    thumbnail: '/UX/CAPA AULA 3.png',
    title: 'Configurações',
    description: 'Personalize a plataforma de acordo com suas necessidades — perfil, logo, integrações e preferências.',
    duration: '',
    category: 'primeiros-passos',
    videoUrl: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=768c5ec4-96d0-416d-9ddd-9f1c20936056',
  },
  {
    id: 'cadastrar-pacientes',
    thumbnail: '/UX/CAPA AULA 4.png',
    title: 'Como cadastrar e gerenciar seus pacientes',
    description: 'Cadastre e gerencie seus pacientes com facilidade, acesse prontuários e mantenha tudo organizado.',
    duration: '',
    category: 'gestao',
    videoUrl: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=373a51cc-5775-4b5d-ac8b-66229822a978',
  },
  {
    id: 'consulta-online',
    thumbnail: '/UX/CAPA AULA 5.png',
    title: 'Como criar uma consulta online',
    description: 'Aprenda a realizar consultas online com vídeo integrado, gravação de sessão e transcrição automática.',
    duration: '',
    category: 'consultas',
    videoUrl: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=904afd55-a7ec-4d45-bd99-dd5a3a0941e8',
  },
  {
    id: 'consulta-presencial',
    thumbnail: '/UX/CAPA AULA 6.png',
    title: 'Como criar uma consulta presencial',
    description: 'Veja como registrar consultas presenciais, utilizar gravação de áudio e captura com microfone.',
    duration: '',
    category: 'consultas',
    videoUrl: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=c8d3e79a-fa82-443a-8a40-114ae7d89d37',
  },
  {
    id: 'analise-consultas',
    thumbnail: '/UX/CAPA AULA 7.png',
    title: 'Análise de consultas',
    description: 'Entenda como acessar e interpretar a análise completa gerada após cada consulta.',
    duration: '',
    category: 'analise',
    videoUrl: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=57f89471-a9e7-41b1-89a4-a256a4b14d19',
  },
  {
    id: 'diagnostico',
    thumbnail: '/UX/CAPA AULA 8.png',
    title: 'Diagnóstico',
    description: 'Aprenda a navegar pelo diagnóstico integrado e entender os dados gerados pela IA.',
    duration: '',
    category: 'analise',
    videoUrl: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=1ace1754-f060-42ca-a47b-86112b28df65',
  },
  {
    id: 'cadastro',
    thumbnail: '/UX/CAPA AULA 9.png',
    title: 'Cadastro',
    description: 'Aprenda a cadastrar alimentos, refeições, treinos e prescrições para usar nos protocolos.',
    duration: '',
    category: 'gestao',
    videoUrl: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=4989a010-2833-43ea-96ec-4f03c8dadae6',
  },
  {
    id: 'anexar-exames',
    thumbnail: '/UX/CAPA AULA 10.png',
    title: 'Como e quando anexar os exames',
    description: 'Saiba como e em qual momento anexar exames do paciente para enriquecer a análise da consulta.',
    duration: '',
    category: 'consultas',
    videoUrl: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=b06043a7-41cd-4df1-8324-5f7fbc31b88a',
  },
  {
    id: 'evolucao-paciente',
    thumbnail: '/UX/CAPA AULA 11.png',
    title: 'Como acompanhar a evolução do paciente',
    description: 'Acompanhe a evolução dos seus pacientes com métricas, gráficos e histórico de consultas.',
    duration: '',
    category: 'gestao',
    videoUrl: 'https://player-vz-b0562e45-7aa.tv.pandavideo.com.br/embed/?v=1d0267af-983f-4425-866f-6550d2942eb5',
  },
];

/** Helper — label humano da categoria */
export function categoryLabel(key: string): string {
  return CATEGORIES.find((c) => c.key === key)?.label ?? key;
}

/** Tempo estimado total de conteúdo em minutos (5 min por aula como estimativa default). */
export const ESTIMATED_MINUTES_PER_LESSON = 5;
export const TOTAL_ESTIMATED_MINUTES = LESSONS.length * ESTIMATED_MINUTES_PER_LESSON;
