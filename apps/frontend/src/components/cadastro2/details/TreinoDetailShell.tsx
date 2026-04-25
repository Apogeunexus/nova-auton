'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Dumbbell, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import { useCadastroTreinos } from '@/hooks/useCadastroTreinos';
import type { Treino } from '../types';
import { TreinoModal } from '../modals/TreinoModal';
import { ExerciseSearchDrawer } from '../modals/ExerciseSearchDrawer';
import { TreinoExerciseRow } from './TreinoExerciseRow';

interface TreinoDetailShellProps {
  treinoId: string;
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
}

export function TreinoDetailShell({ treinoId, onMessage }: TreinoDetailShellProps) {
  const router = useRouter();
  const ctx = useCadastroTreinos();

  const [treino, setTreino] = useState<Treino | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await ctx.getById(treinoId);
    if (!data) setNotFound(true);
    else { setTreino(data); setNotFound(false); }
    setLoading(false);
  }, [treinoId, ctx]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    if (!treino) return;
    const ok = window.confirm(`Excluir "${treino.nome}"?`);
    if (!ok) return;
    const res = await ctx.remove(treino.id);
    if (res.success) {
      onMessage({ type: 'success', text: 'Treino excluído' });
      router.push('/cadastro-2/treinos');
    } else onMessage({ type: 'error', text: res.error || 'Erro ao excluir' });
  };

  const toggleFav = async () => {
    if (!treino) return;
    await ctx.toggleFavorito(treino.id);
    setTreino((t) => t ? { ...t, favorito: !t.favorito } : t);
  };

  const handleSaveEdit = async (payload: any) => {
    if (!treino) return { success: false };
    const res = await ctx.update(treino.id, payload);
    if (res.success) await load();
    return res;
  };

  const handleUpdateExercicio = async (itemId: string, data: any) => {
    if (!treino) return;
    const res = await ctx.updateExercicioItem(treino.id, itemId, data);
    if (res.success) await load();
    else onMessage({ type: 'error', text: res.error || 'Erro ao atualizar' });
  };

  const handleRemoveExercicio = async (itemId: string) => {
    if (!treino) return;
    const ok = window.confirm('Remover este exercício do treino?');
    if (!ok) return;
    const res = await ctx.removeExercicioItem(treino.id, itemId);
    if (res.success) {
      onMessage({ type: 'success', text: 'Exercício removido' });
      await load();
    } else onMessage({ type: 'error', text: res.error || 'Erro ao remover' });
  };

  if (loading) {
    return (
      <div>
        <Link href="/cadastro-2/treinos" className="cad2-detail-back">
          <ArrowLeft size={14} /> Voltar para Treinos
        </Link>
        <div className="cad2-grid">
          <div className="cad2-skeleton-card">
            <span className="cad2-skeleton" style={{ width: '50%', height: 28 }} />
            <span className="cad2-skeleton" style={{ width: '70%', height: 14 }} />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !treino) {
    return (
      <div>
        <Link href="/cadastro-2/treinos" className="cad2-detail-back">
          <ArrowLeft size={14} /> Voltar para Treinos
        </Link>
        <div className="cad2-empty" style={{ marginTop: '1rem' }}>
          <div className="cad2-empty__icon"><Dumbbell size={24} /></div>
          <p className="cad2-empty__title">Treino não encontrado</p>
          <p className="cad2-empty__text">O treino pode ter sido excluído ou o link está incorreto.</p>
        </div>
      </div>
    );
  }

  const exercicios = treino.exercicios || [];
  const existingExercicioIds = exercicios.map((e) => e.exercicio_id);

  // Stats
  const totalSeries = exercicios.reduce((sum, e) => sum + (e.series || 0), 0);
  const grupos = new Set<string>();
  exercicios.forEach((e) => {
    if (e.cadastro_exercicios?.grupo_muscular) grupos.add(e.cadastro_exercicios.grupo_muscular);
  });

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show">
      <Link href="/cadastro-2/treinos" className="cad2-detail-back">
        <ArrowLeft size={14} /> Voltar para Treinos
      </Link>

      <motion.div variants={fadeUp} custom={0} className="cad2-detail-header">
        <div>
          <h2 className="cad2-detail-title">{treino.nome}</h2>
          <div className="cad2-detail-meta">
            {treino.categoria && <span className="cad2-tag cad2-tag--highlight">{treino.categoria}</span>}
            {treino.favorito && <span className="cad2-fav-badge"><Star size={10} /> Favorito</span>}
          </div>
          {treino.descricao && <p className="cad2-detail-desc">{treino.descricao}</p>}
          {treino.tags && treino.tags.length > 0 && (
            <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {treino.tags.map((t, i) => <span key={i} className="cad2-tag">{t}</span>)}
            </div>
          )}
        </div>

        <div className="cad2-detail-actions">
          <button
            type="button"
            className={`cad2-card__action-btn cad2-card__action-btn--fav${treino.favorito ? ' is-active' : ''}`}
            onClick={toggleFav}
            title={treino.favorito ? 'Desfavoritar' : 'Favoritar'}
            style={{ width: 34, height: 34 }}
          >
            <Star size={14} />
          </button>
          <button type="button" className="cad2-btn cad2-btn--ghost" onClick={() => setEditOpen(true)}>
            <Pencil size={13} /> Editar
          </button>
          <button type="button" className="cad2-btn cad2-btn--danger" onClick={handleDelete}>
            <Trash2 size={13} /> Excluir
          </button>
        </div>
      </motion.div>

      {/* KPI mini-strip */}
      <motion.div variants={fadeUp} custom={1} className="h2-card h2-kpi-strip" aria-label="Resumo do treino">
        <motion.section className="h2-kpi-strip__cell h2-kpi-strip__cell--hero" custom={0} variants={fadeUp}>
          <span className="h2-kpi-strip__glow" aria-hidden />
          <div className="h2-kpi-strip__cell-top">
            <span className="h2-kpi-strip__label h2-kpi-strip__label--on-dark">Exercícios</span>
          </div>
          <div className="h2-kpi-strip__cell-value">
            <span className="h2-kpi-strip__value h2-kpi-strip__value--on-dark">{exercicios.length}</span>
            <span className="h2-kpi-strip__unit h2-kpi-strip__unit--on-dark">
              {exercicios.length === 1 ? 'exercício' : 'exercícios'}
            </span>
          </div>
          <div className="h2-kpi-strip__cell-foot">
            <span className="h2-kpi-strip__sub h2-kpi-strip__sub--on-dark">
              no programa
            </span>
          </div>
        </motion.section>

        <motion.section className="h2-kpi-strip__cell" custom={1} variants={fadeUp}>
          <div className="h2-kpi-strip__cell-top"><span className="h2-kpi-strip__label">Grupos musculares</span></div>
          <div className="h2-kpi-strip__cell-value"><span className="h2-kpi-strip__value">{grupos.size}</span></div>
        </motion.section>

        <motion.section className="h2-kpi-strip__cell" custom={2} variants={fadeUp}>
          <div className="h2-kpi-strip__cell-top"><span className="h2-kpi-strip__label">Séries totais</span></div>
          <div className="h2-kpi-strip__cell-value"><span className="h2-kpi-strip__value">{totalSeries}</span></div>
        </motion.section>

        <motion.section className="h2-kpi-strip__cell" custom={3} variants={fadeUp}>
          <div className="h2-kpi-strip__cell-top"><span className="h2-kpi-strip__label">Categoria</span></div>
          <div className="h2-kpi-strip__cell-value">
            <span className="h2-kpi-strip__value" style={{ fontSize: '1rem' }}>{treino.categoria || '—'}</span>
          </div>
        </motion.section>
      </motion.div>

      <div className="cad2-section-header">
        <h3 className="cad2-section-title">Exercícios do treino</h3>
        <button type="button" className="cad2-btn cad2-btn--primary" onClick={() => setDrawerOpen(true)}>
          <Plus size={14} /> Adicionar exercício
        </button>
      </div>

      {exercicios.length === 0 ? (
        <div className="cad2-empty">
          <div className="cad2-empty__icon"><Dumbbell size={22} /></div>
          <p className="cad2-empty__title">Nenhum exercício adicionado ainda</p>
          <p className="cad2-empty__text">
            Clique em <strong>Adicionar exercício</strong> para buscar no seu catálogo.
          </p>
        </div>
      ) : (
        <div className="cad2-row-list">
          <AnimatePresence initial={false}>
            {exercicios.map((item, i) => (
              <TreinoExerciseRow
                key={item.id}
                item={item}
                index={i}
                onUpdate={(data) => handleUpdateExercicio(item.id, data)}
                onRemove={() => handleRemoveExercicio(item.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      <TreinoModal
        open={editOpen}
        editing={treino}
        onClose={() => setEditOpen(false)}
        onSave={handleSaveEdit}
        onMessage={onMessage}
      />

      <ExerciseSearchDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); load(); }}
        existingExercicioIds={existingExercicioIds}
        searchExercicios={ctx.searchExercicios}
        onAddExistente={(id) => ctx.addExercicioExistente(treino.id, id).then(async (r) => { await load(); return r; })}
        onCreateAndAdd={(payload) => ctx.createAndAddExercicio(treino.id, payload).then(async (r) => { await load(); return r; })}
        onMessage={onMessage}
      />
    </motion.div>
  );
}
