'use client';

import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import LandingSection from './LandingSection';

const FUNDADORES = [
  {
    monogram: 'MB',
    name: 'Dr. Mohamad Barakat',
    pill: 'CRM SP 68874',
    bullets: [
      '30+ anos em prática clínica integrativa',
      'Fundador do Instituto Dr. Barakat (12 núcleos)',
      'Coautor do Método ADS, base clínica codificada na AI',
    ],
  },
  {
    monogram: 'MB',
    name: 'Dr. Marcelo Bonanza',
    pill: 'CRMBA 14684',
    bullets: [
      '20+ anos em prática clínica integrativa',
      'Diretor Acadêmico da USI, 3.000 profissionais formados',
      'Autor de 10+ livros publicados no Brasil e em Portugal',
    ],
  },
];

export default function LandingFundadoresGrid() {
  return (
    <LandingSection
      eyebrow="Quem criou"
      title="Três décadas de prática em saúde integrativa."
      subtitle="O Método ADS foi codificado em IA pelos próprios criadores. Não é ChatGPT com avental. É décadas de prática clínica transformadas em ferramenta."
    >
      <motion.div
        className="land2-fundadores__grid"
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
      >
        {FUNDADORES.map((f, i) => (
          <motion.article key={f.name} variants={fadeUp} custom={i} className="land2-fundador">
            <div className="land2-fundador__avatar" aria-hidden>
              {f.monogram}
            </div>
            <h3 className="land2-fundador__name">{f.name}</h3>
            <span className="land2-fundador__pill">{f.pill}</span>
            <div className="land2-fundador__divider" />
            <ul className="land2-fundador__bullets">
              {f.bullets.map((b) => (
                <li key={b} className="land2-fundador__bullet">
                  <CheckCircle2 size={16} className="land2-fundador__bullet-icon" aria-hidden />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </motion.article>
        ))}
      </motion.div>
    </LandingSection>
  );
}
