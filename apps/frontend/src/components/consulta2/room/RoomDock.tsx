'use client';

import type { LucideIcon } from 'lucide-react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Settings,
  PhoneOff,
} from 'lucide-react';

interface RoomDockProps {
  mode: 'online' | 'presencial';
  isVideoEnabled: boolean;
  isAudioEnabled: boolean;
  isRecording: boolean;
  isTranscribing: boolean;
  onToggleVideo: () => void;
  onToggleAudio: () => void;
  onToggleRecording: () => void;
  onToggleTranscript: () => void;
  onOpenSettings: () => void;
  onEndCall: () => void;
  /** Quando true, renderiza sobre o video stage (modo Meet/Zoom) */
  overlay?: boolean;
}

export function RoomDock(props: RoomDockProps) {
  const {
    mode,
    isVideoEnabled,
    isAudioEnabled,
    isRecording,
    isTranscribing,
    onToggleVideo,
    onToggleAudio,
    onToggleRecording,
    onToggleTranscript,
    onOpenSettings,
    onEndCall,
    overlay,
  } = props;

  return (
    <div className={`nc2-dock-wrap${overlay ? ' nc2-dock-wrap--overlay' : ''}`}>
      <div className="nc2-dock" role="toolbar" aria-label="Controles da consulta">
        <DockBtn
          icon={isAudioEnabled ? Mic : MicOff}
          label={isAudioEnabled ? 'Desativar microfone' : 'Ativar microfone'}
          active={false}
          muted={!isAudioEnabled}
          onClick={onToggleAudio}
        />

        {mode === 'online' ? (
          <DockBtn
            icon={isVideoEnabled ? Video : VideoOff}
            label={isVideoEnabled ? 'Desligar câmera' : 'Ligar câmera'}
            active={false}
            muted={!isVideoEnabled}
            onClick={onToggleVideo}
          />
        ) : null}

        <span className="nc2-dock__divider" aria-hidden />

        <DockBtn icon={Settings} label="Configurações" active={false} onClick={onOpenSettings} />

        <button type="button" className="nc2-dock__end" onClick={onEndCall}>
          <PhoneOff size={16} />
          Finalizar
        </button>
      </div>
    </div>
  );
}

interface DockBtnProps {
  icon: LucideIcon;
  label: string;
  active: boolean;
  muted?: boolean;
  recording?: boolean;
  onClick: () => void;
}

function DockBtn({ icon: Icon, label, active, muted, recording, onClick }: DockBtnProps) {
  const cls = [
    'nc2-dock__btn',
    active ? 'is-active' : '',
    muted ? 'is-muted' : '',
    recording ? 'is-recording' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <button type="button" className={cls} onClick={onClick} aria-label={label} title={label}>
      <Icon size={18} />
    </button>
  );
}
