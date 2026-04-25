'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Users, Layers, ShieldCheck } from 'lucide-react';
import { fadeUp, heroScaleIn, staggerContainer } from '@/components/home2/motion';

const TRUST_CHIPS = [
  { icon: Users, label: '+3.000 profissionais formados' },
  { icon: Layers, label: 'Método ADS codificado em IA' },
  { icon: ShieldCheck, label: 'LGPD · Servidores no Brasil' },
];

export default function LandingHero() {
  return (
    <section id="top" className="land2-hero">
      {/* Background video (MediSensonic-style) */}
      <div className="land2-hero__video-wrap" aria-hidden>
        <div className="land2-hero__video-overlay" />
        <video
          className="land2-hero__video"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
        >
          <source src="/landing-hero-bg.mp4" type="video/mp4" />
        </video>
      </div>

      <motion.div
        className="land2-container land2-hero__inner"
        variants={staggerContainer}
        initial="hidden"
        animate="show"
      >
        <motion.span variants={heroScaleIn} className="land2-hero__kicker">
          <span className="land2-hero__kicker-dot" aria-hidden />
          AUTON HEALTH
        </motion.span>

        <motion.h1 variants={fadeUp} custom={1} className="land2-hero__display">
          A primeira IA para identificar e tratar a{' '}
          <span className="land2-hero__highlight" data-text="causa raiz">
            causa raiz
          </span>
          .
        </motion.h1>

        <motion.p variants={fadeUp} custom={2} className="land2-hero__sub">
          Feita por profissionais da saúde, para profissionais da saúde. Estrutura clínica,
          raciocínio integrativo e protocolo personalizado, em tempo real.
        </motion.p>

        <motion.div variants={fadeUp} custom={3} className="land2-hero__ctas">
          <a href="#planos" className="land2-btn land2-btn--primary land2-btn--lg land2-btn--slide">
            <span className="land2-btn__label">Começar agora · R$ 997/mês</span>
            <ArrowRight size={16} className="land2-btn__icon" />
          </a>
          <a href="#solucoes" className="land2-btn land2-btn--ghost-light land2-btn--lg">
            Conhecer a plataforma
          </a>
        </motion.div>

        <motion.div
          variants={fadeUp}
          custom={4}
          className="land2-hero__trust"
          role="list"
          aria-label="Provas de confiança"
        >
          {TRUST_CHIPS.map(({ icon: Icon, label }) => (
            <span key={label} className="land2-hero__trust-chip" role="listitem">
              <Icon size={13} aria-hidden />
              {label}
            </span>
          ))}
        </motion.div>
      </motion.div>

      <span className="land2-hero__scroll-cue" aria-hidden>
        <span className="land2-hero__scroll-cue-track">
          <span className="land2-hero__scroll-cue-dot" />
        </span>
        Role para baixo
      </span>
    </section>
  );
}
