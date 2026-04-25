'use client';

import { createPortal } from 'react-dom';
import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Clock, Video, X } from 'lucide-react';
import { heroScaleIn } from '@/components/home2/motion';
import { categoryLabel, type Lesson } from './lessonsData';

interface CourseModalProps {
  lesson: Lesson | null;
  onClose: () => void;
  isWatched: boolean;
  onToggleWatched: (id: string) => void;
  /** callback disparado após 5s de modal aberto — usado para auto-marcar como watched */
  onWatchThreshold?: (id: string) => void;
}

const WATCH_THRESHOLD_MS = 5_000;

export function CourseModal({
  lesson,
  onClose,
  isWatched,
  onToggleWatched,
  onWatchThreshold,
}: CourseModalProps) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Escape para fechar
  useEffect(() => {
    if (!lesson) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lesson, onClose]);

  // Lock scroll body
  useEffect(() => {
    if (!lesson) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [lesson]);

  // Timer de 5s para marcar como watched automaticamente
  useEffect(() => {
    if (!lesson) return;
    if (isWatched) return; // já está, não precisa disparar
    if (!onWatchThreshold) return;

    timeoutRef.current = setTimeout(() => {
      onWatchThreshold(lesson.id);
    }, WATCH_THRESHOLD_MS);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [lesson, isWatched, onWatchThreshold]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {lesson && (
        <motion.div
          key="modal-overlay"
          className="tr2-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          role="presentation"
        >
          <motion.div
            className="tr2-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tr2-modal-title"
            variants={heroScaleIn}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
          >
            {/* Header */}
            <header className="tr2-modal__header">
              <div className="tr2-modal__title-group">
                <span className="h2-icon-chip h2-icon-chip--blue" aria-hidden>
                  <Video size={18} />
                </span>
                <div className="tr2-modal__title-text">
                  <h3 id="tr2-modal-title" className="tr2-modal__title">
                    {lesson.title}
                  </h3>
                  <p className="tr2-modal__subtitle">{categoryLabel(lesson.category)}</p>
                </div>
              </div>
              <button
                type="button"
                className="tr2-modal__close"
                onClick={onClose}
                aria-label="Fechar"
              >
                <X size={16} />
              </button>
            </header>

            {/* Video */}
            <div className="tr2-modal__video">
              {lesson.videoUrl ? (
                <iframe
                  src={lesson.videoUrl}
                  title={lesson.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="tr2-modal__placeholder">
                  <Video size={40} />
                  <span>Vídeo em breve</span>
                </div>
              )}
            </div>

            {/* Footer */}
            <footer className="tr2-modal__footer">
              <span className="tr2-modal__footer-info">
                <Clock size={13} aria-hidden />
                {lesson.duration || '~5 min'}
                <span aria-hidden style={{ opacity: 0.4, margin: '0 0.25rem' }}>·</span>
                {lesson.description.length > 80
                  ? `${lesson.description.slice(0, 80)}…`
                  : lesson.description}
              </span>
              <button
                type="button"
                className={`tr2-modal__toggle-btn${isWatched ? ' is-watched' : ''}`}
                onClick={() => onToggleWatched(lesson.id)}
              >
                {isWatched ? (
                  <>
                    <Check size={14} strokeWidth={3} /> Concluída
                  </>
                ) : (
                  <>
                    <Check size={14} /> Marcar como concluída
                  </>
                )}
              </button>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
