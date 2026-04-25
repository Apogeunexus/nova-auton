'use client';

import { useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Send, MapPin, Clock } from 'lucide-react';
import { SpecialtyBadge } from '@/components/rede-apoio/SpecialtyBadge';
import { AvailabilitySchedule } from '@/components/rede-apoio/AvailabilitySchedule';
import { ReferralModal } from '@/components/rede-apoio/ReferralModal';
import {
  MOCK_PROFISSIONAIS,
  getAvatarColor,
  getInitials,
  formatPreco,
} from '@/lib/mock-rede-apoio';
import '../../rede-apoio.css';

export default function ProfissionalProfileContent() {
  const params = useParams();
  const router = useRouter();
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const profissionalId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const profissional = useMemo(
    () => MOCK_PROFISSIONAIS.find((p) => p.id === profissionalId),
    [profissionalId]
  );

  if (!profissional) {
    return (
      <div style={{ padding: 24 }}>
        <Link href="/rede-apoio" className="rede-apoio-back-link">
          <ArrowLeft size={18} />
          Voltar para Rede de Apoio
        </Link>
        <div className="rede-apoio-empty">
          <h3>Profissional não encontrado</h3>
          <p>O profissional solicitado não existe ou foi removido da rede.</p>
        </div>
      </div>
    );
  }

  const avatarColor = getAvatarColor(profissional.nome);
  const initials = getInitials(profissional.nome);

  function handleReferralSuccess() {
    setShowReferralModal(false);
    setToast('Encaminhamento realizado com sucesso!');
    setTimeout(() => setToast(null), 3000);
  }

  return (
    <div style={{ padding: 24 }}>
      <Link href="/rede-apoio" className="rede-apoio-back-link">
        <ArrowLeft size={18} />
        Voltar para Rede de Apoio
      </Link>

      <div className="rede-apoio-profile">
        {/* Main Content */}
        <div className="rede-apoio-profile-main">
          {/* Profile Header */}
          <div className="rede-apoio-profile-header">
            <div
              className="rede-apoio-avatar rede-apoio-avatar-lg"
              style={{ backgroundColor: avatarColor }}
            >
              <span className="rede-apoio-avatar-text">{initials}</span>
            </div>
            <div className="rede-apoio-profile-info">
              <h1>{profissional.nome}</h1>
              <p style={{ marginBottom: 4 }}>{profissional.crm}</p>
              <SpecialtyBadge especialidade={profissional.especialidade} />
            </div>
          </div>

          {/* Bio */}
          <div className="rede-apoio-profile-section">
            <h2>Sobre o Profissional</h2>
            <p className="rede-apoio-profile-bio">{profissional.descricao}</p>
          </div>

          {/* Availability Schedule */}
          <div className="rede-apoio-profile-section">
            <h2>
              <Clock size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 8 }} />
              Agenda de Disponibilidade
            </h2>
            <AvailabilitySchedule
              value={profissional.disponibilidade}
              onChange={() => {}}
              readOnly
            />
          </div>
        </div>

        {/* Sidebar - Price Card */}
        <div>
          <div className="rede-apoio-price-card">
            <div>
              <div className="rede-apoio-price-value">
                {formatPreco(profissional.preco_consulta)}
              </div>
              <div className="rede-apoio-price-label">por consulta</div>
            </div>

            <button
              onClick={() => setShowReferralModal(true)}
              className="rede-apoio-btn-primary"
              style={{ width: '100%' }}
            >
              <Send size={16} />
              Encaminhar Paciente
            </button>

            <div style={{
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
              textAlign: 'center',
              lineHeight: 1.5,
            }}>
              Ao encaminhar, o profissional receberá uma notificação com os dados do paciente e o motivo clínico.
            </div>
          </div>
        </div>
      </div>

      {/* Referral Modal */}
      {showReferralModal && (
        <ReferralModal
          profissional={profissional}
          onClose={() => setShowReferralModal(false)}
          onSuccess={handleReferralSuccess}
        />
      )}

      {toast && <div className="rede-apoio-toast">{toast}</div>}
    </div>
  );
}
