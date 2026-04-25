'use client';

import { useEffect, useState } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import { Pill } from 'lucide-react';
import { useCadastroPrescricoes, type PrescricaoFilterTipo } from '@/hooks/useCadastroPrescricoes';
import { CadastroToolbar } from '../CadastroToolbar';
import { CadastroGrid } from '../CadastroGrid';
import { CadastroEmpty } from '../CadastroEmpty';
import { CadastroSkeleton } from '../CadastroSkeleton';
import { PrescricaoCard } from '../cards/PrescricaoCard';
import { PrescricaoModal } from '../modals/PrescricaoModal';
import type { Prescricao, PrescricaoTipo } from '../types';

interface PrescricoesTabProps {
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
  onCountChange?: (n: number) => void;
}

const SUB_FILTERS: { key: PrescricaoFilterTipo; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'suplementos', label: 'Suplementos' },
  { key: 'fitoterapicos', label: 'Fitoterápicos' },
];

export function PrescricoesTab({ onMessage, onCountChange }: PrescricoesTabProps) {
  const ctx = useCadastroPrescricoes();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Prescricao | null>(null);

  useEffect(() => { onCountChange?.(ctx.items.length); }, [ctx.items.length, onCountChange]);

  const handleSave = async (tipo: PrescricaoTipo, payload: any, isEdit: boolean) => {
    if (isEdit && editing) return ctx.update(tipo, editing.id, payload);
    return ctx.create(tipo, payload);
  };

  const handleDelete = async (p: Prescricao) => {
    const catalogo = p._tipo === 'suplementos' ? p.catalogo_suplementos : p.catalogo_fitoterapicos;
    const ok = window.confirm(`Excluir prescrição de "${catalogo?.nome || 'item'}"?`);
    if (!ok) return;
    const res = await ctx.remove(p._tipo, p.id);
    if (res.success) onMessage({ type: 'success', text: 'Prescrição excluída' });
    else onMessage({ type: 'error', text: res.error || 'Erro ao excluir' });
  };

  const extraFilters = (
    <LayoutGroup id="cad2-presc-subfilter">
      <div className="cad2-subfilter" role="tablist">
        {SUB_FILTERS.map((sf) => {
          const active = ctx.subFilter === sf.key;
          return (
            <button
              key={sf.key}
              type="button"
              role="tab"
              aria-selected={active}
              className={`cad2-subfilter__btn${active ? ' is-active' : ''}`}
              onClick={() => ctx.setSubFilter(sf.key)}
            >
              {active && (
                <motion.span
                  layoutId="cad2-presc-pill"
                  className="cad2-subfilter__pill"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                  aria-hidden
                />
              )}
              {sf.label}
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );

  return (
    <>
      <CadastroToolbar
        searchPlaceholder="Buscar prescrição..."
        searchValue={ctx.search}
        onSearchChange={ctx.setSearch}
        showFavoritos
        favoritosActive={ctx.favoritosOnly}
        onFavoritosToggle={() => ctx.setFavoritosOnly(!ctx.favoritosOnly)}
        extraFilters={extraFilters}
        primaryCTA={{ label: 'Nova prescrição', onClick: () => { setEditing(null); setModalOpen(true); } }}
      />

      {ctx.loading && ctx.items.length === 0 ? (
        <div className="cad2-grid"><CadastroSkeleton count={6} /></div>
      ) : ctx.items.length === 0 ? (
        <CadastroEmpty
          icon={Pill}
          title={ctx.search || ctx.favoritosOnly ? 'Nenhuma prescrição encontrada' : 'Nenhuma prescrição cadastrada'}
          text={ctx.search ? 'Tente outro termo.' : 'Cadastre sua primeira prescrição.'}
          ctaLabel={!ctx.search && !ctx.favoritosOnly ? 'Cadastrar primeira prescrição' : undefined}
          onCtaClick={() => { setEditing(null); setModalOpen(true); }}
        />
      ) : (
        <CadastroGrid>
          {ctx.items.map((p, i) => (
            <PrescricaoCard
              key={`${p._tipo}-${p.id}`}
              prescricao={p}
              index={i}
              onEdit={(x) => { setEditing(x); setModalOpen(true); }}
              onDelete={handleDelete}
              onToggleFav={(x) => ctx.toggleFavorito(x._tipo, x.id)}
            />
          ))}
        </CadastroGrid>
      )}

      <PrescricaoModal
        open={modalOpen}
        editing={editing}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        onSave={handleSave}
        onMessage={onMessage}
        searchCatalogo={ctx.searchCatalogo}
      />
    </>
  );
}
