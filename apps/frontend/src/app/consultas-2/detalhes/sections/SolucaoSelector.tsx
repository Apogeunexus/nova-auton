'use client';

import { useEffect, useRef, useState } from 'react';
import { BookOpen, Utensils, Pill, Dumbbell, EyeOff, Eye, Edit, X as XIcon } from 'lucide-react';
import { useProtocolChanges, EtapaKey } from '../../context/ProtocolChangesContext';
import UnpublishedBadge from '../components/UnpublishedBadge';
import BackToTop from '../../components/BackToTop';
import MentalidadeSection from './MentalidadeSection';
import AlimentacaoSection from './AlimentacaoSection';
import SuplementacaoSection from './SuplementacaoSection';
import AtividadeFisicaSection from './AtividadeFisicaSection';

type SolutionId = 'MENTALIDADE' | 'ALIMENTACAO' | 'SUPLEMENTACAO' | 'ATIVIDADE_FISICA';

const SOLUTIONS: Array<{
  id: SolutionId;
  etapa: EtapaKey;
  label: string;
  desc: string;
  icon: typeof BookOpen;
  bgColor: string;
  textColor: string;
}> = [
  { id: 'MENTALIDADE', etapa: 'mentalidade', label: 'Livro da Vida', desc: 'Padrões emocionais e comportamentais, higiene do sono, orientações de transformação', icon: BookOpen, bgColor: 'var(--c2-mc-thistle)', textColor: '#8B4570' },
  { id: 'ALIMENTACAO', etapa: 'alimentacao', label: 'Alimentação', desc: 'Plano alimentar com refeições, gramatura e substituições', icon: Utensils, bgColor: 'var(--c2-mc-mint)', textColor: '#2D6B4F' },
  { id: 'SUPLEMENTACAO', etapa: 'suplementacao', label: 'Suplementação', desc: 'Suplementos, fitoterápicos, homeopatia e florais de Bach', icon: Pill, bgColor: 'var(--c2-mc-cornflower)', textColor: '#3B5EA8' },
  { id: 'ATIVIDADE_FISICA', etapa: 'atividade_fisica', label: 'Atividade Física', desc: 'Treinos, exercícios, séries e orientações de movimento', icon: Dumbbell, bgColor: 'var(--c2-mc-yellow, #F0DA69)', textColor: '#8B7A1A' },
];

interface Props {
  consultaId: string;
}

