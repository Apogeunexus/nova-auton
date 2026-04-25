'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Dumbbell } from 'lucide-react';
import { useCadastroTreinos } from '@/hooks/useCadastroTreinos';
import { CadastroToolbar } from '../CadastroToolbar';
import { CadastroGrid } from '../CadastroGrid';
import { CadastroEmpty } from '../CadastroEmpty';
import { CadastroSkeleton } from '../CadastroSkeleton';
import { CadastroPagination } from '../CadastroPagination';
import { TreinoCard } from '../cards/TreinoCard';
import { TreinoModal } from '../modals/TreinoModal';
import type { Treino } from '../types';

interface TreinosTabProps {
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
  onCountChange?: (n: number) => void;
}

export function TreinosTab({ onMessage, onCountChange }: TreinosTabProps) {
  const router = useRouter();
  const ctx = useCadastroTreinos();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Treino | null>(null);

  useEffect(() => { onCountChange?.(ctx.pagination.total); }, [ctx.pagination.total, onCountChange]);

  const handleSave = async (payload: any) => {
    if (editing) return ctx.update(editing.id, payload);
    return ctx.create(payload);
  };

  const handleDelete = async (t: Treino) => {
    const ok = window.confirm(`Excluir treino "${t.nome}"?`);
    if (!ok) return;
    const res = await ctx.remove(t.id);
    if (res.success) onMessage({ type: 'success', text: 'Treino excluído' });
    else onMessage({ type: 'error', text: res.error || 'Erro ao excluir' });
  };

  return (
    <>
      <CadastroToolbar
        searchPlaceholder="Buscar treino..."
        searchValue={ctx.search}
        onSearchChange={ctx.setSearch}
        showFavoritos
        favoritosActive={ctx.favoritosOnly}
        onFavoritosToggle={() => ctx.setFavoritosOnly(!ctx.favoritosOnly)}
        primaryCTA={{ label: 'Novo treino', onClick: () => { setEditing(null); setModalOpen(true); } }}
      />

      {ctx.loading && ctx.items.length === 0 ? (
        <div className="cad2-grid"><CadastroSkeleton count={6} /></div>
      ) : ctx.items.length === 0 ? (
        <CadastroEmpty
          icon={Dumbbell}
          title={ctx.search || ctx.favoritosOnly ? 'Nenhum treino encontrado' : 'Nenhum treino cadastrado'}
          text={ctx.search ? 'Tente outro termo.' : 'Monte seu primeiro treino reunindo exercícios.'}
          ctaLabel={!ctx.search && !ctx.favoritosOnly ? 'Criar primeiro treino' : undefined}
          onCtaClick={() => { setEditing(null); setModalOpen(true); }}
        />
      ) : (
        <>
          <CadastroGrid>
            {ctx.items.map((t, i) => (
              <TreinoCard
                key={t.id}
                treino={t}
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

      <TreinoModal
        open={modalOpen}
        editing={editing}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        onSave={handleSave}
        onMessage={onMessage}
        onAfterCreate={(id) => router.push(`/cadastro-2/treinos/detalhe?id=${id}`)}
      />
    </>
  );
}
