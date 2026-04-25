'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { H2_EASE_OUT_SOFT } from '@/components/home2/motion';
import LandingSection from './LandingSection';

const TESTIMONIALS = [
  {
    quote:
      'Recuperei 6h da minha semana só no prontuário. O paciente percebeu a diferença na 2ª consulta.',
    name: 'Dra. Paula',
    meta: 'Nutricionista integrativa · São Paulo, SP',
  },
  {
    quote:
      'Pela primeira vez tenho um raciocínio de causa raiz estruturado, e o paciente continua engajado em casa.',
    name: 'Dr. Caio',
    meta: 'Médico · Belo Horizonte, MG',
  },
  {
    quote:
      'Parei de ter aquela sensação de que tô vendendo consulta. Volto pra casa sentindo que resolvi.',
    name: 'Dra. Juliana',
    meta: 'Biomédica integrativa · Porto Alegre, RS',
  },
  {
    quote:
      'A Auton trouxe método para algo que eu fazia por intuição. Meu raciocínio clínico amadureceu em meses.',
    name: 'Dra. Marina',
    meta: 'Médica integrativa · Curitiba, PR',
  },
  {
    quote:
      'Meus pacientes complexos finalmente têm um caminho claro. E eu não preciso mais levar caso pra casa.',
    name: 'Dr. Rafael',
    meta: 'Nutrólogo · Florianópolis, SC',
  },
];

export default function LandingTestimonialsCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canL, setCanL] = useState(false);
  const [canR, setCanR] = useState(true);

  const updateNav = () => {
    const el = trackRef.current;
    if (!el) return;
    setCanL(el.scrollLeft > 4);
    setCanR(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateNav();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateNav, { passive: true });
    window.addEventListener('resize', updateNav);
    return () => {
      el.removeEventListener('scroll', updateNav);
      window.removeEventListener('resize', updateNav);
    };
  }, []);

  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  return (
    <LandingSection
      id="comunidade"
      eyebrow="Comunidade Auton"
      title="Junte-se à primeira comunidade integrativa do país."
      subtitle="Profissionais que já cruzaram a ponte entre tratar sintoma e tratar causa."
    >
      <motion.div
        className="land2-carousel"
        initial={{ opacity: 0, scale: 0.94 }}
        whileInView={{
          opacity: 1,
          scale: 1,
          transition: { duration: 0.7, ease: H2_EASE_OUT_SOFT },
        }}
        viewport={{ once: true, margin: '-10% 0px' }}
      >
        <div className="land2-carousel__toolbar">
          <button
            type="button"
            className="land2-carousel__nav"
            onClick={() => scrollBy(-1)}
            disabled={!canL}
            aria-label="Anterior"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="land2-carousel__nav"
            onClick={() => scrollBy(1)}
            disabled={!canR}
            aria-label="Próximo"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div ref={trackRef} className="land2-carousel__track" tabIndex={0}>
          {TESTIMONIALS.map((t, i) => (
            <article key={i} className="land2-testimonial">
              <Quote
                size={22}
                className="land2-testimonial__quote-icon"
                strokeWidth={2}
                aria-hidden
              />
              <p className="land2-testimonial__quote">{t.quote}</p>
              <div className="land2-testimonial__divider" aria-hidden />
              <div className="land2-testimonial__author">
                <span className="land2-testimonial__author-name">{t.name}</span>
                <span className="land2-testimonial__author-meta">{t.meta}</span>
              </div>
            </article>
          ))}
        </div>
      </motion.div>

      <p
        style={{
          textAlign: 'center',
          fontSize: '0.75rem',
          color: 'var(--h2-text-muted)',
          marginTop: '1.5rem',
        }}
      >
        * Nomes alterados. Depoimentos baseados em casos reais, com consentimento dos profissionais.
      </p>
    </LandingSection>
  );
}
