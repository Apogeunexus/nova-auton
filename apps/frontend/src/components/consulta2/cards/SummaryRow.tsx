'use client';

interface SummaryRowProps {
  label: string;
  value: React.ReactNode;
  onEdit?: () => void;
  editLabel?: string;
}

export function SummaryRow({ label, value, onEdit, editLabel = 'Editar' }: SummaryRowProps) {
  return (
    <div className="nc2-summary-row">
      <span className="nc2-summary-row__label">{label}</span>
      <div className="nc2-summary-row__value">{value}</div>
      {onEdit ? (
        <button type="button" className="nc2-summary-row__edit" onClick={onEdit}>
          {editLabel}
        </button>
      ) : null}
    </div>
  );
}
