'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { TutorialStep } from './tutorialSteps';

const TUTORIAL_ACTIVE_KEY = 'auton_tutorial_active';
const TUTORIAL_DONE_PREFIX = 'auton_tutorial_done_';

interface TutorialPopupProps {
  steps: TutorialStep[];
  pageKey: string;
  showWelcome?: boolean;
}

export function TutorialPopup({ steps, pageKey, showWelcome = false }: TutorialPopupProps) {
  const [phase, setPhase] = useState<'welcome' | 'tour' | 'hidden'>('hidden');
  const [confirmSkip, setConfirmSkip] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState<DOMRect | null>(null);
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({});
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const tutorialActive = localStorage.getItem(TUTORIAL_ACTIVE_KEY) === 'true';
    const pageDone = localStorage.getItem(TUTORIAL_DONE_PREFIX + pageKey) === 'true';

    if (showWelcome) {
      // Dashboard: show welcome popup (localhost always, prod only if not active yet)
      if (isLocalhost) {
        // Reset page-done flags on localhost so tutorial always replays
        localStorage.removeItem(TUTORIAL_DONE_PREFIX + pageKey);
        setPhase('welcome');
      } else if (!tutorialActive && !pageDone) {
        setPhase('welcome');
      }
    } else {
      // Other pages: auto-start if tutorial is active and page not done
      if (tutorialActive && !pageDone) {
        setPhase('tour');
        setCurrentStep(0);
      } else if (isLocalhost && !pageDone) {
        // On localhost, also auto-start if not done for this page
        setPhase('tour');
        setCurrentStep(0);
      }
    }
  }, [showWelcome, pageKey]);

  // Listen for tutorial restart from header button
  useEffect(() => {
    const handleRestart = () => {
      setConfirmSkip(false);
      setCurrentStep(0);
      setSpotlightRect(null);
      setPhase('tour');
    };
    window.addEventListener('tutorial-restart', handleRestart);
    return () => window.removeEventListener('tutorial-restart', handleRestart);
  }, []);

  // During tutorial, lower sidebar z-index and block ALL scrolling
  useEffect(() => {
    if (phase === 'tour' || phase === 'welcome') {
      document.body.classList.add('tutorial-active');
      document.documentElement.classList.add('tutorial-active');
    } else {
      document.body.classList.remove('tutorial-active');
      document.documentElement.classList.remove('tutorial-active');
    }
    return () => {
      document.body.classList.remove('tutorial-active');
      document.documentElement.classList.remove('tutorial-active');
    };
  }, [phase]);

  // Block user scroll via wheel/touch/keys while allowing programmatic scrollIntoView
  const allowProgrammaticScroll = useRef(false);
  useEffect(() => {
    if (phase !== 'tour' && phase !== 'welcome') return;

    const blockWheel = (e: WheelEvent) => {
      if (!allowProgrammaticScroll.current) e.preventDefault();
    };
    const blockTouch = (e: TouchEvent) => {
      if (!allowProgrammaticScroll.current) e.preventDefault();
    };
    const blockKeys = (e: KeyboardEvent) => {
      const scrollKeys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
      if (scrollKeys.includes(e.key)) e.preventDefault();
    };

    window.addEventListener('wheel', blockWheel, { passive: false });
    window.addEventListener('touchmove', blockTouch, { passive: false });
    window.addEventListener('keydown', blockKeys);

    return () => {
      window.removeEventListener('wheel', blockWheel);
      window.removeEventListener('touchmove', blockTouch);
      window.removeEventListener('keydown', blockKeys);
    };
  }, [phase]);

  // Expand sidebar when step requires it
  useEffect(() => {
    if (phase !== 'tour') return;

    const step = steps[currentStep];
    const sidebar = document.querySelector('.sidebar') as HTMLElement | null;
    if (!sidebar) return;

    if (step?.expandSidebar) {
      sidebar.classList.add('expanded');
      sidebar.style.pointerEvents = 'none';
    } else {
      sidebar.classList.remove('expanded');
      sidebar.style.pointerEvents = '';
    }

    return () => {
      sidebar.classList.remove('expanded');
      sidebar.style.pointerEvents = '';
    };
  }, [phase, currentStep, steps]);

  const positionTooltip = useCallback((rect: DOMRect, preferredPosition: string) => {
    const gap = 16;
    const tw = 340;
    const th = 240; // generous estimate for tooltip height
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 10;

    // Available space in each direction
    const spaceBottom = vh - rect.bottom - gap;
    const spaceTop = rect.top - gap;
    const spaceRight = vw - rect.right - gap;
    const spaceLeft = rect.left - gap;

    // Pick best position: try preferred first, then fallback
    const candidates = [preferredPosition, 'bottom', 'right', 'left', 'top'];
    let pos = preferredPosition;
    for (const c of candidates) {
      if (c === 'bottom' && spaceBottom >= th) { pos = 'bottom'; break; }
      if (c === 'top' && spaceTop >= th) { pos = 'top'; break; }
      if (c === 'right' && spaceRight >= tw) { pos = 'right'; break; }
      if (c === 'left' && spaceLeft >= tw) { pos = 'left'; break; }
    }

    let top = 0;
    let left = 0;

    switch (pos) {
      case 'bottom':
        top = rect.bottom + gap;
        left = rect.left + rect.width / 2 - tw / 2;
        break;
      case 'top':
        top = rect.top - th - gap;
        left = rect.left + rect.width / 2 - tw / 2;
        break;
      case 'right':
        top = rect.top + rect.height / 2 - th / 2;
        left = rect.right + gap;
        break;
      case 'left':
        top = rect.top + rect.height / 2 - th / 2;
        left = rect.left - tw - gap;
        break;
    }

    // Clamp to viewport
    if (top < margin) top = margin;
    if (left < margin) left = margin;
    if (left + tw > vw - margin) left = vw - tw - margin;
    if (top + th > vh - margin) top = vh - th - margin;

    setTooltipStyle({
      position: 'fixed',
      zIndex: 10002,
      width: `${tw}px`,
      top: `${top}px`,
      left: `${left}px`,
    });
  }, []);

  const finishTutorial = useCallback(() => {
    localStorage.setItem(TUTORIAL_DONE_PREFIX + pageKey, 'true');
    setPhase('hidden');
    setCurrentStep(0);
    setSpotlightRect(null);
  }, [pageKey]);

  const highlightStep = useCallback((stepIndex: number) => {
    const step = steps[stepIndex];
    if (!step) return;

    const delay = step.expandSidebar ? 400 : 50;

    setTimeout(() => {
      const el = document.querySelector(step.selector);
      if (!el) {
        if (stepIndex < steps.length - 1) {
          setCurrentStep(stepIndex + 1);
        } else {
          finishTutorial();
        }
        return;
      }

      if (!step.expandSidebar) {
        allowProgrammaticScroll.current = true;
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => { allowProgrammaticScroll.current = false; }, 600);
      }

      setTimeout(() => {
        const rect = el.getBoundingClientRect();
        setSpotlightRect(rect);
        positionTooltip(rect, step.position);
      }, step.expandSidebar ? 50 : 350);
    }, delay);
  }, [steps, positionTooltip, finishTutorial]);

  useEffect(() => {
    if (phase === 'tour') {
      highlightStep(currentStep);
    }
  }, [phase, currentStep, highlightStep]);

  useEffect(() => {
    if (phase !== 'tour') return;
    const handleResize = () => highlightStep(currentStep);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [phase, currentStep, highlightStep]);

  const handleStartTutorial = () => {
    localStorage.setItem(TUTORIAL_ACTIVE_KEY, 'true');
    setPhase('tour');
    setCurrentStep(0);
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      finishTutorial();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    setConfirmSkip(true);
  };

  const handleConfirmSkip = () => {
    // Deactivate tutorial globally
    localStorage.removeItem(TUTORIAL_ACTIVE_KEY);
    localStorage.setItem(TUTORIAL_DONE_PREFIX + pageKey, 'true');
    setPhase('hidden');
    setConfirmSkip(false);
  };

  const handleCancelSkip = () => {
    setConfirmSkip(false);
  };

  if (phase === 'hidden') return null;

  const step = steps[currentStep];
  const pad = 8;

  return (
    <>
      {/* ===== WELCOME POPUP (only on dashboard) ===== */}
      {phase === 'welcome' && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(4px)',
        }}>
          <div style={{
            background: '#ffffff', borderRadius: '16px', padding: '40px',
            maxWidth: '440px', width: '90%',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
            textAlign: 'center', animation: 'tutorialPopupIn 0.3s ease-out',
          }}>
            {!confirmSkip ? (
              <>
                <div style={{
                  width: '64px', height: '64px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, #1B4266, #2a6a9e)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 20px',
                }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                </div>
                <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#1a1a1a', marginBottom: '8px' }}>
                  Bem-vindo ao Auton Health!
                </h2>
                <p style={{ fontSize: '15px', color: '#666', marginBottom: '32px', lineHeight: 1.5 }}>
                  Parece que e a sua primeira vez aqui. Gostaria de fazer um tour rapido pela plataforma?
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <button onClick={handleStartTutorial} style={{
                    padding: '14px 24px', borderRadius: '10px', border: 'none',
                    background: 'linear-gradient(135deg, #1B4266, #2a6a9e)',
                    color: '#fff', fontSize: '15px', fontWeight: 600, cursor: 'pointer',
                  }}>
                    Iniciar Tutorial
                  </button>
                  <button onClick={handleSkip} style={{
                    padding: '12px 24px', borderRadius: '10px', border: '1px solid #ddd',
                    background: 'transparent', color: '#666', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
                  }}>
                    Pular Tutorial
                  </button>
                </div>
              </>
            ) : (
              <>
                <div style={{
                  width: '64px', height: '64px', borderRadius: '50%', background: '#FEF3C7',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px',
                }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                    <line x1="12" y1="9" x2="12" y2="13" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                </div>
                <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#1a1a1a', marginBottom: '8px' }}>
                  Pular o tutorial?
                </h2>
                <p style={{ fontSize: '14px', color: '#666', marginBottom: '28px', lineHeight: 1.5 }}>
                  Tem certeza que deseja pular? Voce pode acessar o tutorial novamente nas configuracoes.
                </p>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={handleCancelSkip} style={{
                    flex: 1, padding: '12px 20px', borderRadius: '10px', border: '1px solid #ddd',
                    background: 'transparent', color: '#666', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
                  }}>
                    Voltar
                  </button>
                  <button onClick={handleConfirmSkip} style={{
                    flex: 1, padding: '12px 20px', borderRadius: '10px', border: 'none',
                    background: '#EF4444', color: '#fff', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
                  }}>
                    Sim, Pular
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ===== GUIDED TOUR OVERLAY ===== */}
      {phase === 'tour' && spotlightRect && (
        <>
          <div
            ref={overlayRef}
            style={{ position: 'fixed', inset: 0, zIndex: 10000 }}
          >
            <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, pointerEvents: 'all' }}>
              <defs>
                <mask id="tutorial-spotlight-mask">
                  <rect x="0" y="0" width="100%" height="100%" fill="white" />
                  <rect
                    x={spotlightRect.left - pad}
                    y={spotlightRect.top - pad}
                    width={spotlightRect.width + pad * 2}
                    height={spotlightRect.height + pad * 2}
                    rx="12" ry="12" fill="black"
                  />
                </mask>
              </defs>
              <rect x="0" y="0" width="100%" height="100%"
                fill="rgba(0,0,0,0.65)" mask="url(#tutorial-spotlight-mask)" />
              <rect x="0" y="0" width="100%" height="100%" fill="transparent" />
              <rect
                x={spotlightRect.left - pad} y={spotlightRect.top - pad}
                width={spotlightRect.width + pad * 2} height={spotlightRect.height + pad * 2}
                rx="12" ry="12" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2"
              />
            </svg>
          </div>

          {/* Tooltip card */}
          <div className="tutorial-tooltip-card" style={tooltipStyle}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px',
            }}>
              <span style={{
                fontSize: '12px', fontWeight: 600, color: '#1B4266',
                background: '#EBF3F6', padding: '4px 10px', borderRadius: '20px',
              }}>
                {currentStep + 1} / {steps.length}
              </span>
              <button onClick={(e) => { e.stopPropagation(); finishTutorial(); }} style={{
                background: 'none', border: 'none', color: '#999', cursor: 'pointer', fontSize: '18px', padding: '0 4px',
              }}>
                ✕
              </button>
            </div>

            <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#1a1a1a', marginBottom: '6px' }}>
              {step.title}
            </h3>
            <p style={{ fontSize: '14px', color: '#666', lineHeight: 1.55, marginBottom: '20px' }}>
              {step.description}
            </p>

            {/* Progress dots */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '16px', justifyContent: 'center' }}>
              {steps.map((_, i) => (
                <div key={i} style={{
                  width: i === currentStep ? '20px' : '8px',
                  height: '8px', borderRadius: '4px',
                  background: i === currentStep ? '#1B4266' : i < currentStep ? '#93b5cf' : '#ddd',
                  transition: 'all 0.3s ease',
                }} />
              ))}
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: '10px' }}>
              {currentStep > 0 && (
                <button onClick={(e) => { e.stopPropagation(); handlePrev(); }} style={{
                  flex: 1, padding: '10px 16px', borderRadius: '8px', border: '1px solid #ddd',
                  background: 'transparent', color: '#666', fontSize: '13px', fontWeight: 500, cursor: 'pointer',
                }}>
                  Anterior
                </button>
              )}
              <button onClick={(e) => { e.stopPropagation(); handleNext(); }} style={{
                flex: 1, padding: '10px 16px', borderRadius: '8px', border: 'none',
                background: 'linear-gradient(135deg, #1B4266, #2a6a9e)',
                color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              }}>
                {currentStep < steps.length - 1 ? 'Proximo' : 'Concluir'}
              </button>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes tutorialPopupIn {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .tutorial-tooltip-card {
          width: 340px !important;
          max-width: 340px !important;
          min-width: 340px !important;
          box-sizing: border-box !important;
          background: #ffffff !important;
          border-radius: 14px !important;
          padding: 24px !important;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.25) !important;
          animation: tutorialPopupIn 0.25s ease-out !important;
          pointer-events: auto !important;
        }
      `}</style>
    </>
  );
}
