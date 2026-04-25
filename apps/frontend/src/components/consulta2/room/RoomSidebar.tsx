'use client';

import type { LucideIcon } from 'lucide-react';
import { LayoutGroup, motion } from 'framer-motion';
import {
  User,
  FileText,
  Paperclip,
  Sparkles,
  ScrollText,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { PatientTab, type MicRowConfig } from './tabs/PatientTab';
import { AnamneseTab } from './tabs/AnamneseTab';
import { ExamsTab } from './tabs/ExamsTab';
import { SuggestionsTab } from './tabs/SuggestionsTab';
import { TranscriptTab } from './tabs/TranscriptTab';
import type { Anamnese, ExamAttachment, PatientSummary, AISuggestion, TranscriptChunk, RoomMode } from '@/hooks/useConsultationRoomActions';

type TabKey = 'patient' | 'anamnese' | 'exams' | 'suggestions' | 'transcript';

interface TabMeta {
  key: TabKey;
  label: string;
  short: string;
  icon: LucideIcon;
}

const TABS: TabMeta[] = [
  { key: 'patient', label: 'Paciente', short: 'Pac.', icon: User },
  { key: 'anamnese', label: 'Anamnese', short: 'Anam.', icon: FileText },
  { key: 'exams', label: 'Exames', short: 'Exam.', icon: Paperclip },
  { key: 'suggestions', label: 'Sugestões IA', short: 'IA', icon: Sparkles },
  { key: 'transcript', label: 'Transcrição', short: 'Trans.', icon: ScrollText },
];

// Abrevia apenas as abas do meio quando há 4 ou mais abas (cenário apertado).
// Primeira e última mantêm o rótulo completo sempre.
function labelFor(tab: TabMeta, index: number, total: number): string {
  const isEdge = index === 0 || index === total - 1;
  const cramped = total >= 4;
  return cramped && !isEdge ? tab.short : tab.label;
}

interface RoomSidebarProps {
  mode: RoomMode;
  patient: PatientSummary;
  anamneses: Anamnese[];
  exams: ExamAttachment[];
  suggestions: AISuggestion[];
  transcriptChunks: TranscriptChunk[];
  onCopyLink?: () => void;
  onOpenQuestionnaire?: () => void;
  onUploadExam?: () => void;
  onCompleteConsultation?: () => void;
  mics?: MicRowConfig[];
}

export function RoomSidebar(props: RoomSidebarProps) {
  // Remove IA + Transcrição em todos os modos:
  // - Online: transcript redundante com o stage.
  // - Presencial: transcript já aparece no card central e IA não usa aqui.
  const tabs = useMemo(
    () => TABS.filter((t) => t.key !== 'transcript' && t.key !== 'suggestions'),
    [],
  );
  const [active, setActive] = useState<TabKey>('patient');

  return (
    <aside className="nc2-sidebar" aria-label="Painel lateral">
      <LayoutGroup id="nc2-room-sidebar">
        <div className="nc2-sidebar__tabs" role="tablist">
          {tabs.map((tab, i) => {
            const isActive = active === tab.key;
            const label = labelFor(tab, i, tabs.length);
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActive(tab.key)}
                className={`nc2-sidebar__tab${isActive ? ' is-active' : ''}`}
                title={tab.label}
              >
                {isActive ? (
                  <motion.span layoutId="nc2-room-sidebar-pill" className="nc2-sidebar__tab-pill" aria-hidden />
                ) : null}
                <tab.icon size={13} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      <div className="nc2-sidebar__body">
        {active === 'patient' ? (
          <PatientTab
            patient={props.patient}
            onCopyLink={props.onCopyLink}
            onOpenQuestionnaire={props.onOpenQuestionnaire}
            onCompleteConsultation={props.onCompleteConsultation}
            compact={!!(props.mics && props.mics.length > 0)}
            mics={props.mics}
          />
        ) : null}
        {active === 'anamnese' ? <AnamneseTab anamneses={props.anamneses} /> : null}
        {active === 'exams' ? <ExamsTab exams={props.exams} onUpload={props.onUploadExam} /> : null}
        {active === 'suggestions' ? <SuggestionsTab suggestions={props.suggestions} /> : null}
        {active === 'transcript' ? <TranscriptTab chunks={props.transcriptChunks} /> : null}
      </div>
    </aside>
  );
}
