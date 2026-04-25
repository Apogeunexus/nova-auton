'use client';

import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import LandingSection from './LandingSection';

interface Step {
  letter: 'A' | 'D' | 'S';
  title: string;
  tagline: string;
  bullets: string[];
}

const STEPS: Step[] = [
  {
    letter: 'A',
    title: 'Análise',
    tagline: 'Mapear a realidade biológica do paciente.',
    bullets: [
      'Anamnese inteligente adaptativa',
      'Análise de sintomas por sistemas',
      'Leitura e interpretação de exames laboratoriais',
      'Análise de histórico clínico e medicamentoso',
      'Avaliação de estilo de vida (sono, estresse, nutrição, atividade física)',
      'Análise de microbioma, inflamação, metabolismo, hormônios',
    ],
  },
  {
    letter: 'D',
    title: 'Diagnóstico',
    tagline: 'Conectar os pontos antes invisíveis.',
    bullets: [
      'Diagnóstico da causa raiz (não apenas CID)',
      'Correlação intestino-cérebro-hormônios-imunidade',
      'Identificação de padrões inflamatórios',
      'Leitura funcional dos biomarcadores',
    ],
  },
  {
    letter: 'S',
    title: 'Solução',
    tagline: 'Plano terapêutico personalizado e sistêmico.',
    bullets: [
      'Sugestão de tratamentos inovadores',
      'Combinação inteligente de nutrição funcional, suplementação, fitoterapia, hormônios, peptídeos, injetáveis e soroterapia',
      'Ajustes conforme idade, comorbidades, exames e objetivos do paciente',
      'Planos de curto, médio e longo prazo',
    ],
  },
];

export default function LandingMethodADS() {
  return (
    <LandingSection
      id="metodo"
      eyebrow="Método ADS"
      title="O que é o Método ADS."
      subtitle="Três passos clínicos estruturados, codificados em IA pelos próprios criadores."
    >
      <div className="land2-method">
        {STEPS.map((s, i) => (
          <motion.div
            key={s.letter}
            className="land2-method__step"
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-15% 0px' }}
          >
            <div className="land2-method__letter-wrap">
              <motion.span variants={fadeUp} custom={0} className="land2-method__letter">
                {s.letter}
              </motion.span>
              <motion.span
                variants={fadeUp}
                custom={1}
                className="land2-method__letter-line"
                aria-hidden
              />
            </div>
            <div className="land2-method__body">
              <motion.h3 variants={fadeUp} custom={1} className="land2-method__step-title">
                {s.title}
              </motion.h3>
              <motion.p variants={fadeUp} custom={2} className="land2-method__step-tagline">
                {s.tagline}
              </motion.p>
              <motion.ul variants={fadeUp} custom={3} className="land2-method__step-bullets">
                {s.bullets.map((b) => (
                  <li key={b} className="land2-method__step-bullet">
                    <CheckCircle2
                      size={16}
                      className="land2-method__step-bullet-icon"
                      aria-hidden
                    />
                    <span>{b}</span>
                  </li>
                ))}
              </motion.ul>
            </div>
          </motion.div>
        ))}
      </div>
    </LandingSection>
  );
}
