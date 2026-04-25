'use client';

import { Bell } from 'lucide-react';
import { SettingCard } from '../ui/SettingCard';
import { SettingRow } from '../ui/SettingRow';
import { Toggle } from '../ui/Toggle';
import { InfoCallout } from '../ui/InfoCallout';
import { useNotificationPreferences, type NotificationKey } from '@/hooks/useNotificationPreferences';

interface RowDef {
  key: NotificationKey;
  label: string;
  hint: string;
}

const CONSULTAS: RowDef[] = [
  { key: 'nova_consulta', label: 'Nova consulta agendada', hint: 'Quando um paciente agendar ou quando você agendar uma nova' },
  { key: 'cancelamento_consulta', label: 'Cancelamento de consulta', hint: 'Avisa quando uma consulta for cancelada' },
  { key: 'lembrete_24h', label: 'Lembrete 24h antes', hint: 'Enviado ao paciente e para seu email no dia anterior' },
];

const PACIENTES: RowDef[] = [
  { key: 'novo_paciente', label: 'Novo paciente cadastrado', hint: 'Quando um novo paciente concluir o cadastro' },
  { key: 'anamnese_preenchida', label: 'Anamnese preenchida', hint: 'Quando o paciente completar a anamnese enviada' },
];

const SISTEMA: RowDef[] = [
  { key: 'resumo_semanal', label: 'Resumo semanal', hint: 'Todo domingo com estatísticas da sua semana' },
];

export function NotificacoesSection() {
  const { prefs, loading, toggle } = useNotificationPreferences();

  const renderRow = (row: RowDef) => (
    <SettingRow
      key={row.key}
      label={row.label}
      hint={row.hint}
      control={
        <Toggle
          checked={prefs[row.key]}
          loading={loading[row.key]}
          onChange={(next) => toggle(row.key, next)}
          ariaLabel={row.label}
        />
      }
    />
  );

  return (
    <>
      <SettingCard
        icon={Bell}
        title="Canais de notificação"
        description="Ajustes que valem para email, push do sistema e WhatsApp (quando conectado)"
        accent="notificacoes"
        custom={0}
      >
        <div className="cfg2-section__subheader">Consultas</div>
        {CONSULTAS.map(renderRow)}

        <div className="cfg2-section__subheader">Pacientes</div>
        {PACIENTES.map(renderRow)}

        <div className="cfg2-section__subheader">Sistema</div>
        {SISTEMA.map(renderRow)}
      </SettingCard>

      <InfoCallout>
        Alterações são salvas automaticamente. Para desativar todas de uma vez, acesse Aparência &rarr; Modo silencioso (em breve).
      </InfoCallout>
    </>
  );
}
