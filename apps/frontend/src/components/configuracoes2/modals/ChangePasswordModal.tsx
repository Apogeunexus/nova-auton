'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, X, Eye, EyeOff, Loader2 } from 'lucide-react';
import { heroScaleIn } from '@/components/home2/motion';

interface ChangePasswordModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (current: string, next: string) => Promise<{ success: boolean; error?: string }>;
}

function computeStrength(pwd: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
  if (/\d/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const labels = ['Fraca', 'Fraca', 'Média', 'Boa', 'Forte', 'Forte'];
  const colors = ['#ef4444', '#ef4444', '#f59e0b', '#facc15', '#10b981', '#10b981'];
  return { score, label: labels[score] || 'Fraca', color: colors[score] || '#ef4444' };
}

export function ChangePasswordModal({ open, onClose, onSave }: ChangePasswordModalProps) {
  const [mounted, setMounted] = useState(false);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    setCurrent(''); setNext(''); setConfirm('');
    setShowCurrent(false); setShowNext(false);
    setError(null); setLoading(false);
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape' && !loading) onClose(); };
    document.addEventListener('keydown', handler);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!mounted || typeof document === 'undefined') return null;

  const strength = computeStrength(next);
  const canSubmit =
    current.length > 0 &&
    next.length >= 8 &&
    confirm === next &&
    !loading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError(null);
    setLoading(true);
    const res = await onSave(current, next);
    setLoading(false);
    if (res.success) {
      onClose();
    } else {
      setError(res.error || 'Não foi possível alterar a senha.');
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="cfg2-modal-overlay"
          onClick={(e) => e.target === e.currentTarget && !loading && onClose()}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.form
            className="cfg2-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cfg2-pwd-title"
            variants={heroScaleIn}
            initial="hidden" animate="show"
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
            onSubmit={handleSubmit}
          >
            <div className="cfg2-modal__head">
              <span className="cfg2-modal__icon cfg2-modal__icon--primary" aria-hidden>
                <Lock size={18} />
              </span>
              <div className="cfg2-modal__title-group">
                <h2 className="cfg2-modal__title" id="cfg2-pwd-title">Alterar senha</h2>
                <p className="cfg2-modal__desc">Escolha uma senha forte, com pelo menos 8 caracteres</p>
              </div>
              <button type="button" className="cfg2-modal__close" onClick={onClose} aria-label="Fechar" disabled={loading}>
                <X size={18} />
              </button>
            </div>

            <div className="cfg2-modal__body">
              <div className="cad2-field">
                <label className="cad2-field__label" htmlFor="cfg2-pwd-current">Senha atual</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="cfg2-pwd-current"
                    className="cad2-input"
                    type={showCurrent ? 'text' : 'password'}
                    value={current}
                    onChange={(e) => setCurrent(e.target.value)}
                    style={{ paddingRight: 40 }}
                    disabled={loading}
                    autoFocus
                  />
                  <button type="button" onClick={() => setShowCurrent((v) => !v)}
                    style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                             background: 'transparent', border: 0, cursor: 'pointer', color: 'var(--h2-text-muted)', padding: 4 }}
                    aria-label={showCurrent ? 'Ocultar senha' : 'Mostrar senha'}>
                    {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="cad2-field">
                <label className="cad2-field__label" htmlFor="cfg2-pwd-new">Nova senha</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="cfg2-pwd-new"
                    className="cad2-input"
                    type={showNext ? 'text' : 'password'}
                    value={next}
                    onChange={(e) => setNext(e.target.value)}
                    style={{ paddingRight: 40 }}
                    disabled={loading}
                    minLength={8}
                  />
                  <button type="button" onClick={() => setShowNext((v) => !v)}
                    style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                             background: 'transparent', border: 0, cursor: 'pointer', color: 'var(--h2-text-muted)', padding: 4 }}
                    aria-label={showNext ? 'Ocultar senha' : 'Mostrar senha'}>
                    {showNext ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {next && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                    <div style={{ flex: 1, height: 4, borderRadius: 2, background: 'var(--h2-border)' }}>
                      <div style={{ width: `${(strength.score / 5) * 100}%`, height: '100%', background: strength.color, borderRadius: 2, transition: 'width .2s' }} />
                    </div>
                    <span style={{ fontSize: '.75rem', fontWeight: 600, color: strength.color }}>{strength.label}</span>
                  </div>
                )}
              </div>

              <div className="cad2-field">
                <label className="cad2-field__label" htmlFor="cfg2-pwd-confirm">Confirmar nova senha</label>
                <input
                  id="cfg2-pwd-confirm"
                  className={`cad2-input${confirm && confirm !== next ? ' is-invalid' : ''}`}
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  disabled={loading}
                />
                {confirm && confirm !== next && (
                  <span className="cad2-field__hint" style={{ color: 'var(--h2-danger)' }}>As senhas não coincidem</span>
                )}
              </div>

              {error && (
                <div className="cfg2-feedback-chip cfg2-feedback-chip--error" style={{ alignSelf: 'flex-start' }}>
                  {error}
                </div>
              )}
            </div>

            <div className="cfg2-modal__foot">
              <button type="button" className="cfg2-btn cfg2-btn--ghost" onClick={onClose} disabled={loading}>
                Cancelar
              </button>
              <button type="submit" className="cfg2-btn cfg2-btn--primary" disabled={!canSubmit}>
                {loading && <Loader2 size={14} style={{ animation: 'h2-rotate 1s linear infinite' }} />}
                Atualizar senha
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
