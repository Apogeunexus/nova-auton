'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, PlayCircle, RotateCcw, X } from 'lucide-react';
import { useRouteMeta } from '@/hooks/useRouteMeta';

export function HelpMenu() {
  const [open, setOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { helpVideo, title } = useRouteMeta();

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const restartTutorial = () => {
    setOpen(false);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('tutorial-restart'));
    }
  };

  return (
    <>
      <div ref={ref} className="h2-top-icon-wrap">
        <button
          type="button"
          className="h2-top-icon"
          onClick={() => setOpen(!open)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="Central de ajuda"
          aria-keyshortcuts="?"
        >
          <HelpCircle size={18} />
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              role="menu"
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="h2-flyout h2-flyout--menu"
            >
              <header className="h2-flyout__header">
                <span className="h2-flyout__title">Central de ajuda</span>
              </header>
              <button
                type="button"
                role="menuitem"
                className="h2-flyout__menu-item"
                onClick={restartTutorial}
              >
                <RotateCcw size={16} aria-hidden />
                Reiniciar tutorial
              </button>
              {helpVideo && (
                <button
                  type="button"
                  role="menuitem"
                  className="h2-flyout__menu-item"
                  onClick={() => {
                    setVideoOpen(true);
                    setOpen(false);
                  }}
                >
                  <PlayCircle size={16} aria-hidden />
                  Assistir aula — {helpVideo.title}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {createPortal(
        <AnimatePresence>
          {videoOpen && helpVideo && (
            <motion.div
              className="h2-modal-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setVideoOpen(false)}
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={helpVideo.title}
                className="h2-modal h2-modal--video"
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.96, opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={(e) => e.stopPropagation()}
              >
                <header className="h2-modal__header">
                  <div>
                    <span className="h2-modal__eyebrow">Ajuda — {title}</span>
                    <span className="h2-modal__title">{helpVideo.title}</span>
                  </div>
                  <button
                    type="button"
                    className="h2-modal__close"
                    onClick={() => setVideoOpen(false)}
                    aria-label="Fechar"
                  >
                    <X size={18} />
                  </button>
                </header>
                <div className="h2-modal__video">
                  <iframe
                    src={helpVideo.url}
                    title={helpVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
