'use client';

import { Zap, CalendarClock } from 'lucide-react';
import { motion } from 'framer-motion';
import { staggerContainer } from '@/components/home2/motion';
import { ChoiceCard } from '../cards/ChoiceCard';
import type { ConsultaType } from '@/hooks/useNovaConsultaWizard';

interface TypeStepProps {
  value: ConsultaType | null;
  onChange: (t: ConsultaType) => void;
}

export function TypeStep({ value, onChange }: TypeStepProps) {
  return (
    <>
      <div className="nc2-step__header">
        <span className="nc2-step__kicker">Etapa 1 · Tipo</span>
        <h2 className="nc2-step__title">Como você quer iniciar a consulta?</h2>
        <p className="nc2-step__subtitle">
          Escolha entre começar agora com um paciente presente ou agendar para um horário futuro.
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
          icon={Zap}
          kicker="Instantânea"
          title="Iniciar agora"
          description="Cria uma consulta e abre a sala imediatamente — ideal para pacientes presentes ou já conectados."
          features={['Vídeo chamada', 'Presencial', 'Transcrição ao vivo']}
          variant="accent"
          selected={value === 'instantanea'}
          onSelect={() => onChange('instantanea')}
        />
        <ChoiceCard
          index={1}
          icon={CalendarClock}
          kicker="Agendamento"
          title="Agendar para depois"
          description="Marca uma consulta futura e envia o link ao paciente. Sincroniza com Google Calendar."
          features={['Data e hora', 'WhatsApp link', 'Google Calendar']}
          variant="action"
          selected={value === 'agendamento'}
          onSelect={() => onChange('agendamento')}
        />
      </motion.div>
    </>
  );
}
