'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Brain,
  FlaskConical,
  ClipboardList,
  FileText,
  Smartphone,
  Network,
  MessageSquare,
  Layers,
  type LucideIcon,
} from 'lucide-react';
import LandingSection from './LandingSection';

interface Feature {
  icon: LucideIcon;
  title: string;
  desc: string;
}

const FEATURES: Feature[] = [
  {
    icon: Brain,
    title: 'AI ADS, motor clínico',
    desc: 'Raciocina no modelo Análise → Diagnóstico → Solução em tempo real durante a consulta.',
  },
  {
    icon: FlaskConical,
    title: 'Leitura funcional de exames',
    desc: 'Interpreta biomarcadores dentro do contexto individual, não só faixas de referência.',
  },
  {
    icon: ClipboardList,
    title: 'Protocolo personalizado',
    desc: 'Plano terapêutico integrativo gerado e priorizado pela IA, pronto pra sua revisão.',
  },
  {
    icon: FileText,
    title: 'Prontuário automático',
    desc: 'A teleconsulta gera o prontuário sozinha. Você foca no paciente, não no teclado.',
  },
  {
    icon: Smartphone,
    title: 'App do paciente',
    desc: 'Check-in diário, relatórios antes/depois, adesão em tempo real.',
  },
  {
    icon: Network,
    title: 'Rede multidisciplinar',
    desc: 'Encaminhe pacientes para colegas integrativos. Seja encaminhado. Ganhe junto.',
  },
  {
    icon: MessageSquare,
    title: 'Comunidade fechada',
    desc: 'Discussão clínica séria, só com profissionais. Sem ruído, sem exposição.',
  },
  {
    icon: Layers,
    title: 'Camadas clínicas integradas',
    desc: 'Metabolismo, hormônios, intestino, inflamação, mente. Todos conversando.',
  },
];

export default function LandingFeaturesCarousel() {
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
      eyebrow="Mais sobre como fazemos"
      title="Tecnologia a serviço do raciocínio clínico."
    >
      <div className="land2-carousel">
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
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <article key={i} className="land2-feature-card">
                <div className="land2-feature-card__icon" aria-hidden>
                  <Icon size={20} />
                </div>
                <h3 className="land2-feature-card__title">{f.title}</h3>
                <p className="land2-feature-card__desc">{f.desc}</p>
              </article>
            );
          })}
        </div>
      </div>
    </LandingSection>
  );
}
