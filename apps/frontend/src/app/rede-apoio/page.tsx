'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { HeartHandshake, UserPlus, Users, Search as SearchIcon, Trophy, ChevronRight, Star } from 'lucide-react';
import Link from 'next/link';
import { ProfessionalCard } from '@/components/rede-apoio/ProfessionalCard';
import { FilterBar } from '@/components/rede-apoio/FilterBar';
import { ReferralModal } from '@/components/rede-apoio/ReferralModal';
import { SpecialtyBadge } from '@/components/rede-apoio/SpecialtyBadge';
import {
  MOCK_PROFISSIONAIS,
  ProfissionalRedeApoio,
  getAvatarColor,
  getInitials,
  formatPreco,
  getDisponibilidadeResumo,
} from '@/lib/mock-rede-apoio';
import { SPECIALTY_COLORS } from '@/lib/specialties';
import { fadeUp, staggerContainer, heroScaleIn } from '@/components/home2/motion';
import './rede-apoio.css';

const ITEMS_PER_PAGE = 9;

export default function RedeApoioPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEspecialidade, setSelectedEspecialidade] = useState('');
  const [sortBy, setSortBy] = useState<'nome' | 'preco_asc' | 'preco_desc'>('nome');
  const [currentPage, setCurrentPage] = useState(1);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [selectedProfissional, setSelectedProfissional] = useState<ProfissionalRedeApoio | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [top3Especialidade, setTop3Especialidade] = useState('');

  const filteredProfissionais = useMemo(() => {
    let result = MOCK_PROFISSIONAIS.filter((p) => p.ativo);

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (p) =>
          p.nome.toLowerCase().includes(term) ||
          p.especialidade.toLowerCase().includes(term)
      );
    }

    if (selectedEspecialidade) {
      result = result.filter((p) => p.especialidade === selectedEspecialidade);
    }

    switch (sortBy) {
      case 'preco_asc':
        result.sort((a, b) => a.preco_consulta - b.preco_consulta);
        break;
      case 'preco_desc':
        result.sort((a, b) => b.preco_consulta - a.preco_consulta);
        break;
      default:
        result.sort((a, b) => a.nome.localeCompare(b.nome));
    }

    return result;
  }, [searchTerm, selectedEspecialidade, sortBy]);

  const totalPages = Math.ceil(filteredProfissionais.length / ITEMS_PER_PAGE);
  const paginatedProfissionais = filteredProfissionais.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const especialidadesCount = new Set(MOCK_PROFISSIONAIS.map((p) => p.especialidade)).size;

  // Especialidades disponíveis para o seletor Top 3
  const especialidadesDisponiveis = useMemo(() => {
    const set = new Set(MOCK_PROFISSIONAIS.filter((p) => p.ativo).map((p) => p.especialidade));
    return [...set].sort();
  }, []);

  // Top 3 da especialidade selecionada
  const top3Profissionais = useMemo(() => {
    const esp = top3Especialidade || especialidadesDisponiveis[0] || '';
    return MOCK_PROFISSIONAIS
      .filter((p) => p.ativo && p.especialidade === esp)
      .slice(0, 3);
  }, [top3Especialidade, especialidadesDisponiveis]);

  const top3EspAtual = top3Especialidade || especialidadesDisponiveis[0] || '';

  function handleEncaminhar(profissional: ProfissionalRedeApoio) {
    setSelectedProfissional(profissional);
    setShowReferralModal(true);
  }

  function handleReferralSuccess() {
    setShowReferralModal(false);
    setSelectedProfissional(null);
    setToast('Encaminhamento realizado com sucesso!');
    setTimeout(() => setToast(null), 3000);
  }

  function handlePageChange(page: number) {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <motion.div
      className="rede-apoio-page"
      style={{ padding: '24px' }}
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      {/* Header */}
      <motion.div className="rede-apoio-page-header-floating" variants={heroScaleIn}>
        <div>
          <h1 className="rede-apoio-page-title">
            <HeartHandshake size={28} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 10 }} />
            Rede de Apoio
          </h1>
          <p className="rede-apoio-page-subtitle">
            Encontre especialistas e encaminhe pacientes para a melhor assistência
          </p>
        </div>
        <div className="rede-apoio-page-stats">
          <div className="rede-apoio-stat">
            <div className="rede-apoio-stat-value">{MOCK_PROFISSIONAIS.length}</div>
            <div className="rede-apoio-stat-label">Profissionais</div>
          </div>
          <div className="rede-apoio-stat">
            <div className="rede-apoio-stat-value">{especialidadesCount}</div>
            <div className="rede-apoio-stat-label">Especialidades</div>
          </div>
        </div>
      </motion.div>

      {/* Actions */}
      <motion.div
        style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16, gap: 8 }}
        custom={1}
        variants={fadeUp}
      >
        <button
          onClick={() => router.push('/rede-apoio/encaminhamentos')}
          className="rede-apoio-btn-ghost"
        >
          <Users size={16} />
          Meus Encaminhamentos
        </button>
        <button
          onClick={() => router.push('/rede-apoio/cadastro')}
          className="rede-apoio-btn-primary"
        >
          <UserPlus size={16} />
          Cadastrar-se na Rede
        </button>
      </motion.div>

      {/* Top 3 por Especialidade */}
      <motion.div className="rede-apoio-top3-section" custom={2} variants={fadeUp}>
        <div className="rede-apoio-top3-header">
          <h2 className="rede-apoio-top3-title">
            <Trophy size={20} />
            Top 3 Especialistas
          </h2>
          <div className="rede-apoio-top3-tabs">
            {especialidadesDisponiveis.map((esp) => (
              <button
                key={esp}
                className={`rede-apoio-top3-tab ${top3EspAtual === esp ? 'rede-apoio-top3-tab-active' : ''}`}
                onClick={() => setTop3Especialidade(esp)}
              >
                {esp}
              </button>
            ))}
          </div>
        </div>

        <motion.div className="rede-apoio-top3-grid" variants={staggerContainer}>
          {top3Profissionais.map((prof, index) => {
            const avatarColor = getAvatarColor(prof.nome);
            const initials = getInitials(prof.nome);
            const rankColors = ['#F59E0B', '#94A3B8', '#CD7F32'];
            const rankLabels = ['1o', '2o', '3o'];
            const disponResumo = getDisponibilidadeResumo(prof.disponibilidade);

            return (
              <motion.div
                key={prof.id}
                className="rede-apoio-top3-card"
                custom={index}
                variants={fadeUp}
              >
                <div className="rede-apoio-top3-card-rank" style={{ background: rankColors[index] }}>
                  <Star size={12} fill="#fff" stroke="#fff" />
                  {rankLabels[index]}
                </div>
                <div className="rede-apoio-top3-card-avatar">
                  <div
                    className="rede-apoio-avatar rede-apoio-avatar-lg"
                    style={{ backgroundColor: avatarColor }}
                  >
                    <span className="rede-apoio-avatar-text">{initials}</span>
                  </div>
                </div>
                <h3 className="rede-apoio-top3-card-name">{prof.nome}</h3>
                <p className="rede-apoio-top3-card-crm">{prof.crm}</p>
                <div className="rede-apoio-top3-card-price">
                  {formatPreco(prof.preco_consulta)}
                  <span> / consulta</span>
                </div>
                <p className="rede-apoio-top3-card-disp">{disponResumo}</p>
                <div className="rede-apoio-top3-card-actions">
                  <button
                    type="button"
                    onClick={() => router.push(`/rede-apoio/profissional/${prof.id}`)}
                    className="rede-apoio-btn-outline rede-apoio-btn-sm"
                  >
                    Ver Perfil
                  </button>
                  <button
                    onClick={() => handleEncaminhar(prof)}
                    className="rede-apoio-btn-primary rede-apoio-btn-sm"
                  >
                    Encaminhar
                  </button>
                </div>
              </motion.div>
            );
          })}
          {top3Profissionais.length === 0 && (
            <div className="rede-apoio-empty" style={{ gridColumn: '1/-1', padding: '32px 24px' }}>
              <p>Nenhum profissional nesta especialidade</p>
            </div>
          )}
        </motion.div>
      </motion.div>

      {/* Filters */}
      <motion.div custom={3} variants={fadeUp}>
      <FilterBar
        searchTerm={searchTerm}
        onSearchChange={(v) => { setSearchTerm(v); setCurrentPage(1); }}
        selectedEspecialidade={selectedEspecialidade}
        onEspecialidadeChange={(v) => { setSelectedEspecialidade(v); setCurrentPage(1); }}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />
      </motion.div>

      {/* Grid */}
      {paginatedProfissionais.length > 0 ? (
        <>
          <motion.div className="rede-apoio-grid" variants={staggerContainer}>
            {paginatedProfissionais.map((prof, idx) => (
              <ProfessionalCard
                key={prof.id}
                profissional={prof}
                onEncaminhar={handleEncaminhar}
                index={idx}
              />
            ))}
          </motion.div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="rede-apoio-pagination">
              <button
                className="rede-apoio-pagination-btn"
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                Anterior
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  className={`rede-apoio-pagination-btn ${page === currentPage ? 'rede-apoio-pagination-btn-active' : ''}`}
                  onClick={() => handlePageChange(page)}
                >
                  {page}
                </button>
              ))}
              <button
                className="rede-apoio-pagination-btn"
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                Próximo
              </button>
              <span className="rede-apoio-pagination-info">
                {filteredProfissionais.length} profissional(is) encontrado(s)
              </span>
            </div>
          )}
        </>
      ) : (
        <div className="rede-apoio-empty">
          <SearchIcon size={48} className="rede-apoio-empty-icon" />
          <h3>Nenhum profissional encontrado</h3>
          <p>Tente ajustar os filtros de busca</p>
        </div>
      )}

      {/* Referral Modal */}
      {showReferralModal && selectedProfissional && (
        <ReferralModal
          profissional={selectedProfissional}
          onClose={() => { setShowReferralModal(false); setSelectedProfissional(null); }}
          onSuccess={handleReferralSuccess}
        />
      )}

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className="rede-apoio-toast"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
