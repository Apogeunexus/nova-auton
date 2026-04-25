'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Pencil, Plus, Star, Trash2, UtensilsCrossed } from 'lucide-react';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import { useCadastroRefeicoes } from '@/hooks/useCadastroRefeicoes';
import type { Refeicao } from '../types';
import { calcNutri } from '../types';
import { RefeicaoModal } from '../modals/RefeicaoModal';
import { FoodSearchDrawer } from '../modals/FoodSearchDrawer';
import { RefeicaoFoodRow } from './RefeicaoFoodRow';

interface RefeicaoDetailShellProps {
  refeicaoId: string;
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
}

function sumCalc(base: number | undefined, grams?: string) {
  if (base == null) return 0;
  const g = grams ? parseFloat(grams) : 100;
  if (isNaN(g) || g <= 0) return 0;
  return (base / 100) * g;
}

export function RefeicaoDetailShell({ refeicaoId, onMessage }: RefeicaoDetailShellProps) {
  const router = useRouter();
  const ctx = useCadastroRefeicoes();

  const [refeicao, setRefeicao] = useState<Refeicao | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await ctx.getById(refeicaoId);
    if (!data) {
      setNotFound(true);
    } else {
      setRefeicao(data);
      setNotFound(false);
    }
    setLoading(false);
  }, [refeicaoId, ctx]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    if (!refeicao) return;
    const ok = window.confirm(`Excluir "${refeicao.nome}"?`);
    if (!ok) return;
    const res = await ctx.remove(refeicao.id);
    if (res.success) {
      onMessage({ type: 'success', text: 'Refeição excluída' });
      router.push('/cadastro-2/refeicoes');
    } else {
      onMessage({ type: 'error', text: res.error || 'Erro ao excluir' });
    }
  };

  const toggleFav = async () => {
    if (!refeicao) return;
    await ctx.toggleFavorito(refeicao.id);
    setRefeicao((r) => r ? { ...r, favorito: !r.favorito } : r);
  };

  const handleSaveEdit = async (payload: any) => {
    if (!refeicao) return { success: false };
    const res = await ctx.update(refeicao.id, payload);
    if (res.success) await load();
    return res;
  };

  const handleUpdateFood = async (itemId: string, data: any) => {
    if (!refeicao) return;
    const res = await ctx.updateAlimentoItem(refeicao.id, itemId, data);
    if (res.success) await load();
    else onMessage({ type: 'error', text: res.error || 'Erro ao atualizar' });
  };

  const handleRemoveFood = async (itemId: string) => {
    if (!refeicao) return;
    const ok = window.confirm('Remover este alimento da refeição?');
    if (!ok) return;
    const res = await ctx.removeAlimentoItem(refeicao.id, itemId);
    if (res.success) {
      onMessage({ type: 'success', text: 'Alimento removido' });
      await load();
    } else {
      onMessage({ type: 'error', text: res.error || 'Erro ao remover' });
    }
  };

  if (loading) {
    return (
      <div>
        <Link href="/cadastro-2/refeicoes" className="cad2-detail-back">
          <ArrowLeft size={14} /> Voltar para Refeições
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

  if (notFound || !refeicao) {
    return (
      <div>
        <Link href="/cadastro-2/refeicoes" className="cad2-detail-back">
          <ArrowLeft size={14} /> Voltar para Refeições
        </Link>
        <div className="cad2-empty" style={{ marginTop: '1rem' }}>
          <div className="cad2-empty__icon"><UtensilsCrossed size={24} /></div>
          <p className="cad2-empty__title">Refeição não encontrada</p>
          <p className="cad2-empty__text">A refeição pode ter sido excluída ou o link está incorreto.</p>
        </div>
      </div>
    );
  }

  const alimentos = refeicao.alimentos || [];
  const existingAlimentoIds = alimentos.map((a) => a.alimento_id);
  const existingNames = alimentos.map((a) => a.cadastro_alimentos?.nome || '');

  // Totais
  const totals = alimentos.reduce(
    (acc, item) => {
      const base = item.cadastro_alimentos;
      const grams = item.porcao_customizada || base?.porcao || '100';
      acc.cal += sumCalc(base?.calorias, grams);
      acc.p += sumCalc(base?.proteinas, grams);
      acc.c += sumCalc(base?.carboidratos, grams);
      acc.g += sumCalc(base?.gorduras, grams);
      return acc;
    },
    { cal: 0, p: 0, c: 0, g: 0 },
  );

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show">
      <Link href="/cadastro-2/refeicoes" className="cad2-detail-back">
        <ArrowLeft size={14} /> Voltar para Refeições
      </Link>

      <motion.div variants={fadeUp} custom={0} className="cad2-detail-header">
        <div>
          <h2 className="cad2-detail-title">{refeicao.nome}</h2>
          <div className="cad2-detail-meta">
            {refeicao.categoria && <span className="cad2-tag cad2-tag--highlight">{refeicao.categoria}</span>}
            {refeicao.favorito && <span className="cad2-fav-badge"><Star size={10} /> Favorito</span>}
          </div>
          {refeicao.descricao && <p className="cad2-detail-desc">{refeicao.descricao}</p>}
          {refeicao.tags && refeicao.tags.length > 0 && (
            <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {refeicao.tags.map((t, i) => <span key={i} className="cad2-tag">{t}</span>)}
            </div>
          )}
        </div>

        <div className="cad2-detail-actions">
          <button
            type="button"
            className={`cad2-card__action-btn cad2-card__action-btn--fav${refeicao.favorito ? ' is-active' : ''}`}
            onClick={toggleFav}
            title={refeicao.favorito ? 'Desfavoritar' : 'Favoritar'}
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
      <motion.div variants={fadeUp} custom={1} className="h2-card h2-kpi-strip" aria-label="Totais da refeição">
        <motion.section className="h2-kpi-strip__cell h2-kpi-strip__cell--hero" custom={0} variants={fadeUp}>
          <span className="h2-kpi-strip__glow" aria-hidden />
          <div className="h2-kpi-strip__cell-top">
            <span className="h2-kpi-strip__label h2-kpi-strip__label--on-dark">Calorias totais</span>
          </div>
          <div className="h2-kpi-strip__cell-value">
            <span className="h2-kpi-strip__value h2-kpi-strip__value--on-dark">{Math.round(totals.cal)}</span>
            <span className="h2-kpi-strip__unit h2-kpi-strip__unit--on-dark">kcal</span>
          </div>
          <div className="h2-kpi-strip__cell-foot">
            <span className="h2-kpi-strip__sub h2-kpi-strip__sub--on-dark">
              em {alimentos.length} {alimentos.length === 1 ? 'alimento' : 'alimentos'}
            </span>
          </div>
        </motion.section>

        <motion.section className="h2-kpi-strip__cell" custom={1} variants={fadeUp}>
          <div className="h2-kpi-strip__cell-top">
            <span className="h2-kpi-strip__label">Proteínas</span>
          </div>
          <div className="h2-kpi-strip__cell-value">
            <span className="h2-kpi-strip__value">{Math.round(totals.p * 10) / 10}g</span>
          </div>
        </motion.section>

        <motion.section className="h2-kpi-strip__cell" custom={2} variants={fadeUp}>
          <div className="h2-kpi-strip__cell-top">
            <span className="h2-kpi-strip__label">Carboidratos</span>
          </div>
          <div className="h2-kpi-strip__cell-value">
            <span className="h2-kpi-strip__value">{Math.round(totals.c * 10) / 10}g</span>
          </div>
        </motion.section>

        <motion.section className="h2-kpi-strip__cell" custom={3} variants={fadeUp}>
          <div className="h2-kpi-strip__cell-top">
            <span className="h2-kpi-strip__label">Gorduras</span>
          </div>
          <div className="h2-kpi-strip__cell-value">
            <span className="h2-kpi-strip__value">{Math.round(totals.g * 10) / 10}g</span>
          </div>
        </motion.section>
      </motion.div>

      {/* Alimentos */}
      <div className="cad2-section-header">
        <h3 className="cad2-section-title">Alimentos da refeição</h3>
        <button type="button" className="cad2-btn cad2-btn--primary" onClick={() => setDrawerOpen(true)}>
          <Plus size={14} /> Adicionar alimento
        </button>
      </div>

      {alimentos.length === 0 ? (
        <div className="cad2-empty">
          <div className="cad2-empty__icon"><UtensilsCrossed size={22} /></div>
          <p className="cad2-empty__title">Nenhum alimento adicionado ainda</p>
          <p className="cad2-empty__text">
            Clique em <strong>Adicionar alimento</strong> para buscar no seu catálogo ou na base TACO.
          </p>
        </div>
      ) : (
        <div className="cad2-row-list">
          <AnimatePresence initial={false}>
            {alimentos.map((item, i) => (
              <RefeicaoFoodRow
                key={item.id}
                item={item}
                index={i}
                onUpdateGramatura={(porcao) => handleUpdateFood(item.id, { porcao_customizada: porcao })}
                onUpdateObservacao={(obs) => handleUpdateFood(item.id, { observacao: obs })}
                onRemove={() => handleRemoveFood(item.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      <RefeicaoModal
        open={editOpen}
        editing={refeicao}
        onClose={() => setEditOpen(false)}
        onSave={handleSaveEdit}
        onMessage={onMessage}
      />

      <FoodSearchDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); load(); }}
        existingAlimentoIds={existingAlimentoIds}
        existingNames={existingNames}
        searchMeus={ctx.searchMeusAlimentos}
        searchTaco={ctx.searchTaco}
        onAddExistente={(alimentoId) => ctx.addAlimentoExistente(refeicao.id, alimentoId).then(async (r) => { await load(); return r; })}
        onAddTaco={(t) => ctx.addAlimentoTaco(refeicao.id, t).then(async (r) => { await load(); return r; })}
        onCreateAndAdd={(payload) => ctx.createAndAddAlimento(refeicao.id, payload).then(async (r) => { await load(); return r; })}
        onMessage={onMessage}
      />
    </motion.div>
  );
}
