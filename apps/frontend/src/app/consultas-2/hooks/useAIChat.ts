'use client';

import { useState } from 'react';
import type { ChatMessage } from '../types';

export function useAIChat() {
  const [showChat, setShowChat] = useState(false);
  const [selectedField, setSelectedField] = useState<{ path: string; label: string } | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const openChat = (fieldPath: string, label: string) => {
    setSelectedField({ path: fieldPath, label });
    setShowChat(true);
    setMessages([{
      role: 'system',
      content: `Você está editando o campo "${label}". Como posso ajudar?`,
    }]);
  };

  const closeChat = () => {
    setShowChat(false);
    setSelectedField(null);
    setMessages([]);
    setInput('');
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg: ChatMessage = { role: 'user', content: input.trim(), timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Mock AI response
    setTimeout(() => {
      const aiMsg: ChatMessage = {
        role: 'assistant',
        content: `Analisando o campo "${selectedField?.label}"... Baseado nos dados do paciente, sugiro uma revisão mais detalhada. Posso elaborar se precisar.`,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1500);
  };

  return { showChat, selectedField, messages, input, isTyping, setInput, openChat, closeChat, sendMessage };
}
