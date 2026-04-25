'use client';

import { motion } from 'framer-motion';
import { GraduationCap, Briefcase, User, Building2 } from 'lucide-react';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import LandingSection from './LandingSection';

const PERSONAS = [
  {
    variant: 'blue' as const,
    icon: GraduationCap,
    title: 'Sou estudante',
    desc: 'Nossos agentes de IA combinam mais de 50 anos de experiência e prática clínica, e serão o seu companheiro nessa jornada.',
  },
  {
    variant: 'mint' as const,
    icon: Briefcase,
    title: 'Sou recém-formado',
    desc: 'Nossa rede de apoio multidisciplinar, aliada a uma comunidade ativa, está aqui pra te ajudar a começar firme.',
  },
  {
    variant: 'amber' as const,
    icon: User,
    title: 'Sou autônomo',
    desc: 'Nossa estrutura te ajuda a organizar o consultório e te prepara pro crescimento, sem virar administrador.',
  },
  {
    variant: 'orange' as const,
    icon: Building2,
    title: 'Tenho uma clínica',
    desc: 'Nossa estrutura te ajuda a organizar e escalar seus negócios, focando no que realmente importa: o paciente.',
  },
];

export default function LandingPersonasGrid() {
  return (
    <LandingSection
      id="para-quem"
      eyebrow="Para quem"
      title="Auton com você em qualquer momento da sua carreira."
      subtitle="Estudante, recém-formado, autônomo ou dono de clínica. A Auton se adapta ao seu momento."
    >
      <motion.div
        className="land2-personas__grid"
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
      >
        {PERSONAS.map((p, i) => {
          const Icon = p.icon;
          return (
            <motion.article
              key={p.title}
              variants={fadeUp}
              custom={i}
              className={`land2-persona land2-persona--${p.variant}`}
            >
              <div className="land2-persona__inner">
                <div className="land2-persona__icon" aria-hidden>
                  <Icon size={22} />
                </div>
                <h3 className="land2-persona__title">{p.title}</h3>
                <p className="land2-persona__desc">{p.desc}</p>
              </div>
            </motion.article>
          );
        })}
      </motion.div>
    </LandingSection>
  );
}
