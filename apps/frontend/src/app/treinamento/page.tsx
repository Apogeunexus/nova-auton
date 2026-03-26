'use client';

import { useState } from 'react';
import {
  PlayCircle,
  Home,
  FileText,
  MessageCircle,
  Calendar,
  Users,
  Settings,
  Video,
  Mic,
  BarChart3,
  Clock,
  BookOpen,
  ChevronRight,
} from 'lucide-react';
import './treinamento.css';

interface VideoLesson {
  id: string;
  title: string;
  description: string;
  duration: string;
  category: string;
  icon: React.ReactNode;
  videoUrl?: string;
}

const categories = [
  { key: 'todos', label: 'Todos' },
  { key: 'primeiros-passos', label: 'Primeiros Passos' },
  { key: 'funcionalidades', label: 'Funcionalidades' },
  { key: 'consultas', label: 'Consultas' },
  { key: 'gestao', label: 'Gestao' },
  { key: 'configuracoes', label: 'Configuracoes' },
];

const videoLessons: VideoLesson[] = [
  {
    id: 'intro-plataforma',
    title: 'Introducao a Plataforma',
    description: 'Conheca a interface principal, o menu de navegacao e como acessar cada area do sistema.',
    duration: '5:30',
    category: 'primeiros-passos',
    icon: <Home size={28} />,
  },
  {
    id: 'dashboard-visao-geral',
    title: 'Dashboard - Visao Geral',
    description: 'Entenda os KPIs, graficos de consultas, calendario e como monitorar sua produtividade.',
    duration: '7:15',
    category: 'primeiros-passos',
    icon: <BarChart3 size={28} />,
  },
  {
    id: 'func-home',
    title: 'Tela Home (Dashboard)',
    description: 'Tour completo pela tela inicial: KPIs, graficos de consultas, calendario, status e atividades recentes.',
    duration: '6:00',
    category: 'funcionalidades',
    icon: <Home size={28} />,
  },
  {
    id: 'func-nova-consulta',
    title: 'Tela Nova Consulta',
    description: 'Como funciona a tela de criacao de consulta: selecao de paciente, tipo de atendimento, microfone e botoes de acao.',
    duration: '5:15',
    category: 'funcionalidades',
    icon: <FileText size={28} />,
  },
  {
    id: 'func-consultas',
    title: 'Tela Consultas',
    description: 'Lista de consultas com busca, filtros por status e data, detalhes de transcricao e diagnostico.',
    duration: '5:30',
    category: 'funcionalidades',
    icon: <MessageCircle size={28} />,
  },
  {
    id: 'func-agenda',
    title: 'Tela Agenda',
    description: 'Calendario com visualizacao por mes, semana e dia. Integracao com Google Calendar e resumo do mes.',
    duration: '5:45',
    category: 'funcionalidades',
    icon: <Calendar size={28} />,
  },
  {
    id: 'func-pacientes',
    title: 'Tela Pacientes',
    description: 'Cadastro, busca e gestao de pacientes. Acoes: enviar link, copiar, ver detalhes, gerenciar acesso, editar e excluir.',
    duration: '6:20',
    category: 'funcionalidades',
    icon: <Users size={28} />,
  },
  {
    id: 'func-configuracoes',
    title: 'Tela Configuracoes',
    description: 'Edicao de perfil do medico: nome, email, telefone, CRM, especialidade, foto e dados pessoais.',
    duration: '4:00',
    category: 'funcionalidades',
    icon: <Settings size={28} />,
  },
  {
    id: 'func-treinamento',
    title: 'Tela Treinamento',
    description: 'Como navegar pela area de video aulas, filtrar por categoria e assistir conteudos de capacitacao.',
    duration: '3:00',
    category: 'funcionalidades',
    icon: <BookOpen size={28} />,
  },
  {
    id: 'nova-consulta',
    title: 'Como Criar uma Nova Consulta',
    description: 'Passo a passo para selecionar paciente, tipo de atendimento, configurar microfone e iniciar.',
    duration: '6:45',
    category: 'consultas',
    icon: <FileText size={28} />,
  },
  {
    id: 'consulta-telemedicina',
    title: 'Consulta por Telemedicina',
    description: 'Como realizar uma consulta online: videochamada, gravacao, transcricao automatica e IA.',
    duration: '8:20',
    category: 'consultas',
    icon: <Video size={28} />,
  },
  {
    id: 'consulta-presencial',
    title: 'Consulta Presencial',
    description: 'Gravacao de audio na consulta presencial, transcricao e geracao de diagnostico com IA.',
    duration: '6:10',
    category: 'consultas',
    icon: <Mic size={28} />,
  },
  {
    id: 'lista-consultas',
    title: 'Gerenciando suas Consultas',
    description: 'Busque, filtre por status/data, veja detalhes completos, transcricao e diagnostico.',
    duration: '5:00',
    category: 'consultas',
    icon: <MessageCircle size={28} />,
  },
  {
    id: 'agenda',
    title: 'Usando a Agenda',
    description: 'Visualize agendamentos por mes, semana ou dia. Conecte Google Calendar e crie consultas.',
    duration: '6:30',
    category: 'gestao',
    icon: <Calendar size={28} />,
  },
  {
    id: 'pacientes',
    title: 'Gestao de Pacientes',
    description: 'Cadastre pacientes, envie links, gerencie acessos, veja prontuarios e historico completo.',
    duration: '7:00',
    category: 'gestao',
    icon: <Users size={28} />,
  },
  {
    id: 'historico-sessoes',
    title: 'Historico de Sessoes',
    description: 'Acesse gravacoes anteriores, releia transcricoes e revise diagnosticos gerados pela IA.',
    duration: '4:45',
    category: 'gestao',
    icon: <Clock size={28} />,
  },
  {
    id: 'configuracoes',
    title: 'Configuracoes do Perfil',
    description: 'Atualize seus dados pessoais, foto de perfil, CRM, especialidade e preferencias.',
    duration: '4:00',
    category: 'configuracoes',
    icon: <Settings size={28} />,
  },
];

