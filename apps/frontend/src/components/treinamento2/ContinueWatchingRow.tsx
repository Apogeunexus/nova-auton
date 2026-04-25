'use client';

import { motion } from 'framer-motion';
import { Play, PlayCircle } from 'lucide-react';
import { H2_EASE } from '@/components/home2/motion';
import { categoryLabel, type Lesson } from './lessonsData';

interface ContinueWatchingRowProps {
  lesson: Lesson;
  onOpen: (l: Lesson) => void;
}

export function ContinueWatchingRow({ lesson, onOpen }: ContinueWatchingRowProps) {
  return (
    <section className="tr2-continue" aria-label="Continue assistindo">
      <div className="tr2-continue__label">
        <PlayCircle size={14} />
        Continue assistindo
      </div>
      <motion.div
        className="tr2-continue__card"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, ease: H2_EASE }}
        onClick={() => onOpen(lesson)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen(lesson);
          }
        }}
        aria-label={`Retomar ${lesson.title}`}
      >
        <div className="tr2-continue__cover">
          <img src={lesson.thumbnail} alt={lesson.title} />
          <span className="tr2-continue__play" aria-hidden>
            <Play size={22} fill="currentColor" />
          </span>
        </div>
        <div className="tr2-continue__body">
          <span className="tr2-continue__tag">{categoryLabel(lesson.category)}</span>
          <h3 className="tr2-continue__title">{lesson.title}</h3>
          <p className="tr2-continue__desc">{lesson.description}</p>
          <button
            type="button"
            className="tr2-continue__cta"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(lesson);
            }}
          >
            <Play size={13} fill="currentColor" />
            Retomar aula
          </button>
        </div>
      </motion.div>
    </section>
  );
}
