'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { User, Mail, Phone, Stethoscope, CreditCard, Calendar, Hash, FileText, Smartphone, Upload, X, ImageIcon, Plug, Users, Check, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { AvatarUpload } from '@/components/shared/AvatarUpload';
import { formatCPF, formatPhone, validateCPF, removeMask } from '@/lib/validations';
import { supabase } from '@/lib/supabase';
import { TutorialPopup } from '@/components/dashboard/TutorialPopup';
import { CONFIGURACOES_STEPS } from '@/components/dashboard/tutorialSteps';
import './configuracoes.css';

interface MedicoData {
  id: string;
  name: string;
  email: string;
  phone?: string;
  specialty?: string;
  crm?: string;
  cpf?: string;
  birth_date?: string;
  profile_pic?: string | null;
  logo_url?: string | null;
  subscription_type?: 'FREE' | 'PRO' | 'ENTERPRISE';
  created_at: string;
  updated_at: string;
}

interface FormData {
  name: string;
  email: string;
  phone: string;
  specialty: string;
  crm: string;
  cpf: string;
  birth_date: string;
  subscription_type: 'FREE' | 'PRO' | 'ENTERPRISE';
}

export default function ConfiguracoesPage() {
  const [medico, setMedico] = useState<MedicoData | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    specialty: '',
    crm: '',
    cpf: '',
    birth_date: '',
    subscription_type: 'FREE'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [cpfError, setCpfError] = useState<string | null>(null);

  useEffect(() => {
    fetchMedicoData();
  }, []);

  const fetchMedicoData = async () => {
    try {
      setLoading(true);

      // Buscar usuário autenticado
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error('Usuário não autenticado');
      }

      // Buscar dados do médico
      const { data: medico, error: medicoError } = await supabase
        .from('medicos')
        .select('*')
        .eq('user_auth', user.id)
        .single();

      if (medicoError || !medico) {
        throw new Error('Erro ao carregar dados do médico');
      }

      setMedico(medico);

      // Buscar assinatura real da tabela assinaturas
      let subscriptionType: 'FREE' | 'PRO' | 'ENTERPRISE' = medico.subscription_type || 'FREE';
      try {
        const { data: assinatura } = await supabase
          .from('assinaturas')
          .select('assinatura_ativa, value, cycle')
          .eq('doctor_id', medico.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (assinatura?.assinatura_ativa) {
          // Determinar plano pelo valor ou ciclo
          subscriptionType = 'PRO';
        }
      } catch (e) {
        console.error('Erro ao buscar assinatura:', e);
      }

      // Preencher formulário com dados existentes e aplicar máscaras
      setFormData({
        name: medico.name || '',
        email: medico.email || '',
        phone: medico.phone ? formatPhone(medico.phone) : '',
        specialty: medico.specialty || '',
        crm: medico.crm || '',
        cpf: medico.cpf ? formatCPF(medico.cpf) : '',
        birth_date: medico.birth_date || '',
        subscription_type: subscriptionType
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    // Aplica máscaras específicas
    let formattedValue = value;

    if (name === 'phone') {
      formattedValue = formatPhone(value);
    } else if (name === 'cpf') {
      formattedValue = formatCPF(value);
      // Valida CPF em tempo real
      if (value.replace(/\D/g, '').length === 11) {
        if (!validateCPF(value)) {
          setCpfError('CPF inválido');
        } else {
          setCpfError(null);
        }
      } else {
        setCpfError(null);
      }
    }

    setFormData(prev => ({
      ...prev,
      [name]: formattedValue
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validações antes de enviar
    if (formData.cpf && !validateCPF(formData.cpf)) {
      setError('Por favor, insira um CPF válido.');
      setCpfError('CPF inválido');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      // Buscar usuário autenticado
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error('Usuário não autenticado');
      }

      // Remove máscaras antes de enviar para o banco
      const dataToSend = {
        ...formData,
        phone: removeMask(formData.phone),
        cpf: removeMask(formData.cpf),
        birth_date: formData.birth_date ? formData.birth_date : null,
      };

      // Atualizar dados do médico no Supabase
      const { data: updatedMedico, error: updateError } = await supabase
        .from('medicos')
        .update(dataToSend)
        .eq('user_auth', user.id)
        .select()
        .single();

      if (updateError || !updatedMedico) {
        throw new Error(updateError?.message || 'Erro ao atualizar dados');
      }

      setMedico(updatedMedico);
      setSuccess('Dados atualizados com sucesso!');

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar dados');
    } finally {
      setSaving(false);
    }
  };

  const formatSubscriptionType = (type: string) => {
    switch (type) {
      case 'FREE': return 'Gratuito';
      case 'PRO': return 'Profissional';
      case 'ENTERPRISE': return 'Empresarial';
      default: return type;
    }
  };

  if (loading) {
    return (
      <div className="configuracoes-container">
        <div className="configuracoes-header">
          <h1 className="configuracoes-title">Configurações</h1>
          <p className="configuracoes-subtitle">Gerenciando suas informações pessoais</p>
        </div>

        <div className="loading-indicator">
          <div className="loading-icon"></div>
          <span>Carregando dados...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="configuracoes-container">
      <div className="configuracoes-header">
        <h1 className="configuracoes-title">Configurações</h1>
        <p className="configuracoes-subtitle">Gerenciando suas informações pessoais</p>
      </div>

      <div className="consultation-form">
        <form onSubmit={handleSubmit} className="form-card">
          <div className="form-section-title" data-tutorial="info-pessoais">
            <User className="form-section-icon" />
            <span>Informações Pessoais</span>
          </div>

          {medico && (
            <div className="form-group" style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
              <AvatarUpload
                currentImageUrl={medico.profile_pic}
                onUploadComplete={(url) => {
                  setMedico(prev => prev ? { ...prev, profile_pic: url } : null);
                  setSuccess('Foto de perfil atualizada com sucesso!');
                  setTimeout(() => setSuccess(null), 3000);
                }}
                userId={medico.id}
                userType="medico"
                size="large"
              />
            </div>
          )}

          {/* Upload de Logo para Documentos */}
          {medico && (
            <div className="form-group" data-tutorial="logo-upload" style={{ marginBottom: '2rem' }}>
              <label className="form-label" style={{ marginBottom: 12 }}>
                <ImageIcon style={{ width: 16, height: 16, display: 'inline', marginRight: 8 }} />
                Logo para Documentos (Receitas/Prescrições)
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{
                  width: 160, height: 80, borderRadius: 10, border: '2px dashed #CBD5E1',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: medico.logo_url ? '#fff' : '#F8FAFC', overflow: 'hidden', position: 'relative', cursor: 'pointer',
                }}
                  onClick={() => (document.getElementById('logo-upload-input') as HTMLInputElement)?.click()}
                >
                  {medico.logo_url ? (
                    <img src={medico.logo_url} alt="Logo" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                  ) : (
                    <div style={{ textAlign: 'center', color: '#94A3B8' }}>
                      <Upload size={20} />
                      <div style={{ fontSize: 11, marginTop: 4 }}>Enviar logo</div>
                    </div>
                  )}
                </div>
                {medico.logo_url && (
                  <button
                    type="button"
                    onClick={async () => {
                      const { data: { user: u } } = await supabase.auth.getUser();
                      await supabase.from('medicos').update({ logo_url: null }).eq('user_auth', u?.id || '');
                      setMedico(prev => prev ? { ...prev, logo_url: null } : null);
                      setSuccess('Logo removida');
                      setTimeout(() => setSuccess(null), 3000);
                    }}
                    style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid #E2E8F0', background: '#fff', color: '#EF4444', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 4 }}
                  >
                    <X size={14} /> Remover
                  </button>
                )}
                <input
                  id="logo-upload-input"
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file || !medico) return;
                    try {
                      const fileExt = file.name.split('.').pop();
                      const fileName = `logo_${medico.id}_${Date.now()}.${fileExt}`;
                      const filePath = `logos/${fileName}`;
                      const { error: uploadError } = await supabase.storage.from('profile_pics').upload(filePath, file, { cacheControl: '3600', upsert: true });
                      if (uploadError) throw uploadError;
                      const { data: { publicUrl } } = supabase.storage.from('profile_pics').getPublicUrl(filePath);
                      const { data: { user: authUser } } = await supabase.auth.getUser();
                      await supabase.from('medicos').update({ logo_url: publicUrl }).eq('user_auth', authUser?.id || '');
                      setMedico(prev => prev ? { ...prev, logo_url: publicUrl } : null);
                      setSuccess('Logo atualizada com sucesso!');
                      setTimeout(() => setSuccess(null), 3000);
                    } catch (err: any) {
                      setError(err.message || 'Erro ao enviar logo');
                      setTimeout(() => setError(null), 5000);
                    }
                    e.target.value = '';
                  }}
                />
              </div>
              <p style={{ fontSize: 11, color: '#94A3B8', marginTop: 8 }}>Recomendado: imagem PNG ou JPG, fundo transparente, max 500KB</p>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="name" className="form-label">
              <User className="form-section-icon" style={{ width: '16px', height: '16px', display: 'inline', marginRight: '8px' }} />
              Nome Completo
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">
              <Mail className="form-section-icon" style={{ width: '16px', height: '16px', display: 'inline', marginRight: '8px' }} />
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone" className="form-label">
              <Phone className="form-section-icon" style={{ width: '16px', height: '16px', display: 'inline', marginRight: '8px' }} />
              Telefone
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              className="form-input"
              placeholder="(11) 99999-9999"
              maxLength={15}
            />
          </div>

          <div className="form-group">
            <label htmlFor="cpf" className="form-label">
              <FileText className="form-section-icon" style={{ width: '16px', height: '16px', display: 'inline', marginRight: '8px' }} />
              CPF
            </label>
            <input
              type="text"
              id="cpf"
              name="cpf"
              value={formData.cpf}
              onChange={handleInputChange}
              className={`form-input ${cpfError ? 'error' : ''}`}
              placeholder="000.000.000-00"
              maxLength={14}
            />
            {cpfError && (
              <div className="field-error" style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                {cpfError}
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="birth_date" className="form-label">
              <Calendar className="form-section-icon" style={{ width: '16px', height: '16px', display: 'inline', marginRight: '8px' }} />
              Data de Nascimento
            </label>
            <input
              type="date"
              id="birth_date"
              name="birth_date"
              value={formData.birth_date}
              onChange={handleInputChange}
              className="form-input"
            />
          </div>

          <div className="form-section-title" data-tutorial="info-profissionais" style={{ marginTop: '2rem' }}>
            <Stethoscope className="form-section-icon" />
            <span>Informações Profissionais</span>
          </div>

          <div className="form-group">
            <label htmlFor="specialty" className="form-label">
              <Stethoscope className="form-section-icon" style={{ width: '16px', height: '16px', display: 'inline', marginRight: '8px' }} />
              Especialidade
            </label>
            <input
              type="text"
              id="specialty"
              name="specialty"
              value={formData.specialty}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Ex: Clínico Geral, Cardiologia, etc."
            />
          </div>

          <div className="form-group">
            <label htmlFor="crm" className="form-label">
              <Hash className="form-section-icon" style={{ width: '16px', height: '16px', display: 'inline', marginRight: '8px' }} />
              Número de Registro do Profissional
            </label>
            <input
              type="text"
              id="crm"
              name="crm"
              value={formData.crm}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Ex: 12345-SP (opcional)"
            />
            <div className="form-helper-text" style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
              Campo opcional. Preencha apenas se você possuir um número de registro profissional.
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="subscription_type" className="form-label">
              <CreditCard className="form-section-icon" style={{ width: '16px', height: '16px', display: 'inline', marginRight: '8px' }} />
              Tipo de Assinatura
            </label>
            <select
              id="subscription_type"
              name="subscription_type"
              value={formData.subscription_type}
              onChange={handleInputChange}
              className="form-select"
              disabled
            >
              <option value="FREE">Gratuito</option>
              <option value="PRO">Profissional</option>
              <option value="ENTERPRISE">Empresarial</option>
            </select>
            <div className="form-helper-text">
              O tipo de assinatura não pode ser alterado aqui. Entre em contato com o suporte para alterações.
            </div>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {success && (
            <div className="success-message">
              {success}
            </div>
          )}

          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary btn-large"
              disabled={saving}
            >
              {saving ? (
                <>
                  <div className="loading-icon"></div>
                  Salvando...
                </>
              ) : (
                'Salvar Alterações'
              )}
            </button>
          </div>
        </form>
      </div>
      {/* Card Conexão WhatsApp */}
      <Link href="/conexao" data-tutorial="whatsapp-conexao" style={{ textDecoration: 'none', display: 'block', marginTop: 24 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 16,
          padding: '20px 24px', borderRadius: 12,
          background: 'var(--card-bg, #fff)', border: '1.5px solid var(--border-color, #E2E8F0)',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)', cursor: 'pointer',
          transition: 'all 0.2s',
        }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = '#1B4266'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(27,66,102,0.1)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-color, #E2E8F0)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'; }}
        >
          <div style={{
            width: 44, height: 44, borderRadius: 10,
            background: '#EBF3F6', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Smartphone size={22} style={{ color: '#1B4266' }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary, #0F172A)' }}>Conexão WhatsApp</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary, #64748B)' }}>Conecte seu dispositivo para envio de mensagens</div>
          </div>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary, #94A3B8)" strokeWidth="2"><path d="m9 18 6-6-6-6"/></svg>
        </div>
      </Link>

      {/* Card Integrações */}
      <IntegrationsCard />

      <TutorialPopup steps={CONFIGURACOES_STEPS} pageKey="configuracoes" showWelcome={false} />
    </div>
  );
}

/* ── Card de Integrações ── */
function IntegrationsCard() {
  const [comunidadeAtiva, setComunidadeAtiva] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const handleToggle = () => {
    if (comunidadeAtiva) {
      setComunidadeAtiva(false);
      return;
    }
    setShowLoginModal(true);
    setLoginEmail('');
    setLoginPassword('');
    setLoginError('');
    setAcceptedTerms(false);
  };

  const handleLoginSubmit = () => {
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setLoginError('Preencha email e senha.');
      return;
    }
    if (!acceptedTerms) {
      setLoginError('Aceite os termos para continuar.');
      return;
    }
    setLoginError('');
    setConnecting(true);
    setShowLoginModal(false);
    setTimeout(() => {
      setConnecting(false);
      setComunidadeAtiva(true);
    }, 2000);
  };

  return (
    <div style={{ marginTop: 24 }}>
      <div style={{
        padding: '24px', borderRadius: 12,
        background: 'var(--card-bg, #fff)', border: '1.5px solid var(--border-color, #E2E8F0)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8,
            background: '#EBF3F6', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Plug size={18} style={{ color: '#1B4266' }} />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary, #0F172A)' }}>
              Integrações
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary, #64748B)' }}>
              Conecte sua conta a serviços externos
            </div>
          </div>
        </div>

        {/* Comunidade Auton */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 14,
          padding: '16px 18px', borderRadius: 10,
          border: `1.5px solid ${comunidadeAtiva ? 'rgba(22,163,74,.3)' : 'var(--border-color, #E2E8F0)'}`,
          background: comunidadeAtiva ? 'rgba(22,163,74,.04)' : 'transparent',
          transition: 'all .25s',
        }}>
          <div style={{
            width: 44, height: 44, borderRadius: 10,
            background: comunidadeAtiva ? 'rgba(22,163,74,.1)' : '#F1F5F9',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background .25s',
          }}>
            <Users size={22} style={{ color: comunidadeAtiva ? '#16a34a' : '#64748b' }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary, #0F172A)' }}>
                Comunidade Auton
              </span>
              {comunidadeAtiva && (
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 3,
                  padding: '2px 8px', borderRadius: 100,
                  background: 'rgba(22,163,74,.1)', color: '#16a34a',
                  fontSize: 10, fontWeight: 700,
                }}>
                  <Check size={10} /> Conectada
                </span>
              )}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary, #64748B)', marginTop: 2, lineHeight: 1.4 }}>
              Compartilhe casos clínicos anonimizados e participe de discussões com outros profissionais da plataforma.
            </div>
          </div>
          <button
            onClick={handleToggle}
            disabled={connecting}
            style={{
              padding: '8px 16px', borderRadius: 8,
              border: comunidadeAtiva ? '1px solid #dc2626' : '1px solid var(--border-color, #E2E8F0)',
              background: comunidadeAtiva ? '#fff' : '#1e3a5f',
              color: comunidadeAtiva ? '#dc2626' : '#fff',
              fontSize: 12.5, fontWeight: 600, cursor: connecting ? 'wait' : 'pointer',
              transition: 'all .2s', whiteSpace: 'nowrap',
              display: 'inline-flex', alignItems: 'center', gap: 6,
              fontFamily: 'inherit',
            }}
          >
            {connecting ? (
              <>
                <div style={{
                  width: 12, height: 12, border: '2px solid rgba(255,255,255,.3)',
                  borderTopColor: '#fff', borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                }} />
                Conectando...
              </>
            ) : comunidadeAtiva ? (
              'Desconectar'
            ) : (
              <>
                <ExternalLink size={13} /> Ativar integração
              </>
            )}
          </button>
        </div>

        {comunidadeAtiva && (
          <div style={{
            marginTop: 12, padding: '10px 14px', borderRadius: 8,
            background: '#f8fafc', fontSize: 12, color: '#64748b', lineHeight: 1.5,
          }}>
            Sua conta está integrada. Você pode compartilhar casos clínicos diretamente das consultas usando o botão <strong>"Comunidade"</strong> na tela de detalhes da consulta.
          </div>
        )}
      </div>

      {/* Modal login comunidade */}
      {showLoginModal && typeof document !== 'undefined' && createPortal(
        <div
          onClick={() => setShowLoginModal(false)}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(15,23,42,.5)', backdropFilter: 'blur(3px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 10100, padding: 24,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff', borderRadius: 16, width: '100%', maxWidth: 420,
              boxShadow: '0 24px 64px rgba(0,0,0,.25)', overflow: 'hidden',
            }}
          >
            <div style={{ padding: '24px 24px 0', textAlign: 'center' }}>
              <div style={{
                width: 52, height: 52, borderRadius: '50%', margin: '0 auto 14px',
                background: 'rgba(30,58,95,.08)', color: '#1e3a5f',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Users size={24} />
              </div>
              <h3 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 700, color: '#0f172a' }}>
                Conectar à Comunidade Auton
              </h3>
              <p style={{ margin: 0, fontSize: 13, color: '#64748b', lineHeight: 1.5 }}>
                Faça login com sua conta da comunidade para vincular.
              </p>
            </div>

            <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 5 }}>
                  Email da Comunidade
                </label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="seu@email.com"
                  style={{
                    width: '100%', padding: '10px 12px', border: '1.5px solid #d1d5db',
                    borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box',
                    background: '#fff', color: '#0f172a',
                  }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#1e3a5f'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 5 }}>
                  Senha
                </label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%', padding: '10px 12px', border: '1.5px solid #d1d5db',
                    borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box',
                    background: '#fff', color: '#0f172a',
                  }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#1e3a5f'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#d1d5db'; }}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleLoginSubmit(); }}
                />
              </div>

              <label style={{
                display: 'flex', alignItems: 'flex-start', gap: 8,
                cursor: 'pointer', fontSize: 12.5, color: '#334155', lineHeight: 1.45,
                padding: '10px 12px', borderRadius: 8,
                border: `1px solid ${acceptedTerms ? '#1e3a5f' : '#e5e7eb'}`,
                background: acceptedTerms ? 'rgba(30,58,95,.04)' : 'transparent',
                transition: 'all .15s',
              }}>
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  style={{ marginTop: 2, accentColor: '#1e3a5f', width: 15, height: 15, flexShrink: 0 }}
                />
                <span>
                  Autorizo a vinculação da minha conta Auton Health com a Comunidade Auton.
                  Dados de casos clínicos compartilhados serão <strong>anonimizados</strong> automaticamente.
                </span>
              </label>

              {loginError && (
                <div style={{ fontSize: 12, color: '#dc2626', padding: '4px 0' }}>
                  {loginError}
                </div>
              )}
            </div>

            <div style={{
              display: 'flex', gap: 8, padding: '0 24px 22px', justifyContent: 'center',
            }}>
              <button
                onClick={() => setShowLoginModal(false)}
                style={{
                  flex: 1, padding: '10px 16px', borderRadius: 8,
                  border: '1px solid #e5e7eb', background: '#fff', color: '#334155',
                  fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                }}
              >
                Cancelar
              </button>
              <button
                onClick={handleLoginSubmit}
                disabled={!loginEmail.trim() || !loginPassword.trim() || !acceptedTerms}
                style={{
                  flex: 1, padding: '10px 16px', borderRadius: 8, border: 'none',
                  background: loginEmail.trim() && loginPassword.trim() && acceptedTerms ? '#1e3a5f' : '#e5e7eb',
                  color: loginEmail.trim() && loginPassword.trim() && acceptedTerms ? '#fff' : '#9ca3af',
                  fontSize: 13, fontWeight: 600,
                  cursor: loginEmail.trim() && loginPassword.trim() && acceptedTerms ? 'pointer' : 'not-allowed',
                  transition: 'all .2s', fontFamily: 'inherit',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                }}
              >
                <ExternalLink size={13} /> Conectar
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
