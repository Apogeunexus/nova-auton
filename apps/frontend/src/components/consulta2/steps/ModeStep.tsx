'use client';

import { Video, Mic } from 'lucide-react';
import { motion } from 'framer-motion';
import { staggerContainer } from '@/components/home2/motion';
import { ChoiceCard } from '../cards/ChoiceCard';
import type { ConsultaMode, ConsultaType } from '@/hooks/useNovaConsultaWizard';

interface ModeStepProps {
  type: ConsultaType | null;
  value: ConsultaMode | null;
  onChange: (m: ConsultaMode) => void;
}

export function ModeStep({ type, value, onChange }: ModeStepProps) {
  const isAgenda = type === 'agendamento';
  return (
    <>
      <div className="nc2-step__header">
        <span className="nc2-step__kicker">
          Etapa 2 · {isAgenda ? 'Modalidade do agendamento' : 'Modalidade'}
        </span>
        <h2 className="nc2-step__title">
          {isAgenda ? 'Como a consulta vai acontecer?' : 'Como vai ser a consulta?'}
        </h2>
        <p className="nc2-step__subtitle">
          {isAgenda
            ? 'Define se o paciente entra por link de vídeo ou comparece ao consultório.'
            : 'Escolha vídeo chamada para atendimento remoto ou modo presencial para consultório físico com transcrição de áudio.'}
        </p>
      </div>

      <motion.div
        className="nc2-choice-grid"
        variants={staggerContainer}
        initial="hidden"
        animate="show"
      >
        <ChoiceCard
          index={0}
          icon={Video}
          kicker="Online"
          title="Via vídeo chamada"
          description="Sala com vídeo e áudio. Inclui transcrição ao vivo e gravação com consentimento."
          features={['Vídeo HD', 'Transcrição', 'Gravação', 'Sugestões AI']}
          variant="action"
          selected={value === 'online'}
          onSelect={() => onChange('online')}
        />
        <ChoiceCard
          index={1}
          icon={Mic}
          kicker="Presencial"
          title="No consultório"
          description="Captura de áudio com microfone único ou duplo (profissional + paciente) com diarização automática."
          features={['Single-mic', 'Dual-mic', 'Transcrição', 'Gravação']}
          variant="accent"
          selected={value === 'presencial'}
          onSelect={() => onChange('presencial')}
        />
      </motion.div>
    </>
  );
}
