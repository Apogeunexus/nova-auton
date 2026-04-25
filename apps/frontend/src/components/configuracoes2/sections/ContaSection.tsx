'use client';

import { useEffect, useMemo, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { User, Loader2, CheckCircle2 } from 'lucide-react';
import { formatCPF, formatPhone, validateCPF, removeMask } from '@/lib/validations';
import type { MedicoProfile, UseMedicoProfileResult } from '@/hooks/useMedicoProfile';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { SettingCard } from '../ui/SettingCard';
import { AvatarUploadCard } from '../cards/AvatarUploadCard';
import { LogoUploadCard } from '../cards/LogoUploadCard';
import { Toast, type ToastMessage } from '../ui/Toast';
import { fadeUp } from '@/components/home2/motion';

interface ContaSectionProps {
  profile: MedicoProfile | null;
  loading: boolean;
  refresh: UseMedicoProfileResult['refresh'];
  setLocalProfile: UseMedicoProfileResult['setLocalProfile'];
}

interface ContaFormData {
  name: string;
  email: string;
  phone: string;
  specialty: string;
  crm: string;
  cpf: string;
  birth_date: string;
}

function profileToForm(p: MedicoProfile | null): ContaFormData {
  return {
    name: p?.name || '',
    email: p?.email || '',
    phone: p?.phone || '',
    specialty: p?.specialty || '',
    crm: p?.crm || '',
    cpf: p?.cpf || '',
    birth_date: p?.birth_date || '',
  };
}

export function ContaSection({ profile, loading, setLocalProfile }: ContaSectionProps) {
  const [form, setForm] = useState<ContaFormData>(profileToForm(profile));
  const [cpfError, setCpfError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setForm(profileToForm(profile));
  }, [profile?.id]);

  const baseline = useMemo(() => profileToForm(profile), [profile?.id]);
  const isDirty = useMemo(() => {
    return (Object.keys(form) as Array<keyof ContaFormData>).some((k) => form[k] !== baseline[k]);
  }, [form, baseline]);

  useUnsavedChangesGuard(isDirty);

  const handleChange = (field: keyof ContaFormData, rawValue: string) => {
    let value = rawValue;
    if (field === 'cpf') value = formatCPF(rawValue);
    if (field === 'phone') value = formatPhone(rawValue);
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === 'cpf') {
      const digits = removeMask(value);
      if (digits.length === 11 && !validateCPF(value)) setCpfError('CPF inválido');
      else setCpfError(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cpfError) {
      setToast({ kind: 'error', text: 'Corrija o CPF antes de salvar.' });
      return;
    }
    setSaving(true);
    try {
      // Mock delay para UX
      await new Promise((r) => setTimeout(r, 500));
      if (profile) {
        setLocalProfile({ ...profile, ...form, updated_at: new Date().toISOString() });
      }
      setJustSaved(true);
      setToast({ kind: 'success', text: 'Alterações salvas.' });
      setTimeout(() => setJustSaved(false), 2400);
    } catch (err: any) {
      setToast({ kind: 'error', text: err?.message || 'Falha ao salvar.' });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarPick = () => fileInputRef.current?.click();
  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const url = URL.createObjectURL(file);
      await new Promise((r) => setTimeout(r, 400));
      if (profile) setLocalProfile({ ...profile, profile_pic: url });
      setToast({ kind: 'success', text: 'Foto atualizada.' });
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleLogoUpload = async (file: File) => {
    setUploadingLogo(true);
    try {
      const url = URL.createObjectURL(file);
      await new Promise((r) => setTimeout(r, 400));
      if (profile) setLocalProfile({ ...profile, logo_url: url });
      setToast({ kind: 'success', text: 'Logo atualizado.' });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleLogoRemove = async () => {
    if (profile) setLocalProfile({ ...profile, logo_url: null });
    setToast({ kind: 'success', text: 'Logo removido.' });
  };

  return (
    <>
      <div className="cfg2-grid-8-4">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          <SettingCard
            icon={User}
            title="Dados pessoais"
            description="Essas informações aparecem no seu perfil profissional e em documentos gerados"
            accent="conta"
            custom={0}
          >
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="cad2-field__row">
                <div className="cad2-field">
                  <label className="cad2-field__label" htmlFor="cfg2-name">
                    Nome completo <em>*</em>
                  </label>
                  <input
                    id="cfg2-name"
                    className="cad2-input"
                    type="text"
                    value={form.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Dra. Ana Silva"
                    required
                    disabled={loading || saving}
                  />
                </div>
                <div className="cad2-field">
                  <label className="cad2-field__label" htmlFor="cfg2-email">Email</label>
                  <input
                    id="cfg2-email"
                    className="cad2-input"
                    type="email"
                    value={form.email}
                    readOnly
                    disabled
                  />
                  <span className="cad2-field__hint">Para alterar o email, contate o suporte.</span>
                </div>
              </div>

              <div className="cad2-field__row">
                <div className="cad2-field">
                  <label className="cad2-field__label" htmlFor="cfg2-phone">Telefone</label>
                  <input
                    id="cfg2-phone"
                    className="cad2-input"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="(11) 98765-4321"
                    disabled={loading || saving}
                  />
                </div>
                <div className="cad2-field">
                  <label className="cad2-field__label" htmlFor="cfg2-cpf">CPF</label>
                  <input
                    id="cfg2-cpf"
                    className={`cad2-input${cpfError ? ' is-invalid' : ''}`}
                    type="text"
                    value={form.cpf}
                    onChange={(e) => handleChange('cpf', e.target.value)}
                    placeholder="000.000.000-00"
                    maxLength={14}
                    disabled={loading || saving}
                  />
                  {cpfError && <span className="cad2-field__hint" style={{ color: 'var(--h2-danger)' }}>{cpfError}</span>}
                </div>
              </div>

              <div className="cad2-field__row">
                <div className="cad2-field">
                  <label className="cad2-field__label" htmlFor="cfg2-birth">Data de nascimento</label>
                  <input
                    id="cfg2-birth"
                    className="cad2-input"
                    type="date"
                    value={form.birth_date}
                    onChange={(e) => handleChange('birth_date', e.target.value)}
                    disabled={loading || saving}
                  />
                </div>
                <div className="cad2-field">
                  <label className="cad2-field__label" htmlFor="cfg2-specialty">Especialidade</label>
                  <input
                    id="cfg2-specialty"
                    className="cad2-input"
                    type="text"
                    value={form.specialty}
                    onChange={(e) => handleChange('specialty', e.target.value)}
                    placeholder="Cardiologia, Clínico Geral..."
                    disabled={loading || saving}
                  />
                </div>
              </div>

              <div className="cad2-field">
                <label className="cad2-field__label" htmlFor="cfg2-crm">CRM / Registro profissional</label>
                <input
                  id="cfg2-crm"
                  className="cad2-input"
                  type="text"
                  value={form.crm}
                  onChange={(e) => handleChange('crm', e.target.value)}
                  placeholder="12345-SP"
                  disabled={loading || saving}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem' }}>
                {justSaved && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="cfg2-feedback-chip cfg2-feedback-chip--success"
                  >
                    <CheckCircle2 size={14} />
                    Salvo
                  </motion.span>
                )}
                <button
                  type="submit"
                  className="cfg2-btn cfg2-btn--primary"
                  disabled={!isDirty || saving || loading || !!cpfError}
                >
                  {saving ? (
                    <>
                      <Loader2 size={14} className="animate-spin" style={{ animation: 'h2-rotate 1s linear infinite' }} />
                      Salvando...
                    </>
                  ) : (
                    'Salvar alterações'
                  )}
                </button>
              </div>
            </form>
          </SettingCard>
        </div>

        <motion.div variants={fadeUp} custom={1} style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          <AvatarUploadCard
            name={profile?.name}
            email={profile?.email}
            avatarUrl={profile?.profile_pic}
            onPick={handleAvatarPick}
            uploading={uploadingAvatar}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/jpg,image/webp"
            onChange={handleAvatarFile}
            style={{ display: 'none' }}
          />
          <LogoUploadCard
            logoUrl={profile?.logo_url}
            onUpload={handleLogoUpload}
            onRemove={profile?.logo_url ? handleLogoRemove : undefined}
            uploading={uploadingLogo}
          />
        </motion.div>
      </div>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
