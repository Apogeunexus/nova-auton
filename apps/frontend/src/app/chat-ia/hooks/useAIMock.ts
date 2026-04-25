'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Agent, Message } from '../types';

export interface AIContext {
  patient?: { id: string; name: string };
  consultation?: { id: string; label: string };
  agent: Agent;
}

export interface AIStreamHandlers {
  onChunk: (chunk: string) => void;
  onDone: () => void;
  onError: (err: unknown) => void;
  signal?: AbortSignal;
}

export interface AIProvider {
  stream(
    prompt: string,
    history: Message[],
    handlers: AIStreamHandlers,
    context?: AIContext,
  ): void;
}

const GENERIC_TEMPLATES: string[] = [
  `Entendi a sua pergunta. Com base no que você descreveu{{patientContext}}, considere os seguintes pontos:\n\n- **Avalie o histórico**: revise o quadro clínico completo antes de agir.\n- **Sinais relevantes**: fique atento a sintomas que possam indicar urgência.\n- **Próximo passo sugerido**: conduzir uma anamnese mais dirigida.\n\nSe quiser, posso detalhar qualquer um desses pontos.`,
  `Boa pergunta. Na prática clínica atual{{patientContext}}, o raciocínio costuma seguir três eixos:\n\n1. **Identificação do problema principal** — o que o paciente traz como queixa.\n2. **Contextualização** — fatores de risco, história familiar, medicações.\n3. **Plano terapêutico** — intervenções imediatas e acompanhamento.\n\nPosso ajudar a montar um plano específico se você compartilhar mais detalhes.`,
  `Aqui está um resumo direto:\n\n- A hipótese mais provável, com os dados que você trouxe, exige confirmação objetiva.\n- Existem diagnósticos diferenciais que merecem atenção.\n- Um acompanhamento com intervalos definidos é essencial.\n\nMe diga se você quer que eu liste os diagnósticos diferenciais mais relevantes.`,
];

function renderTemplate(template: string, context?: AIContext): string {
  const patientName = context?.patient?.name;
  const patientContext = patientName ? ` sobre ${patientName}` : '';
  return template
    .replace(/\{\{patient\}\}/g, patientName ?? 'o paciente')
    .replace(/\{\{patientContext\}\}/g, patientContext);
}

function pickResponse(context?: AIContext): string {
  const agent = context?.agent;
  const pool =
    agent?.mockResponses && agent.mockResponses.length > 0
      ? agent.mockResponses
      : GENERIC_TEMPLATES;
  const raw = pool[Math.floor(Math.random() * pool.length)];
  return renderTemplate(raw, context);
}

export const mockAIProvider: AIProvider = {
  stream(_prompt, _history, { onChunk, onDone, onError, signal }, context) {
    // Simula 1% de chance de falha
    if (Math.random() < 0.01) {
      setTimeout(() => onError(new Error('Falha simulada na geração')), 250);
      return;
    }
    const text = pickResponse(context);
    let i = 0;
    const intervalMs = 18 + Math.floor(Math.random() * 18); // 18-36ms

    const handle = setInterval(() => {
      if (signal?.aborted) {
        clearInterval(handle);
        onError(new DOMException('Aborted', 'AbortError'));
        return;
      }
      if (i >= text.length) {
        clearInterval(handle);
        onDone();
        return;
      }
      const step = Math.min(2 + Math.floor(Math.random() * 4), text.length - i);
      onChunk(text.slice(i, i + step));
      i += step;
    }, intervalMs);
  },
};

interface UseAIMockOptions {
  onChunk: (chunk: string) => void;
  onDone: () => void;
  onError?: (err: unknown) => void;
  provider?: AIProvider;
}

export function useAIMock({ onChunk, onDone, onError, provider = mockAIProvider }: UseAIMockOptions) {
  const [isTyping, setIsTyping] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const sendMessage = useCallback(
    (prompt: string, history: Message[], context?: AIContext) => {
      if (isTyping) return;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setIsTyping(true);
      provider.stream(
        prompt,
        history,
        {
          onChunk,
          onDone: () => {
            setIsTyping(false);
            abortRef.current = null;
            onDone();
          },
          onError: (err) => {
            setIsTyping(false);
            abortRef.current = null;
            onError?.(err);
          },
          signal: controller.signal,
        },
        context,
      );
    },
    [isTyping, provider, onChunk, onDone, onError],
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsTyping(false);
  }, []);

  return { isTyping, sendMessage, cancel };
}
