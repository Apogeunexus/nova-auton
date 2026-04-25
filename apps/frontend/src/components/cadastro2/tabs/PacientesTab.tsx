'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { UserPlus, X } from 'lucide-react';
import { heroScaleIn } from '@/components/home2/motion';
import { PatientForm } from '@/components/patients/PatientForm';
import { useCadastroPacientes } from '@/hooks/useCadastroPacientes';
import { CadastroToolbar } from '../CadastroToolbar';
import { CadastroGrid } from '../CadastroGrid';
import { CadastroEmpty } from '../CadastroEmpty';
import { CadastroSkeleton } from '../CadastroSkeleton';
import { CadastroPagination } from '../CadastroPagination';
import { PacienteCard } from '../cards/PacienteCard';

interface PacientesTabProps {
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
  onCountChange?: (n: number) => void;
}

export function PacientesTab({ onMessage, onCountChange }: PacientesTabProps) {
  const ctx = useCadastroPacientes();
  const [showForm, setShowForm] = useState(false);

  useEffect(() => { onCountChange?.(ctx.pagination.total); }, [ctx.pagination.total, onCountChange]);

  const handleCreate = async (data: any) => {
    const res = await ctx.create(data);
    if (res.success) {
      onMessage({ type: 'success', text: 'Paciente cadastrado!' });
      setShowForm(false);
    } else {
      onMessage({ type: 'error', text: res.error || 'Erro ao cadastrar' });
    }
  };

  return (
    <>
      <CadastroToolbar
        searchPlaceholder="Buscar paciente por nome ou email..."
        searchValue={ctx.search}
        onSearchChange={ctx.setSearch}
        primaryCTA={{ label: 'Novo paciente', onClick: () => setShowForm(true) }}
      />

      {ctx.loading && ctx.items.length === 0 ? (
        <div className="cad2-grid cad2-grid--2col">
          <CadastroSkeleton count={6} />
        </div>
      ) : ctx.items.length === 0 ? (
        <CadastroEmpty
          icon={UserPlus}
          title={ctx.search ? 'Nenhum paciente encontrado' : 'Nenhum paciente cadastrado ainda'}
          text={ctx.search ? 'Tente outro termo de busca.' : 'Cadastre seu primeiro paciente para começar.'}
          ctaLabel={!ctx.search ? 'Cadastrar paciente' : undefined}
          onCtaClick={!ctx.search ? () => setShowForm(true) : undefined}
        />
      ) : (
        <>
          <CadastroGrid twoCol>
            {ctx.items.map((p, i) => <PacienteCard key={p.id} paciente={p} index={i} />)}
          </CadastroGrid>
          <CadastroPagination
            page={ctx.pagination.page}
            totalPages={ctx.pagination.totalPages}
            onPageChange={ctx.setPage}
          />
        </>
      )}

      {/* Modal de cadastro com PatientForm */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showForm && (
            <motion.div
              className="cad2-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}
            >
              <motion.div
                className="cad2-modal cad2-modal--lg"
                variants={heroScaleIn}
                initial="hidden"
                animate="show"
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
                role="dialog"
                aria-modal="true"
              >
                <header className="cad2-modal__header">
                  <div className="cad2-modal__title-group">
                    <span className="h2-icon-chip h2-icon-chip--blue" aria-hidden>
                      <UserPlus size={16} />
                    </span>
                    <h3 className="cad2-modal__title">Novo paciente</h3>
                  </div>
                  <button type="button" className="cad2-modal__close" onClick={() => setShowForm(false)} aria-label="Fechar"><X size={16} /></button>
                </header>
                <div className="cad2-modal__body">
                  <PatientForm
                    title="Novo paciente"
                    onSubmit={handleCreate}
                    onCancel={() => setShowForm(false)}
                  />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
