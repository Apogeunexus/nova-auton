'use client';

import { useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, RotateCcw } from 'lucide-react';

import { useTrainingProgress } from '@/hooks/useTrainingProgress';
import {
  LESSONS,
  type CategoryKey,
  type Lesson,
} from '@/components/treinamento2/lessonsData';
import { TrainingFilterBar, type SortKey } from '@/components/treinamento2/TrainingFilterBar';
import { ContinueWatchingRow } from '@/components/treinamento2/ContinueWatchingRow';
import { CourseCard } from '@/components/treinamento2/CourseCard';
import { CourseModal } from '@/components/treinamento2/CourseModal';
import { staggerContainer } from '@/components/home2/motion';

import '../dashboard-2/tokens.css';
import './treinamento2.css';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Treinamento2Page() {
  const {
    progress,
    isWatched,
    toggleWatched,
    markWatched,
    markOpened,
    resetProgress,
    totalWatched,
    hydrated,
  } = useTrainingProgress();

  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [sort, setSort] = useState<SortKey>('default');
  const [openLesson, setOpenLesson] = useState<Lesson | null>(null);

  // ── Lição: abrir modal ──
  const handleOpen = useCallback(
    (lesson: Lesson) => {
      setOpenLesson(lesson);
      markOpened(lesson.id);
    },
    [markOpened],
  );

  const handleClose = useCallback(() => setOpenLesson(null), []);

  // ── Continue watching: última aula aberta NÃO concluída ──
  const continueWatchingLesson = useMemo(() => {
    if (!hydrated) return null;
    const { lastOpenedId } = progress;
    if (!lastOpenedId) return null;
    if (isWatched(lastOpenedId)) return null;
    return LESSONS.find((l) => l.id === lastOpenedId) ?? null;
  }, [progress, isWatched, hydrated]);

  // ── Filtragem + ordenação ──
  const filteredLessons = useMemo(() => {
    let result = LESSONS.slice();

    // Categoria
    if (selectedCategory !== 'todos') {
      result = result.filter((l) => l.category === selectedCategory);
    }

    // Busca
    const term = normalizeText(searchTerm.trim());
    if (term) {
      result = result.filter((l) => {
        const hay = normalizeText(`${l.title} ${l.description}`);
        return hay.includes(term);
      });
    }

    // Ordenação
    if (sort === 'unwatched') {
      result.sort((a, b) => {
        const aw = isWatched(a.id) ? 1 : 0;
        const bw = isWatched(b.id) ? 1 : 0;
        return aw - bw;
      });
    } else if (sort === 'recent' && progress.lastOpenedId) {
      result.sort((a, b) => {
        const aRecent = a.id === progress.lastOpenedId ? 0 : 1;
        const bRecent = b.id === progress.lastOpenedId ? 0 : 1;
        return aRecent - bRecent;
      });
    }

    return result;
  }, [selectedCategory, searchTerm, sort, isWatched, progress.lastOpenedId]);

  // Reset com confirm
  const handleReset = useCallback(() => {
    if (totalWatched === 0) return;
    const ok = window.confirm(
      `Tem certeza que deseja resetar todo o seu progresso (${totalWatched} ${totalWatched === 1 ? 'aula' : 'aulas'})?`,
    );
    if (ok) resetProgress();
  }, [totalWatched, resetProgress]);

  return (
    <div className="tr2-root">
      {/* ── Page Header ── */}
      <header className="tr2-header">
        <div className="tr2-header__left">
          <h1 className="tr2-page-title">Treinamento</h1>
          <span className="tr2-page-subtitle">
            Videoaulas completas para dominar cada funcionalidade da AUTON Health.
          </span>
        </div>
        <div className="tr2-header__actions">
          {totalWatched > 0 && (
            <button
              type="button"
              className="tr2-reset-btn"
              onClick={handleReset}
              title="Resetar progresso"
            >
              <RotateCcw size={13} />
              Resetar progresso
            </button>
          )}
        </div>
      </header>

      {/* ── Filter Bar ── */}
      <TrainingFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        sort={sort}
        onSortChange={setSort}
      />

      {/* ── Continue assistindo ── */}
      {continueWatchingLesson && (
        <ContinueWatchingRow lesson={continueWatchingLesson} onOpen={handleOpen} />
      )}

      {/* ── Grid de aulas ── */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="tr2-grid"
      >
        {filteredLessons.length === 0 ? (
          <div className="tr2-grid-empty">
            <GraduationCap size={28} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
            <h3>Nenhuma aula encontrada</h3>
            <p>
              {searchTerm
                ? `Não encontramos aulas para "${searchTerm}". Tente outro termo ou categoria.`
                : 'Ajuste os filtros para ver mais aulas.'}
            </p>
          </div>
        ) : (
          filteredLessons.map((lesson, i) => (
            <CourseCard
              key={lesson.id}
              lesson={lesson}
              index={i}
              isWatched={isWatched(lesson.id)}
              onOpen={handleOpen}
              onToggleWatched={toggleWatched}
            />
          ))
        )}
      </motion.div>

      {/* ── Modal ── */}
      <CourseModal
        lesson={openLesson}
        onClose={handleClose}
        isWatched={openLesson ? isWatched(openLesson.id) : false}
        onToggleWatched={toggleWatched}
        onWatchThreshold={markWatched}
      />
    </div>
  );
}
