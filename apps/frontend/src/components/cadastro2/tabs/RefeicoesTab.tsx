'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UtensilsCrossed } from 'lucide-react';
import { useCadastroRefeicoes } from '@/hooks/useCadastroRefeicoes';
import { CadastroToolbar } from '../CadastroToolbar';
import { CadastroGrid } from '../CadastroGrid';
import { CadastroEmpty } from '../CadastroEmpty';
import { CadastroSkeleton } from '../CadastroSkeleton';
import { CadastroPagination } from '../CadastroPagination';
import { RefeicaoCard } from '../cards/RefeicaoCard';
import { RefeicaoModal } from '../modals/RefeicaoModal';
import type { Refeicao } from '../types';

interface RefeicoesTabProps {
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
  onCountChange?: (n: number) => void;
}

export function RefeicoesTab({ onMessage, onCountChange }: RefeicoesTabProps) {
  const router = useRouter();
  const ctx = useCadastroRefeicoes();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Refeicao | null>(null);

  useEffect(() => { onCountChange?.(ctx.pagination.total); }, [ctx.pagination.total, onCountChange]);

  const handleSave = async (payload: any) => {
    if (editing) return ctx.update(editing.id, payload);
    return ctx.create(payload);
  };

  const handleDelete = async (r: Refeicao) => {
    const ok = window.confirm(`Excluir refeição "${r.nome}"?`);
    if (!ok) return;
    const res = await ctx.remove(r.id);
    if (res.success) onMessage({ type: 'success', text: 'Refeição excluída' });
    else onMessage({ type: 'error', text: res.error || 'Erro ao excluir' });
  };

  return (
    <>
      <CadastroToolbar
        searchPlaceholder="Buscar refeição..."
        searchValue={ctx.search}
        onSearchChange={ctx.setSearch}
        showFavoritos
        favoritosActive={ctx.favoritosOnly}
        onFavoritosToggle={() => ctx.setFavoritosOnly(!ctx.favoritosOnly)}
        primaryCTA={{ label: 'Nova refeição', onClick: () => { setEditing(null); setModalOpen(true); } }}
      />

      {ctx.loading && ctx.items.length === 0 ? (
        <div className="cad2-grid"><CadastroSkeleton count={6} /></div>
      ) : ctx.items.length === 0 ? (
        <CadastroEmpty
          icon={UtensilsCrossed}
          title={ctx.search || ctx.favoritosOnly ? 'Nenhuma refeição encontrada' : 'Nenhuma refeição cadastrada'}
          text={ctx.search ? 'Tente outro termo.' : 'Monte sua primeira refeição reunindo alimentos do seu catálogo.'}
          ctaLabel={!ctx.search && !ctx.favoritosOnly ? 'Criar primeira refeição' : undefined}
          onCtaClick={() => { setEditing(null); setModalOpen(true); }}
        />
      ) : (
        <>
          <CadastroGrid>
            {ctx.items.map((r, i) => (
              <RefeicaoCard
                key={r.id}
                refeicao={r}
                index={i}
                onEdit={(x) => { setEditing(x); setModalOpen(true); }}
                onDelete={handleDelete}
                onToggleFav={(x) => ctx.toggleFavorito(x.id)}
              />
            ))}
          </CadastroGrid>
          <CadastroPagination
            page={ctx.pagination.page}
            totalPages={ctx.pagination.totalPages}
            onPageChange={ctx.setPage}
          />
        </>
      )}

      <RefeicaoModal
        open={modalOpen}
        editing={editing}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        onSave={handleSave}
        onMessage={onMessage}
        onAfterCreate={(id) => router.push(`/cadastro-2/refeicoes/detalhe?id=${id}`)}
      />
    </>
  );
}
