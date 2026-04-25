'use client';

import { motion } from 'framer-motion';
import { Sparkles, MessageSquarePlus, FolderPlus, Folder, BookOpen, Lightbulb, HeartPulse } from 'lucide-react';
import { heroScaleIn, staggerContainer, fadeUp } from '@/components/home2/motion';

interface Suggestion {
  title: string;
  description: string;
  prompt: string;
  icon: React.ReactNode;
}

interface FeatureCard {
  icon: React.ReactNode;
  title: string;
  description: string;
}

interface Props {
  variant: 'no-chats' | 'no-selection' | 'new-chat';
  onCreateChat?: () => void;
  onPickSuggestion?: (prompt: string) => void;
}

const SUGGESTIONS: Suggestion[] = [
  {
    title: 'Estruturar anamnese',
    description: 'Guia de perguntas para uma primeira consulta.',
    prompt: 'Me ajude a estruturar uma anamnese completa para uma primeira consulta clínica.',
    icon: <BookOpen size={16} />,
  },
  {
    title: 'Diagnósticos diferenciais',
    description: 'Hipóteses para dor de cabeça recorrente.',
    prompt: 'Quais os principais diagnósticos diferenciais para um paciente adulto com dor de cabeça recorrente há 3 meses?',
    icon: <Lightbulb size={16} />,
  },
  {
    title: 'Plano terapêutico',
    description: 'Hipertensão estágio 1 recém-diagnosticada.',
    prompt: 'Sugira um plano terapêutico inicial para um paciente recém-diagnosticado com hipertensão estágio 1.',
    icon: <HeartPulse size={16} />,
  },
  {
    title: 'Educação do paciente',
    description: 'Explicar conceitos em linguagem acessível.',
    prompt: 'Explique em linguagem acessível ao paciente o que é resistência à insulina.',
    icon: <Sparkles size={16} />,
  },
];

const FEATURES: FeatureCard[] = [
  {
    icon: <MessageSquarePlus size={18} />,
    title: 'Conversas ilimitadas',
    description: 'Crie quantas conversas precisar e volte a elas a qualquer momento.',
  },
  {
    icon: <Folder size={18} />,
    title: 'Organize em pastas',
    description: 'Agrupe por especialidade, paciente ou tema para encontrar rapidamente.',
  },
  {
    icon: <Sparkles size={18} />,
    title: 'Assistente clínico',
    description: 'Anamnese, diagnósticos diferenciais, protocolos, educação do paciente.',
  },
];

export default function EmptyState({ variant, onCreateChat, onPickSuggestion }: Props) {
  if (variant === 'no-chats') {
    return (
      <motion.div
        className="cia-empty cia-empty-welcome"
        variants={staggerContainer}
        initial="hidden"
        animate="show"
      >
        <motion.div className="cia-empty-hero" variants={heroScaleIn}>
          <div className="cia-empty-icon cia-empty-icon-lg"><Sparkles size={44} /></div>
          <h2 className="cia-empty-title">Bem-vindo ao Chat IA</h2>
          <p className="cia-empty-subtitle">
            Seu assistente clínico. Crie conversas, organize-as em pastas, e volte a elas quando precisar.
          </p>
          {onCreateChat && (
            <button className="cia-btn cia-btn-primary cia-empty-cta" onClick={onCreateChat}>
              <MessageSquarePlus size={16} /> Criar primeiro chat
            </button>
          )}
        </motion.div>

        <motion.div className="cia-empty-features" variants={staggerContainer}>
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              className="cia-feature-card"
              custom={i}
              variants={fadeUp}
            >
              <div className="cia-feature-icon">{f.icon}</div>
              <div className="cia-feature-title">{f.title}</div>
              <div className="cia-feature-desc">{f.description}</div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    );
  }

  if (variant === 'no-selection') {
    return (
      <motion.div
        className="cia-empty"
        variants={heroScaleIn}
        initial="hidden"
        animate="show"
      >
        <div className="cia-empty-icon"><MessageSquarePlus size={40} /></div>
        <h2 className="cia-empty-title">Selecione uma conversa</h2>
        <p className="cia-empty-subtitle">
          Escolha um chat na lista ao lado ou crie um novo para começar.
        </p>
        {onCreateChat && (
          <button className="cia-btn cia-btn-primary" onClick={onCreateChat} style={{ marginTop: 16 }}>
            <MessageSquarePlus size={16} /> Novo chat
          </button>
        )}
      </motion.div>
    );
  }

  // new-chat — empty canvas of a fresh chat
  return (
    <motion.div
      className="cia-empty cia-empty-new-chat"
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={heroScaleIn}>
        <div className="cia-empty-icon"><Sparkles size={40} /></div>
        <h2 className="cia-empty-title">Como posso ajudar?</h2>
        <p className="cia-empty-subtitle">Comece digitando abaixo ou escolha uma sugestão.</p>
      </motion.div>
      <motion.div className="cia-suggestions" variants={staggerContainer}>
        {SUGGESTIONS.map((s, i) => (
          <motion.button
            key={s.title}
            className="cia-suggestion-card"
            onClick={() => onPickSuggestion?.(s.prompt)}
            type="button"
            custom={i}
            variants={fadeUp}
          >
            <div className="cia-suggestion-head">
              <span className="cia-suggestion-icon">{s.icon}</span>
              <span className="cia-suggestion-title">{s.title}</span>
            </div>
            <span className="cia-suggestion-desc">{s.description}</span>
          </motion.button>
        ))}
      </motion.div>
    </motion.div>
  );
}
