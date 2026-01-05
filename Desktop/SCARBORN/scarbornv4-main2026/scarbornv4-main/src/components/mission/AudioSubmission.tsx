import { Button } from "@/components/ui/button";
import { Mic } from "lucide-react";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";

interface AudioSubmissionProps {
  onSubmit: (file: Blob) => Promise<void>;
  isSubmitting: boolean;
}

export const AudioSubmission = ({ onSubmit, isSubmitting }: AudioSubmissionProps) => {
  const {
    isRecording,
    isPaused,
    audioBlob,
    audioUrl,
    duration,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    resetRecording,
  } = useAudioRecorder();

  const handleSubmit = async () => {
    if (!audioBlob) return;
    await onSubmit(audioBlob);
    resetRecording();
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <div className="text-2xl font-mono font-bold text-ritual">
          {formatDuration(duration)}
        </div>
      </div>

      {audioUrl && (
        <audio src={audioUrl} controls className="w-full" />
      )}

      <div className="flex gap-2">
        {!isRecording && !audioBlob && (
          <Button onClick={startRecording} className="flex-1">
            <Mic className="mr-2 h-4 w-4" />
            Grabar
          </Button>
        )}

        {isRecording && !isPaused && (
          <>
            <Button onClick={pauseRecording} variant="outline" className="flex-1">
              Pausar
            </Button>
            <Button onClick={stopRecording} variant="destructive" className="flex-1">
              Detener
            </Button>
          </>
        )}

        {isRecording && isPaused && (
          <>
            <Button onClick={resumeRecording} className="flex-1">
              Reanudar
            </Button>
            <Button onClick={stopRecording} variant="destructive" className="flex-1">
              Detener
            </Button>
          </>
        )}

        {audioBlob && !isRecording && (
          <>
            <Button onClick={resetRecording} variant="outline" className="flex-1">
              Reintentar
            </Button>
            <Button onClick={handleSubmit} disabled={isSubmitting} className="flex-1">
              {isSubmitting ? "ENVIANDO..." : "ENVIAR EVIDENCIA"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
};
