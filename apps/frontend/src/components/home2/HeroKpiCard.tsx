'use client';

import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { ArrowRight, Clock, Plus } from 'lucide-react';
import { CountUp } from './CountUp';
import { heroScaleIn } from './motion';

interface HeroKpiCardProps {
  consultasHoje: number;
  concluidas?: number;
  proximaConsulta?: { time: string; name: string } | null;
  ultimaConcluida?: { name: string; diasAtras: number } | null;
  subscriptionType?: string;
}

export function HeroKpiCard({
  consultasHoje,
  concluidas = 0,
  proximaConsulta = null,
  ultimaConcluida = null,
  subscriptionType,
}: HeroKpiCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const parallaxY = useTransform(scrollY, [0, 400], [0, -12]);
  const glowOpacity = useTransform(scrollY, [0, 200, 400], [0.22, 0.32, 0.22]);

  const aVir = Math.max(consultasHoje - concluidas, 0);
  const isEmpty = consultasHoje === 0;

  return (
    <motion.article
      ref={ref}
      variants={heroScaleIn}
      initial="hidden"
      animate="show"
      whileHover={{ y: -3 }}
      transition={{ duration: 0.3 }}
      className="h2-hero"
      aria-labelledby="h2-hero-title"
    >
      <motion.div
        aria-hidden
        className="h2-hero__glow"
        style={{ opacity: glowOpacity }}
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div className="h2-hero__inner" style={{ y: parallaxY }}>
        {/* Zona superior: kicker + pill modalidade + número */}
        <header className="h2-hero__top">
          <span className="h2-hero__kicker">HOJE</span>
          {subscriptionType && (
            <span className="h2-hero__pill">
              <span className="h2-hero__pill-dot" aria-hidden />
              {subscriptionType.toUpperCase()}
            </span>
          )}
        </header>

        <div className="h2-hero__value-row">
          <h2 id="h2-hero-title" className="h2-hero__number">
            <CountUp value={consultasHoje} className="h2-hero__number-value" />
          </h2>
          <span className="h2-hero__unit">
            {isEmpty ? 'nenhuma consulta hoje' : consultasHoje === 1 ? 'consulta no dia' : 'consultas no dia'}
          </span>
        </div>

        <div className="h2-hero__divider" aria-hidden />

        {/* Zona inferior: mini-métricas sempre preenchidas */}
        <div className="h2-hero__mini">
          {isEmpty ? (
            <>
              <HeroMiniLine
                icon={<ArrowRight size={14} />}
                primary={
                  proximaConsulta
                    ? `Próxima: ${proximaConsulta.time} — ${proximaConsulta.name}`
                    : 'Nenhuma consulta agendada'
                }
              />
              <HeroMiniLine
                icon={<Clock size={14} />}
                primary={
                  ultimaConcluida
                    ? `Última concluída: há ${ultimaConcluida.diasAtras} ${
                        ultimaConcluida.diasAtras === 1 ? 'dia' : 'dias'
                      } — ${ultimaConcluida.name}`
                    : 'Aguardando histórico de consultas'
                }
              />
            </>
          ) : (
            <>
              <HeroMiniLine
                icon={<ArrowRight size={14} />}
                primary={
                  proximaConsulta
                    ? `Próxima: ${proximaConsulta.time} — ${proximaConsulta.name}`
                    : `${consultasHoje} agendadas — aguardando horário`
                }
              />
              <HeroMiniLine
                icon={<Clock size={14} />}
                primary={
                  <>
                    <strong>{concluidas}</strong> concluída{concluidas === 1 ? '' : 's'}
                    <span className="h2-hero__mini-sep">·</span>
                    <strong>{aVir}</strong> a vir
                  </>
                }
              />
            </>
          )}
        </div>

        <div className="h2-hero__cta-wrap">
          {isEmpty ? (
            <Link href="/consulta-2/nova" className="h2-hero__cta h2-hero__cta--primary">
              <Plus size={16} /> Nova consulta
            </Link>
          ) : (
            <Link href="/agenda" className="h2-hero__cta">
              Ver agenda <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </motion.div>
    </motion.article>
  );
}

function HeroMiniLine({
  icon,
  primary,
}: {
  icon: React.ReactNode;
  primary: React.ReactNode;
}) {
  return (
    <div className="h2-hero__mini-line">
      <span className="h2-hero__mini-icon" aria-hidden>
        {icon}
      </span>
      <span className="h2-hero__mini-text">{primary}</span>
    </div>
  );
}
