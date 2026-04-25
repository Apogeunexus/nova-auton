'use client';

type Status = 'connected' | 'disconnected' | 'pending' | 'soon';

const LABELS: Record<Status, string> = {
  connected: 'Conectado',
  disconnected: 'Desconectado',
  pending: 'Pendente',
  soon: 'Em breve',
};

interface StatusBadgeProps {
  status: Status;
  label?: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  return (
    <span className={`cfg2-status-badge is-${status}`}>
      {label ?? LABELS[status]}
    </span>
  );
}
