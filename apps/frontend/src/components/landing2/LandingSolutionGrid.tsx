'use client';

import { motion } from 'framer-motion';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import LandingSection from './LandingSection';

const SOLUTIONS = [
  {
    title: 'Integra dados clínicos fragmentados',
    desc: 'Anamnese, exames, histórico, estilo de vida: tudo em um só mapa clínico.',
  },
  {
    title: 'Estrutura o raciocínio clínico em tempo real',
    desc: 'Durante a consulta, não horas depois no caderno em casa.',
  },
  {
    title: 'Revela padrões fisiopatológicos invisíveis',
    desc: 'Correlações entre sistemas que a análise tradicional perde.',
  },
  {
    title: 'Constrói tratamentos personalizados da causa raiz',
    desc: 'Sugestões terapêuticas que consideram o paciente inteiro.',
  },
];

const TAGS = [
  'Doenças crônicas',
  'Distúrbios metabólicos',
  'Autoimunidade',
  'Saúde mental',
  'Sintomas do espectro autista (TEA)',
];

export default function LandingSolutionGrid() {
  return (
    <LandingSection
      eyebrow="Como resolvemos"
      title="O problema não é falta de conhecimento."
      subtitle="O problema é que a saúde moderna nunca criou um sistema para integrar complexidade biológica e pensar a causa raiz em tempo real. A Auton faz exatamente isso."
    >
      <motion.div
        className="land2-solutions__grid"
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
      >
        {SOLUTIONS.map((s, i) => (
          <motion.article key={i} variants={fadeUp} custom={i} className="land2-solution">
            <span className="land2-solution__num" aria-hidden>
              0{i + 1}
            </span>
            <h3 className="land2-solution__title">{s.title}</h3>
            <p className="land2-solution__desc">{s.desc}</p>
          </motion.article>
        ))}
      </motion.div>

      <motion.div
        className="land2-solutions__tags"
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
      >
        {TAGS.map((t, i) => (
          <motion.span key={t} variants={fadeUp} custom={i} className="land2-tag">
            {t}
          </motion.span>
        ))}
      </motion.div>
    </LandingSection>
  );
}
