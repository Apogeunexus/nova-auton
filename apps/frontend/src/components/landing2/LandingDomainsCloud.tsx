'use client';

import { motion } from 'framer-motion';
import {
  Activity,
  Sparkles,
  Brain,
  HeartPulse,
  Puzzle,
  Droplets,
  Microscope,
  Layers,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import LandingSection from './LandingSection';

interface Domain {
  label: string;
  icon: LucideIcon;
}

const DOMAINS: Domain[] = [
  { label: 'Metabolismo', icon: Activity },
  { label: 'Hormônios', icon: Sparkles },
  { label: 'Psiquiatria integrativa', icon: Brain },
  { label: 'Saúde mental', icon: HeartPulse },
  { label: 'Neurodivergência', icon: Puzzle },
  { label: 'Inflamação crônica', icon: Droplets },
  { label: 'Autoimunidade', icon: Microscope },
  { label: 'Saúde intestinal', icon: Layers },
  { label: 'Longevidade e performance', icon: TrendingUp },
];

export default function LandingDomainsCloud() {
  return (
    <LandingSection
      eyebrow="Abordagem multidisciplinar integrada"
      title="Centenas de agentes de IA como uma equipe multidisciplinar invisível."
      subtitle="A Auton é composta por centenas de agentes especializados, organizados em camadas clínicas. Trabalham de forma orquestrada, disponíveis 24/7, cada um responsável por uma parte do raciocínio integrativo."
      centered
    >
      <motion.div
        className="land2-domains__cloud"
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
      >
        {DOMAINS.map((d, i) => {
          const Icon = d.icon;
          return (
            <motion.span
              key={d.label}
              variants={fadeUp}
              custom={i * 0.6}
              className="land2-domain-pill"
            >
              <Icon size={16} className="land2-domain-pill__icon" aria-hidden />
              {d.label}
            </motion.span>
          );
        })}
      </motion.div>
    </LandingSection>
  );
}
