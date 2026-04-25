'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Mic } from 'lucide-react';

interface MicRowProps {
  label: string;
  level: number; // 0–100
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/**
 * Linha de microfone com picker de device — usada dentro do card do Paciente
 * no modo presencial. Cada linha é stackable vertically.
 */
export function MicRow({ label, level, selectedId, onSelect }: MicRowProps) {
  const [open, setOpen] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      try {
        const list = await navigator.mediaDevices.enumerateDevices();
        if (cancelled) return;
        const mics = list.filter((d) => d.kind === 'audioinput');
        setDevices(mics);
        if (!selectedId && mics[0]) onSelect(mics[0].deviceId);
      } catch {
        /* permissão ausente */
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    const t = setTimeout(() => document.addEventListener('mousedown', onClick), 0);
    return () => {
      document.removeEventListener('keydown', onKey);
      clearTimeout(t);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  const currentLabel =
    devices.find((d) => d.deviceId === selectedId)?.label || 'Selecionar microfone';

  return (
    <div ref={rootRef} className="nc2-mic-row">
      <div className="nc2-mic-row__head">
        <span className="nc2-mic-row__kicker">
          <Mic size={11} /> {label}
        </span>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="nc2-mic-row__picker"
          aria-haspopup="listbox"
          aria-expanded={open}
          title={currentLabel}
        >
          <span className="nc2-mic-row__picker-name">{currentLabel}</span>
          <ChevronDown size={12} />
        </button>
      </div>

      <div className="nc2-mic-row__bar" aria-hidden>
        <div
          className="nc2-mic-row__bar-fill"
          style={{ width: `${Math.max(2, level)}%` }}
        />
      </div>

      {open ? (
        <div className="nc2-mic-popover" role="listbox" aria-label={`Dispositivos de ${label}`}>
          {devices.length === 0 ? (
            <div className="nc2-mic-popover__empty">Nenhum microfone detectado</div>
          ) : (
            devices.map((d) => {
              const active = d.deviceId === selectedId;
              return (
                <button
                  key={d.deviceId}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onSelect(d.deviceId);
                    setOpen(false);
                  }}
                  className={`nc2-mic-popover__item${active ? ' is-active' : ''}`}
                >
                  <span className="nc2-mic-popover__item-name">
                    {d.label || 'Microfone sem nome'}
                  </span>
                  {active ? <Check size={13} strokeWidth={3} /> : null}
                </button>
              );
            })
          )}
        </div>
      ) : null}
    </div>
  );
}
