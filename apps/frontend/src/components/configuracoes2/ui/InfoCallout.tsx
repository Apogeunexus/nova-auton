'use client';

import { Info, AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';

interface InfoCalloutProps {
  variant?: 'info' | 'warning';
  children: ReactNode;
}

export function InfoCallout({ variant = 'info', children }: InfoCalloutProps) {
  if (variant === 'warning') {
    return (
      <div className="cfg2-warning-callout">
        <span className="cfg2-warning-callout__icon" aria-hidden>
          <AlertTriangle size={16} />
        </span>
        <span>{children}</span>
      </div>
    );
  }
  return (
    <div className="cfg2-info-callout">
      <span className="cfg2-info-callout__icon" aria-hidden>
        <Info size={16} />
      </span>
      <span>{children}</span>
    </div>
  );
}
