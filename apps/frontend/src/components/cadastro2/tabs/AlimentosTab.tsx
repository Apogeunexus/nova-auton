'use client';

import { useEffect, useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { useCadastroAlimentos } from '@/hooks/useCadastroAlimentos';
import { CadastroToolbar } from '../CadastroToolbar';
import { CadastroGrid } from '../CadastroGrid';
import { CadastroEmpty } from '../CadastroEmpty';
import { CadastroSkeleton } from '../CadastroSkeleton';
import { AlimentoCard } from '../cards/AlimentoCard';
import { AlimentoModal } from '../modals/AlimentoModal';
import type { Alimento } from '../types';

interface AlimentosTabProps {
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
  onCountChange?: (n: number) => void;
}

export function AlimentosTab({ onMessage, onCountChange }: AlimentosTabProps) {
  const ctx = useCadastroAlimentos();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Alimento | null>(null);

  useEffect(() => { onCountChange?.(ctx.items.length); }, [ctx.items.length, onCountChange]);

  const handleDelete = async (a: Alimento) => {
    const ok = window.confirm(`Excluir o alimento "${a.nome}"?`);
    if (!ok) return;
    const res = await ctx.remove(a.id);
    if (res.success) onMessage({ type: 'success', text: 'Alimento excluído' });
    else onMessage({ type: 'error', text: res.error || 'Erro ao excluir' });
  };

  const handleSave = (editing?: Alimento | null) => async (payload: Partial<Alimento>) => {
    return editing ? ctx.update(editing.id, payload) : ctx.create(payload);
  };

  return (
    <>
      <CadastroToolbar
        searchPlaceholder="Buscar alimento por nome..."
        searchValue={ctx.search}
        onSearchChange={ctx.setSearch}
        showFavoritos
        favoritosActive={ctx.favoritosOnly}
        onFavoritosToggle={() => ctx.setFavoritosOnly(!ctx.favoritosOnly)}
        primaryCTA={{ label: 'Novo alimento', onClick: () => { setEditing(null); setModalOpen(true); } }}
      />

      {ctx.loading && ctx.items.length === 0 ? (
        <div className="cad2-grid"><CadastroSkeleton count={6} /></div>
      ) : ctx.items.length === 0 ? (
        <CadastroEmpty
          icon={UtensilsCrossed}
          title={ctx.search || ctx.favoritosOnly ? 'Nenhum alimento encontrado' : 'Nenhum alimento cadastrado'}
          text={ctx.search ? 'Tente outro termo.' : 'Cadastre o primeiro alimento do seu catálogo nutricional.'}
          ctaLabel={!ctx.search && !ctx.favoritosOnly ? 'Cadastrar primeiro alimento' : undefined}
          onCtaClick={() => { setEditing(null); setModalOpen(true); }}
        />
      ) : (
        <CadastroGrid>
          {ctx.items.map((a, i) => (
            <AlimentoCard
              key={a.id}
              alimento={a}
              index={i}
              onEdit={(x) => { setEditing(x); setModalOpen(true); }}
              onDelete={handleDelete}
              onToggleFav={(x) => ctx.toggleFavorito(x.id)}
            />
          ))}
        </CadastroGrid>
      )}

      <AlimentoModal
        open={modalOpen}
        editing={editing}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        onSave={handleSave(editing)}
        onMessage={onMessage}
        searchTaco={ctx.searchTaco}
      />
    </>
  );
}
