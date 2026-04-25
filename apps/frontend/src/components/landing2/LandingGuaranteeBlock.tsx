'use client';

import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { fadeUp, heroScaleIn, staggerContainer } from '@/components/home2/motion';

const CHECKS = ['Sem pergunta', 'Sem formulário', 'Sem burocracia'];

export default function LandingGuaranteeBlock() {
  return (
    <section id="garantia" className="land2-section land2-guarantee">
      <motion.div
        className="land2-container land2-guarantee__inner"
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
      >
        <motion.div variants={heroScaleIn} className="land2-guarantee__seal">
          <span className="land2-guarantee__seal-number">7</span>
          <span className="land2-guarantee__seal-label">
            DIAS DE GARANTIA
            <br />
            INCONDICIONAL
          </span>
        </motion.div>

        <motion.h2 variants={fadeUp} custom={1} className="land2-guarantee__title">
          Zero risco. Se não servir, devolvemos seu dinheiro.
        </motion.h2>

        <motion.p variants={fadeUp} custom={2} className="land2-guarantee__body">
          Você tem <strong>7 dias de garantia incondicional</strong>. Se em uma semana a Auton não
          entregar o que você viu aqui, responde o email do onboarding e devolvemos 100% do valor.
          Sem pergunta, sem formulário, sem burocracia. O risco fica com a gente. Porque confiamos
          no que construímos.
        </motion.p>

        <motion.div variants={fadeUp} custom={3} className="land2-guarantee__checks">
          {CHECKS.map((c) => (
            <span key={c} className="land2-guarantee__check">
              <CheckCircle2 size={16} className="land2-guarantee__check-icon" /> {c}
            </span>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}
