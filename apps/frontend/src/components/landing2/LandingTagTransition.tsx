'use client';

import { motion } from 'framer-motion';
import { fadeUp, staggerContainer } from '@/components/home2/motion';

export default function LandingTagTransition() {
  return (
    <section className="land2-tag-transition">
      <motion.div
        className="land2-container land2-tag-transition__inner"
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
      >
        <motion.span variants={fadeUp} custom={0} className="land2-tag-transition__kicker">
          <span className="land2-tag-transition__kicker-line" aria-hidden />
          Manifesto
        </motion.span>

        <motion.h2 variants={fadeUp} custom={1} className="land2-tag-transition__title">
          Desenvolvido por profissionais,
          <br />
          <span className="land2-tag-transition__title-emph">para profissionais.</span>
        </motion.h2>

        <motion.p variants={fadeUp} custom={2} className="land2-tag-transition__sub">
          Cada agente, cada protocolo, cada decisão clínica — pensada por quem atende todos os dias.
        </motion.p>
      </motion.div>
    </section>
  );
}