export default function TreinamentoPage() {
  const [activeCategory, setActiveCategory] = useState('todos');
  const [selectedVideo, setSelectedVideo] = useState<VideoLesson | null>(null);

  const filteredLessons =
    activeCategory === 'todos'
      ? videoLessons
      : videoLessons.filter((v) => v.category === activeCategory);

  // Group by category for "todos" view
  const groupedByCategory = activeCategory === 'todos'
    ? categories.filter(c => c.key !== 'todos').map(cat => ({
        ...cat,
        lessons: filteredLessons.filter(l => l.category === cat.key),
      })).filter(g => g.lessons.length > 0)
    : [{ key: activeCategory, label: categories.find(c => c.key === activeCategory)?.label || '', lessons: filteredLessons }].filter(g => g.lessons.length > 0);

  return (
    <div className="treinamento-container">
      {/* Header */}
      <div className="treinamento-header">
        <h1>Treinamento</h1>
        <p>Video aulas para aprender a utilizar todas as funcionalidades da plataforma</p>
      </div>

      {/* Stats Bar */}
      <div className="treinamento-stats">
        <div className="treinamento-stat">
          <span className="treinamento-stat-value">{videoLessons.length}</span>
          <span className="treinamento-stat-label">Aulas</span>
        </div>
        <div className="treinamento-stat-divider" />
        <div className="treinamento-stat">
          <span className="treinamento-stat-value">{categories.length - 1}</span>
          <span className="treinamento-stat-label">Categorias</span>
        </div>
      </div>

      {/* Category Filters */}
      <div className="treinamento-categories">
        {categories.map((cat) => (
          <button
            key={cat.key}
            className={`treinamento-category-btn ${activeCategory === cat.key ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.key)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grouped Sections — all cards use horizontal layout */}
      {groupedByCategory.map((group) => (
        <div key={group.key} className="treinamento-section">
          <h2 className="treinamento-section-title">{group.label}</h2>
          <div className="treinamento-list">
            {group.lessons.map((lesson) => (
              <div
                key={lesson.id}
                className="video-card-featured"
                onClick={() => setSelectedVideo(lesson)}
              >
                <div className="video-card-featured-thumb">
                  <div className="video-card-featured-thumb-inner">
                    {lesson.icon}
                    <PlayCircle size={48} strokeWidth={1.5} />
                  </div>
                  <div className="video-card-duration">{lesson.duration}</div>
                </div>
                <div className="video-card-featured-body">
                  <span className="video-card-tag">
                    {categories.find((c) => c.key === lesson.category)?.label}
                  </span>
                  <h2>{lesson.title}</h2>
                  <p>{lesson.description}</p>
                  <button className="video-card-featured-btn">
                    <PlayCircle size={18} />
                    Assistir Aula
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Video Player Modal */}
      {selectedVideo && (
        <div
          className="treinamento-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedVideo(null);
          }}
        >
          <div className="treinamento-modal">
            <div className="treinamento-modal-header">
              <div className="treinamento-modal-title-group">
                <div className="treinamento-modal-icon">
                  <PlayCircle size={20} color="#fff" />
                </div>
                <div>
                  <h2>{selectedVideo.title}</h2>
                  <p>{selectedVideo.description}</p>
                </div>
              </div>
              <button
                className="treinamento-modal-close"
                onClick={() => setSelectedVideo(null)}
              >
                ✕
              </button>
            </div>

            <div className="treinamento-modal-video">
              {selectedVideo.videoUrl ? (
                <iframe
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    border: 'none',
                  }}
                  src={selectedVideo.videoUrl}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="treinamento-modal-video-placeholder">
                  <PlayCircle size={64} strokeWidth={1.5} />
                  <p>Video em breve</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
