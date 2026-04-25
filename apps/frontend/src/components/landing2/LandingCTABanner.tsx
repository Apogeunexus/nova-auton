'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { fadeUp, staggerContainer, H2_EASE_OUT_SOFT } from '@/components/home2/motion';

export default function LandingCTABanner() {
  return (
    <section className="land2-section land2-cta">
      <motion.div
        className="land2-container land2-cta__inner"
        variants={staggerContainer}
        initial={{ opacity: 0, scale: 0.92 }}
        whileInView={{
          opacity: 1,
          scale: 1,
          transition: { duration: 0.7, ease: H2_EASE_OUT_SOFT, staggerChildren: 0.08 },
        }}
        viewport={{ once: true, margin: '-15% 0px' }}
      >
        <motion.h2 variants={fadeUp} custom={0} className="land2-cta__title">
          Pronto pra mudar a forma como você atende?
        </motion.h2>

        <motion.p variants={fadeUp} custom={1} className="land2-cta__body">
          Comece hoje por R$ 997/mês. Teste por 7 dias com garantia incondicional. Decida com calma.
        </motion.p>

        <motion.div variants={fadeUp} custom={2} className="land2-cta__ctas">
          <a href="#planos" className="land2-btn land2-btn--primary land2-btn--lg land2-btn--slide">
            <span className="land2-btn__label">Começar agora</span>
            <ArrowRight size={16} className="land2-btn__icon" />
          </a>
          <a href="#garantia" className="land2-btn land2-btn--ghost-light land2-btn--lg">
            Ver garantia
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
