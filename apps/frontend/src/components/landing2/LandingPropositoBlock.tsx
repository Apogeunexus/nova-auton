'use client';

import { motion } from 'framer-motion';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import LandingSection from './LandingSection';

export default function LandingPropositoBlock() {
  return (
    <LandingSection
      eyebrow="Nosso propósito"
      title="Tornar o mundo um lugar mais saudável."
      centered
      className="land2-proposito"
    >
      <motion.div
        className="land2-proposito__body"
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
      >
        <div className="land2-proposito__col">
          <motion.p variants={fadeUp} custom={0}>
            Chega de <mark>tentativa e erro disfarçada de ciência</mark>.
          </motion.p>
          <motion.p variants={fadeUp} custom={1}>
            Chega de tratar sintomas e ignorar a causa.
          </motion.p>
        </div>
        <div className="land2-proposito__col">
          <motion.p variants={fadeUp} custom={2}>
            A Auton nasceu para dar ao profissional de saúde a estrutura que a saúde moderna nunca
            entregou: uma forma de <strong>pensar o paciente inteiro, em tempo real, com método</strong>,
            e não com intuição solta.
          </motion.p>
        </div>
      </motion.div>
    </LandingSection>
  );
}