export default function SolucaoSelector({ consultaId }: Props) {
  const { hasChanges, disabledSolutions, toggleSolutionDisabled } = useProtocolChanges();

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const setSectionRef = (id: string) => (el: HTMLElement | null) => { sectionRefs.current[id] = el; };
  const [activeId, setActiveId] = useState<string>(SOLUTIONS[0].id);
  const [editing, setEditing] = useState<Record<SolutionId, boolean>>({
    MENTALIDADE: false,
    ALIMENTACAO: false,
    SUPLEMENTACAO: false,
    ATIVIDADE_FISICA: false,
  });
  const toggleEditing = (id: SolutionId) => setEditing(prev => ({ ...prev, [id]: !prev[id] }));

  // Scroll-spy: marca o card âncora correspondente à seção visível
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) {
          const id = (visible.target as HTMLElement).dataset.solId;
          if (id) setActiveId(id);
        }
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 }
    );
    Object.values(sectionRefs.current).forEach(el => el && observer.observe(el));
    return () => observer.disconnect();
  }, [disabledSolutions]);

  const scrollToSolution = (id: string) => {
    const el = sectionRefs.current[id];
    if (!el) return;
    setActiveId(id);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const sectionFor = (id: SolutionId) => {
    const noop = () => {};
    switch (id) {
      case 'MENTALIDADE': return <MentalidadeSection consultaId={consultaId} onNavigate={noop} onBackToSelector={noop} controlledEditing={editing.MENTALIDADE} onToggleEdit={() => toggleEditing('MENTALIDADE')} />;
      case 'ALIMENTACAO': return <AlimentacaoSection consultaId={consultaId} onNavigate={noop} onBackToSelector={noop} controlledEditing={editing.ALIMENTACAO} onToggleEdit={() => toggleEditing('ALIMENTACAO')} />;
      case 'SUPLEMENTACAO': return <SuplementacaoSection consultaId={consultaId} onNavigate={noop} onBackToSelector={noop} controlledEditing={editing.SUPLEMENTACAO} onToggleEdit={() => toggleEditing('SUPLEMENTACAO')} />;
      case 'ATIVIDADE_FISICA': return <AtividadeFisicaSection consultaId={consultaId} onNavigate={noop} onBackToSelector={noop} />;
      default: return null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

      {/* Anchor Cards (compactos) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '.875rem' }}>
        {SOLUTIONS.map(s => {
          const Icon = s.icon;
          const isDisabled = !!disabledSolutions[s.etapa];
          const isActive = activeId === s.id;
          return (
            <div
              key={s.id}
              style={{
                background: isDisabled ? '#e5e7eb' : s.bgColor,
                borderRadius: '1.25rem',
                padding: '1rem 1.25rem',
                cursor: isDisabled ? 'default' : 'pointer',
                transition: 'all .25s ease',
                position: 'relative',
                overflow: 'hidden',
                minHeight: 86,
                display: 'flex',
                alignItems: 'center',
                gap: '.875rem',
                opacity: isDisabled ? .6 : 1,
                filter: isDisabled ? 'grayscale(1)' : 'none',
                boxShadow: isActive && !isDisabled ? `0 0 0 2px ${s.textColor}` : 'none',
              }}
              onClick={() => { if (!isDisabled) scrollToSolution(s.id); }}
              onMouseEnter={e => { if (!isDisabled) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = isActive ? `0 0 0 2px ${s.textColor}, 0 8px 20px rgba(0,0,0,.10)` : '0 8px 20px rgba(0,0,0,.10)'; } }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = isActive && !isDisabled ? `0 0 0 2px ${s.textColor}` : 'none'; }}
            >
              {/* Unpublished changes indicator */}
              {hasChanges(s.etapa) && (
                <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 2 }}>
                  <UnpublishedBadge variant="dot" />
                </div>
              )}

              {/* Toggle button */}
              <button
                onClick={e => { e.stopPropagation(); toggleSolutionDisabled(s.etapa, s.label); }}
                title={isDisabled ? 'Habilitar solução' : 'Desabilitar solução'}
                style={{
                  position: 'absolute', top: 10, right: 10, zIndex: 2,
                  width: 26, height: 26, borderRadius: '50%',
                  background: isDisabled ? 'rgba(0,0,0,.15)' : 'rgba(255,255,255,.4)',
                  border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all .2s ease',
                }}
              >
                {isDisabled ? <Eye size={13} style={{ color: '#6b7280' }} /> : <EyeOff size={13} style={{ color: s.textColor, opacity: .7 }} />}
              </button>

              {/* Decorative circle */}
              <div style={{ position: 'absolute', top: -16, right: -16, width: 60, height: 60, borderRadius: '50%', background: isDisabled ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.2)' }} />

              <div style={{ width: 40, height: 40, borderRadius: '.625rem', background: isDisabled ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, position: 'relative', zIndex: 1 }}>
                <Icon size={20} style={{ color: isDisabled ? '#9ca3af' : s.textColor }} />
              </div>
              <div style={{ position: 'relative', zIndex: 1, minWidth: 0, flex: 1 }}>
                <h3 style={{ fontSize: '.9375rem', fontWeight: 700, color: isDisabled ? '#6b7280' : s.textColor, margin: '0 0 .125rem' }}>{s.label}</h3>
                <p style={{ fontSize: '.75rem', color: isDisabled ? '#9ca3af' : s.textColor, opacity: .8, margin: 0, lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{s.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stacked Sections (anchors target) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginTop: '.5rem' }}>
        {SOLUTIONS.map(s => {
          const isDisabled = !!disabledSolutions[s.etapa];
          if (isDisabled) return null;
          const Icon = s.icon;
          return (
            <section
              key={s.id}
              ref={setSectionRef(s.id)}
              data-sol-id={s.id}
              style={{ scrollMarginTop: '5rem' }}
            >
              {/* Section title — chip discreto + Editar inline + linha divisória */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '.625rem',
                  marginBottom: '1rem',
                  paddingBottom: '.75rem',
                  borderBottom: '1px solid var(--c2-border)',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 28,
                    height: 28,
                    borderRadius: '.5rem',
                    background: s.bgColor,
                    flexShrink: 0,
                  }}
                >
                  <Icon size={14} style={{ color: s.textColor }} />
                </span>
                <h3
                  style={{
                    fontSize: '.8125rem',
                    fontWeight: 700,
                    color: 'var(--c2-text)',
                    margin: 0,
                    textTransform: 'uppercase',
                    letterSpacing: '.06em',
                  }}
                >
                  {s.label}
                </h3>
                {hasChanges(s.etapa) && (
                  <UnpublishedBadge variant="dot" />
                )}
                {s.id !== 'ATIVIDADE_FISICA' && (
                  <button
                    type="button"
                    onClick={() => toggleEditing(s.id)}
                    className={`c2-btn c2-btn-sm ${editing[s.id] ? 'c2-btn-primary' : 'c2-btn-secondary'}`}
                    style={{ marginLeft: 'auto' }}
                  >
                    {editing[s.id] ? <><XIcon size={13} /> Fechar edição</> : <><Edit size={13} /> Editar</>}
                  </button>
                )}
              </div>
              {sectionFor(s.id)}
            </section>
          );
        })}
      </div>

      <BackToTop />
    </div>
  );
}
