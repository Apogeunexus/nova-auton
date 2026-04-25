'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useConsultationRoomActions } from '@/hooks/useConsultationRoomActions';
import { RoomHeader } from './RoomHeader';
import { RoomDock } from './RoomDock';
import { RoomSidebar } from './RoomSidebar';
import { VideoStage } from './VideoStage';
import { EndCallModal } from './EndCallModal';
import { RecordingConsentModal } from './RecordingConsentModal';
import { ExamUploadModal } from './ExamUploadModal';
import { DeviceSettingsPopover } from './DeviceSettingsPopover';

interface ConsultationRoomV2Props {
  roomId: string;
  patientId?: string;
  patientName?: string;
}

export function ConsultationRoomV2({ roomId, patientId, patientName }: ConsultationRoomV2Props) {
  const router = useRouter();
  const actions = useConsultationRoomActions({
    roomOrConsultationId: roomId,
    mode: 'online',
    patientId,
    patientName,
  });

  const [endModalOpen, setEndModalOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [deviceSettingsOpen, setDeviceSettingsOpen] = useState(false);

  const handleCopyLink = useCallback(() => {
    const url = `${window.location.origin}/consulta/online/patient?roomId=${encodeURIComponent(roomId)}`;
    navigator.clipboard?.writeText(url);
  }, [roomId]);

  const handleEnd = useCallback(async () => {
    await actions.call.end();
    setEndModalOpen(false);
    router.push('/consultas-2');
  }, [actions.call, router]);

  return (
    <div className="nc2-root">
      <div className="nc2-room-shell">
        <RoomHeader
          patientName={actions.patient.name}
          callDuration={actions.call.duration}
          isConnected={actions.call.isConnected}
          isRecording={actions.recording.isRecording}
          network={actions.network}
          mode="online"
        />

        <main className="nc2-room-main nc2-room-main--online">
          <div className="nc2-video-wrapper">
            <VideoStage
              remoteName={actions.patient.name}
              localName="Você"
              isVideoEnabled={actions.media.isVideoEnabled}
              isConnected={actions.call.isConnected}
              isTalking={false}
            />
            <RoomDock
              mode="online"
              overlay
              isVideoEnabled={actions.media.isVideoEnabled}
              isAudioEnabled={actions.media.isAudioEnabled}
              isRecording={actions.recording.isRecording}
              isTranscribing={actions.transcription.isActive}
              onToggleVideo={actions.media.toggleVideo}
              onToggleAudio={actions.media.toggleAudio}
              onToggleRecording={actions.recording.toggle}
              onToggleTranscript={actions.transcription.toggle}
              onOpenSettings={() => setDeviceSettingsOpen((v) => !v)}
              onEndCall={() => setEndModalOpen(true)}
            />

            <DeviceSettingsPopover
              open={deviceSettingsOpen}
              onClose={() => setDeviceSettingsOpen(false)}
              mode="online"
              selectedCameraId={actions.media.selectedCameraId}
              selectedMicId={actions.media.selectedMicId}
              onSelectCamera={actions.media.selectCamera}
              onSelectMic={actions.media.selectMic}
            />
          </div>

          <RoomSidebar
            mode="online"
            patient={actions.patient}
            anamneses={actions.anamneses}
            exams={actions.exams}
            suggestions={actions.suggestions}
            transcriptChunks={actions.transcription.chunks}
            onCopyLink={handleCopyLink}
            onOpenQuestionnaire={() => {
              /* MOCK */
            }}
            onUploadExam={() => setUploadOpen(true)}
            onCompleteConsultation={() => setEndModalOpen(true)}
          />
        </main>
      </div>

      <RecordingConsentModal
        open={actions.recording.needsConsent}
        onGrant={actions.recording.grantConsent}
        onDecline={actions.recording.declineConsent}
      />

      <ExamUploadModal
        open={uploadOpen}
        onCancel={() => setUploadOpen(false)}
        onAttach={async (files) => {
          // MOCK: em produção, upload via gateway (POST /exams com multipart/form-data)
          await new Promise((r) => setTimeout(r, 400));
          console.log(
            '[ExamUpload] arquivos anexados:',
            files.map((f) => f.name),
          );
          setUploadOpen(false);
        }}
      />

      <EndCallModal
        open={endModalOpen}
        callDuration={actions.call.duration}
        isRecording={actions.recording.isRecording}
        ending={actions.call.isEnding}
        onConfirm={handleEnd}
        onCancel={() => setEndModalOpen(false)}
      />
    </div>
  );
}
