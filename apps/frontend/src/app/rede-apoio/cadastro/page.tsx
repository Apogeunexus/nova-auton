'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Stethoscope } from 'lucide-react';
import Link from 'next/link';
import { ESPECIALIDADES } from '@/lib/specialties';
import { Disponibilidade } from '@/lib/mock-rede-apoio';
import { AvailabilitySchedule } from '@/components/rede-apoio/AvailabilitySchedule';
import '../rede-apoio.css';

export default function CadastroRedeApoioPage() {
  const router = useRouter();
  const [especialidade, setEspecialidade] = useState('');
  const [preco, setPreco] = useState('');
  const [descricao, setDescricao] = useState('');
  const [disponibilidade, setDisponibilidade] = useState<Disponibilidade[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  function validate(): boolean {
    const newErrors: Record<string, string> = {};

    if (!especialidade) {
      newErrors.especialidade = 'Selecione uma especialidade';
    }
    if (!preco || parseFloat(preco) <= 0) {
      newErrors.preco = 'Informe um valor válido';
    }
    if (!descricao.trim() || descricao.trim().length < 20) {
      newErrors.descricao = 'Descrição deve ter pelo menos 20 caracteres';
    }
    if (disponibilidade.length === 0) {
      newErrors.disponibilidade = 'Adicione pelo menos um horário de disponibilidade';
    }

    // Validate time slots
    const invalidSlots = disponibilidade.filter((s) => s.hora_fim <= s.hora_inicio);
    if (invalidSlots.length > 0) {
      newErrors.disponibilidade = 'Horário final deve ser maior que o inicial em todos os slots';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validate()) return;

    // Simula sucesso
    setToast('Perfil cadastrado com sucesso na Rede de Apoio!');
    setTimeout(() => {
      setToast(null);
      router.push('/rede-apoio');
    }, 2000);
  }

  function handlePrecoChange(value: string) {
    // Allow only numbers and decimal
    const cleaned = value.replace(/[^0-9.,]/g, '').replace(',', '.');
    setPreco(cleaned);
    setErrors((prev) => ({ ...prev, preco: '' }));
  }

  return (
    <div style={{ padding: '24px' }}>
      <Link href="/rede-apoio" className="rede-apoio-back-link">
        <ArrowLeft size={18} />
        Voltar para Rede de Apoio
      </Link>

      {/* Header */}
      <div className="rede-apoio-page-header" style={{ marginBottom: 32 }}>
        <div>
          <h1 className="rede-apoio-page-title">
            <Stethoscope size={28} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 10 }} />
            Cadastro na Rede de Apoio
          </h1>
          <p className="rede-apoio-page-subtitle">
            Registre-se como profissional disponível para receber encaminhamentos
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="rede-apoio-form">
        <h3 className="rede-apoio-form-title">Informações Profissionais</h3>

        <div className="rede-apoio-form-row">
          <div className="rede-apoio-field">
            <label className="rede-apoio-label rede-apoio-label-required">Especialidade</label>
            <select
              className="rede-apoio-select"
              value={especialidade}
              onChange={(e) => {
                setEspecialidade(e.target.value);
                setErrors((prev) => ({ ...prev, especialidade: '' }));
              }}
            >
              <option value="">Selecione...</option>
              {ESPECIALIDADES.map((esp) => (
                <option key={esp} value={esp}>
                  {esp}
                </option>
              ))}
            </select>
            {errors.especialidade && <span className="rede-apoio-field-error">{errors.especialidade}</span>}
          </div>

          <div className="rede-apoio-field">
            <label className="rede-apoio-label rede-apoio-label-required">Valor da Consulta (R$)</label>
            <div style={{ position: 'relative' }}>
              <span style={{
                position: 'absolute',
                left: 14,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)',
                fontSize: '0.875rem',
                fontWeight: 600,
              }}>
                R$
              </span>
              <input
                type="text"
                className="rede-apoio-input"
                style={{ paddingLeft: 42, width: '100%' }}
                placeholder="0.00"
                value={preco}
                onChange={(e) => handlePrecoChange(e.target.value)}
              />
            </div>
            {errors.preco && <span className="rede-apoio-field-error">{errors.preco}</span>}
          </div>
        </div>

        <div className="rede-apoio-field">
          <label className="rede-apoio-label rede-apoio-label-required">Descrição Profissional</label>
          <textarea
            className="rede-apoio-textarea"
            placeholder="Descreva sua experiência, áreas de atuação, abordagem terapêutica, formação relevante..."
            value={descricao}
            onChange={(e) => {
              setDescricao(e.target.value);
              setErrors((prev) => ({ ...prev, descricao: '' }));
            }}
            rows={4}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            {errors.descricao && <span className="rede-apoio-field-error">{errors.descricao}</span>}
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginLeft: 'auto' }}>
              {descricao.length} caracteres
            </span>
          </div>
        </div>

        <div className="rede-apoio-field">
          <label className="rede-apoio-label rede-apoio-label-required">
            Agenda de Disponibilidade
          </label>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0 0 12px' }}>
            Defina os dias e horários em que você está disponível para consultas
          </p>
          <AvailabilitySchedule
            value={disponibilidade}
            onChange={setDisponibilidade}
          />
          {errors.disponibilidade && <span className="rede-apoio-field-error">{errors.disponibilidade}</span>}
        </div>

        <div className="rede-apoio-form-actions">
          <Link href="/rede-apoio" className="rede-apoio-btn-ghost">
            Cancelar
          </Link>
          <button type="submit" className="rede-apoio-btn-primary">
            <Save size={16} />
            Salvar Cadastro
          </button>
        </div>
      </form>

      {toast && <div className="rede-apoio-toast">{toast}</div>}
    </div>
  );
}
