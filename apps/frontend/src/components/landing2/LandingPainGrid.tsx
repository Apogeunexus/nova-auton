'use client';

import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { rowFadeIn, staggerContainer, fadeUp } from '@/components/home2/motion';

const PAINS = [
  'Dois pacientes com o mesmo diagnóstico evoluem de forma totalmente diferente.',
  'Exames "dentro da referência" não explicam os sintomas reais.',
  'Falta tempo clínico para análise causal profunda.',
  'Protocolos funcionam em alguns casos... e falham na maioria.',
  'A consulta vira tentativa e erro disfarçada de ciência.',
  'E quando o caso é complexo... tudo depende da sua cabeça.',
];

export default function LandingPainGrid() {
  return (
    <section className="land2-section land2-pain">
      <div className="land2-container">
        <motion.header
          className="land2-section-header"
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-10% 0px' }}
        >
          <motion.span variants={fadeUp} custom={0} className="land2-eyebrow">
            O dia a dia da prática clínica
          </motion.span>
          <motion.h2 variants={fadeUp} custom={1} className="land2-title">
            Te ajudamos com problemas que ninguém resolve.
          </motion.h2>
        </motion.header>

        <motion.div
          className="land2-pain__grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-5% 0px' }}
        >
          {PAINS.map((p, i) => (
            <motion.div key={i} variants={rowFadeIn} custom={i} className="land2-pain__card">
              <AlertTriangle
                size={18}
                className="land2-pain__card-icon"
                strokeWidth={2.25}
                aria-hidden
              />
              <span>{p}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
