'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  CustomAnalysisTemplate,
  TemplateSection,
  makeId,
} from '../types/analysisTemplates';

const STORAGE_KEY = 'anamnese-analysis-templates:v1';

function loadFromStorage(): CustomAnalysisTemplate[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Basic shape check — drop anything malformed
    return parsed.filter((t: any): t is CustomAnalysisTemplate =>
      t && typeof t.id === 'string'
      && typeof t.name === 'string'
      && Array.isArray(t.sections)
    );
  } catch (err) {
    // Silently fall back on corrupted storage
    // eslint-disable-next-line no-console
    console.warn('Failed to load analysis templates from storage:', err);
    return [];
  }
}

function persistToStorage(list: CustomAnalysisTemplate[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('Failed to save analysis templates to storage:', err);
  }
}

export function useAnalysisTemplates() {
  const [templates, setTemplates] = useState<CustomAnalysisTemplate[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage after mount (SSR-safe)
  useEffect(() => {
    setTemplates(loadFromStorage());
    setHydrated(true);
  }, []);

  // Persist on change (skip first render before hydration)
  useEffect(() => {
    if (!hydrated) return;
    persistToStorage(templates);
  }, [templates, hydrated]);

  const createTemplate = useCallback((input: { name: string; sections: TemplateSection[] }) => {
    const now = new Date().toISOString();
    const next: CustomAnalysisTemplate = {
      id: makeId(),
      name: input.name.trim(),
      sections: input.sections,
      createdAt: now,
      updatedAt: now,
    };
    setTemplates(prev => [...prev, next]);
    return next;
  }, []);

  const updateTemplate = useCallback((id: string, patch: Partial<Omit<CustomAnalysisTemplate, 'id' | 'createdAt'>>) => {
    setTemplates(prev => prev.map(t =>
      t.id === id
        ? { ...t, ...patch, updatedAt: new Date().toISOString() }
        : t
    ));
  }, []);

  const deleteTemplate = useCallback((id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
  }, []);

  const duplicateTemplate = useCallback((id: string) => {
    const src = templates.find(t => t.id === id);
    if (!src) return null;
    const now = new Date().toISOString();
    const dup: CustomAnalysisTemplate = {
      id: makeId(),
      name: `${src.name} (cópia)`,
      sections: JSON.parse(JSON.stringify(src.sections)),
      createdAt: now,
      updatedAt: now,
    };
    setTemplates(prev => [...prev, dup]);
    return dup;
  }, [templates]);

  return {
    templates,
    hydrated,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    duplicateTemplate,
  };
}
