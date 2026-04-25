'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Check, Clock, Play } from 'lucide-react';
import { fadeUp } from '@/components/home2/motion';
import { categoryLabel, type Lesson } from './lessonsData';

interface CourseCardProps {
  lesson: Lesson;
  index: number;
  isWatched: boolean;
  onOpen: (l: Lesson) => void;
  onToggleWatched: (id: string) => void;
}

export function CourseCard({
  lesson,
  index,
  isWatched,
  onOpen,
  onToggleWatched,
}: CourseCardProps) {
  const tag = categoryLabel(lesson.category);
  const durationLabel = lesson.duration || '~5 min';

  return (
    <motion.article
      className={`tr2-card${isWatched ? ' tr2-card--watched' : ''}`}
      variants={fadeUp}
      custom={index}
      initial="hidden"
      animate="show"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      onClick={() => onOpen(lesson)}
      aria-label={`Abrir aula ${lesson.title}${isWatched ? ' (concluída)' : ''}`}
    >
      {/* Cover */}
      <div className="tr2-card__cover">
        <img src={lesson.thumbnail} alt={lesson.title} loading="lazy" />

        {/* Overlay + play button no hover */}
        <div className="tr2-card__overlay" aria-hidden>
          <button
            type="button"
            className="tr2-card__play-btn"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(lesson);
            }}
            aria-label="Reproduzir"
          >
            <Play size={22} fill="currentColor" />
          </button>
        </div>

        {/* Toggle watched (aparece no hover) */}
        <button
          type="button"
          className="tr2-card__toggle"
          title={isWatched ? 'Desmarcar como concluída' : 'Marcar como concluída'}
          aria-label={isWatched ? 'Desmarcar como concluída' : 'Marcar como concluída'}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatched(lesson.id);
          }}
        >
          <Check size={14} strokeWidth={isWatched ? 3 : 2.5} />
        </button>

        {/* Badge concluída */}
        {isWatched && (
          <span className="tr2-card__badge--watched" aria-label="Aula concluída">
            <Check size={11} strokeWidth={3} />
            Concluída
          </span>
        )}
      </div>

      {/* Body */}
      <div className="tr2-card__body">
        <span className="tr2-card__tag">{tag}</span>
        <h3 className="tr2-card__title">{lesson.title}</h3>
        <p className="tr2-card__desc">{lesson.description}</p>

        <div className="tr2-card__footer">
          <span className="tr2-card__duration">
            <Clock size={11} aria-hidden />
            {durationLabel}
          </span>
          <button
            type="button"
            className="tr2-card__watch-btn"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(lesson);
            }}
          >
            {isWatched ? 'Rever' : 'Assistir'}
            <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
