'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Lock, KeyRound, Monitor, CheckCircle2 } from 'lucide-react';
import { SettingCard } from '../ui/SettingCard';
import { SettingRow } from '../ui/SettingRow';
import { ChangePasswordModal } from '../modals/ChangePasswordModal';
import { Toast, type ToastMessage } from '../ui/Toast';
import { fadeUp } from '@/components/home2/motion';

export function SegurancaSection() {
  const [pwdModalOpen, setPwdModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [lastChanged, setLastChanged] = useState<string | null>(null);

  const handleSavePassword = async (current: string, next: string): Promise<{ success: boolean; error?: string }> => {
    // Mock: valida "senha atual" não-vazia e nova tem 8+ chars
    await new Promise((r) => setTimeout(r, 700));
    if (current.length < 4) {
      return { success: false, error: 'Senha atual incorreta' };
    }
    setLastChanged(new Date().toLocaleString('pt-BR'));
    setToast({ kind: 'success', text: 'Senha alterada com sucesso.' });
    return { success: true };
  };

  return (
    <>
      <div className="cfg2-grid-8-4">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          <SettingCard
            icon={Lock}
            title="Senha"
            description="Atualize sua senha periodicamente e nunca a reutilize em outros sites"
            accent="seguranca"
            custom={0}
          >
            <SettingRow
              label="Senha de acesso"
              hint={lastChanged ? `Última alteração: ${lastChanged}` : 'Última alteração: há 3 meses'}
              control={
                <button
                  type="button"
                  className="cfg2-btn cfg2-btn--ghost cfg2-btn--sm"
                  onClick={() => setPwdModalOpen(true)}
                >
                  Alterar senha
                </button>
              }
            />
            {lastChanged && (
              <div className="cfg2-feedback-chip cfg2-feedback-chip--success" style={{ alignSelf: 'flex-start', marginTop: 6 }}>
                <CheckCircle2 size={14} />
                Atualizada agora
              </div>
            )}
          </SettingCard>

          <SettingCard
            icon={KeyRound}
            title="Autenticação em dois fatores"
            description="Adicione uma camada extra de segurança ao seu login"
            accent="seguranca"
            soon
            custom={1}
          >
            <SettingRow
              label="Ativar 2FA via app autenticador"
              hint="Google Authenticator, Authy, 1Password — disponível em breve"
              control={
                <button type="button" className="cfg2-btn cfg2-btn--ghost cfg2-btn--sm" disabled>
                  Em breve
                </button>
              }
              disabled
            />
          </SettingCard>

          <SettingCard
            icon={Monitor}
            title="Sessões ativas"
            description="Gerencie dispositivos logados na sua conta"
            accent="seguranca"
            soon
            custom={2}
          >
            <SettingRow
              label="Listar e encerrar sessões"
              hint="Ver dispositivos conectados — disponível em breve"
              control={
                <button type="button" className="cfg2-btn cfg2-btn--ghost cfg2-btn--sm" disabled>
                  Em breve
                </button>
              }
              disabled
            />
          </SettingCard>
        </div>

        <motion.div variants={fadeUp} custom={1}>
          <div className="cfg2-section" style={{ padding: '1.25rem 1.375rem' }}>
            <div className="cfg2-section__head" style={{ marginBottom: 8 }}>
              <span className="cfg2-section__icon cfg2-section-kicker__dot" style={{
                background: 'rgba(255,100,24,0.12)', color: 'var(--h2-accent)',
                width: 36, height: 36, borderRadius: 11,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              }} aria-hidden>
                <ShieldCheck size={16} />
              </span>
              <div className="cfg2-section__title-group">
                <h3 className="cfg2-section__title" style={{ fontSize: '0.9375rem' }}>Dicas de segurança</h3>
              </div>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              <li style={{ fontSize: '0.8125rem', color: 'var(--h2-text-secondary)', lineHeight: 1.5 }}>
                💡 Use <strong>12+ caracteres</strong> com letras, números e símbolos
              </li>
              <li style={{ fontSize: '0.8125rem', color: 'var(--h2-text-secondary)', lineHeight: 1.5 }}>
                💡 <strong>Nunca reuse</strong> a mesma senha em outros sites
              </li>
              <li style={{ fontSize: '0.8125rem', color: 'var(--h2-text-secondary)', lineHeight: 1.5 }}>
                💡 Guarde em um <strong>gerenciador de senhas</strong> (1Password, Bitwarden)
              </li>
              <li style={{ fontSize: '0.8125rem', color: 'var(--h2-text-secondary)', lineHeight: 1.5 }}>
                💡 Troque a senha ao menos a cada <strong>6 meses</strong>
              </li>
            </ul>
          </div>
        </motion.div>
      </div>

      <ChangePasswordModal
        open={pwdModalOpen}
        onClose={() => setPwdModalOpen(false)}
        onSave={handleSavePassword}
      />
      <Toast message={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
