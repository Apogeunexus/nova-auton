'use client';

import { createContext, useContext, useState, useCallback, ReactNode, useMemo } from 'react';

export type EtapaKey =
  | 'anamnese'
  | 'diagnostico'
  | 'mentalidade'
  | 'alimentacao'
  | 'suplementacao'
  | 'atividade_fisica';

export const ETAPA_LABELS: Record<EtapaKey, string> = {
  anamnese: 'Análise',
  diagnostico: 'Diagnóstico',
  mentalidade: 'Livro da Vida',
  alimentacao: 'Alimentação',
  suplementacao: 'Suplementação',
  atividade_fisica: 'Atividade Física',
};

export interface FieldChange {
  label: string;
  oldValue: string;
  newValue: string;
}

export type ChangesMap = Partial<Record<EtapaKey, Record<string, FieldChange>>>;

interface ContextValue {
  isProtocolCompleted: boolean;
  readOnly: boolean;
  changes: ChangesMap;
  trackChange: (etapa: EtapaKey, fieldPath: string, label: string, oldValue: string, newValue: string) => void;
  publishChanges: () => Promise<void>;
  hasChanges: (etapa?: EtapaKey) => boolean;
  fieldHasChange: (etapa: EtapaKey, fieldPath: string) => boolean;
  totalChangesCount: number;
  solucoesHasChanges: boolean;
  disabledSolutions: Partial<Record<EtapaKey, boolean>>;
  toggleSolutionDisabled: (etapa: EtapaKey, label: string) => void;
}

const ProtocolChangesContext = createContext<ContextValue | null>(null);

interface ProviderProps {
  children: ReactNode;
  isCompleted: boolean;
  readOnly?: boolean;
}

export function ProtocolChangesProvider({ children, isCompleted, readOnly = false }: ProviderProps) {
  const [changes, setChanges] = useState<ChangesMap>({});
  const [disabledSolutions, setDisabledSolutions] = useState<Partial<Record<EtapaKey, boolean>>>({});
  // Snapshot of the initial visibility state, used to decide if the toggle
  // should count as a protocol change or cancel a pending one.
  const [initialDisabled] = useState<Partial<Record<EtapaKey, boolean>>>({});

  const toggleSolutionDisabled = useCallback((etapa: EtapaKey, label: string) => {
    setDisabledSolutions(prev => {
      const current = !!prev[etapa];
      const next = { ...prev, [etapa]: !current };
      // Track the change alongside field edits — fieldPath is a synthetic key
      const orig = !!initialDisabled[etapa];
      const newValue = !current;
      if (newValue === orig) {
        // Reverted to original — clear the change
        setChanges(prevChanges => {
          const n = { ...prevChanges };
          if (n[etapa]) {
            const copy = { ...n[etapa]! };
            delete copy['__visibility__'];
            if (Object.keys(copy).length === 0) delete n[etapa];
            else n[etapa] = copy;
          }
          return n;
        });
      } else {
        setChanges(prevChanges => {
          const n = { ...prevChanges };
          if (!n[etapa]) n[etapa] = {};
          n[etapa] = {
            ...n[etapa]!,
            __visibility__: {
              label: `Visibilidade — ${label}`,
              oldValue: orig ? 'Oculto' : 'Visível',
              newValue: newValue ? 'Oculto' : 'Visível',
            },
          };
          return n;
        });
      }
      return next;
    });
  }, [initialDisabled]);

  const trackChange = useCallback((etapa: EtapaKey, fieldPath: string, label: string, oldValue: string, newValue: string) => {
    setChanges(prev => {
      const next = { ...prev };
      if (!next[etapa]) next[etapa] = {};
      const existing = next[etapa]![fieldPath];
      // If new value equals the originally recorded oldValue → remove the entry
      if (existing && existing.oldValue === newValue) {
        const etapaCopy = { ...next[etapa]! };
        delete etapaCopy[fieldPath];
        if (Object.keys(etapaCopy).length === 0) {
          delete next[etapa];
        } else {
          next[etapa] = etapaCopy;
        }
        return next;
      }
      // Preserve original oldValue across multiple edits
      const origOld = existing ? existing.oldValue : oldValue;
      next[etapa] = {
        ...next[etapa]!,
        [fieldPath]: { label, oldValue: origOld, newValue },
      };
      return next;
    });
  }, []);

  const publishChanges = useCallback(async () => {
    // Mock: in a real impl this would POST to backend
    await new Promise(r => setTimeout(r, 400));
    setChanges({});
    // After publishing, the current disabled state becomes the new "initial"
    // so further toggles back/forward will still be tracked correctly.
  }, []);

  const hasChanges = useCallback((etapa?: EtapaKey) => {
    if (!etapa) return Object.keys(changes).length > 0;
    const e = changes[etapa];
    return !!e && Object.keys(e).length > 0;
  }, [changes]);

  const fieldHasChange = useCallback((etapa: EtapaKey, fieldPath: string) => {
    const e = changes[etapa];
    return !!e && !!e[fieldPath];
  }, [changes]);

  const totalChangesCount = useMemo(() => {
    return Object.values(changes).reduce((acc, etapaChanges) => acc + Object.keys(etapaChanges || {}).length, 0);
  }, [changes]);

  const solucoesHasChanges = useMemo(() => {
    return !!(changes.mentalidade || changes.alimentacao || changes.suplementacao || changes.atividade_fisica);
  }, [changes]);

  const value: ContextValue = {
    isProtocolCompleted: isCompleted,
    readOnly,
    changes,
    trackChange,
    publishChanges,
    hasChanges,
    fieldHasChange,
    totalChangesCount,
    solucoesHasChanges,
    disabledSolutions,
    toggleSolutionDisabled,
  };

  return <ProtocolChangesContext.Provider value={value}>{children}</ProtocolChangesContext.Provider>;
}

export function useProtocolChanges() {
  const ctx = useContext(ProtocolChangesContext);
  if (!ctx) {
    // Safe default when used outside provider (e.g. in non-completed contexts)
    return {
      isProtocolCompleted: false,
      readOnly: false,
      changes: {} as ChangesMap,
      trackChange: () => {},
      publishChanges: async () => {},
      hasChanges: () => false,
      fieldHasChange: () => false,
      totalChangesCount: 0,
      solucoesHasChanges: false,
      disabledSolutions: {},
      toggleSolutionDisabled: () => {},
    } as ContextValue;
  }
  return ctx;
}
