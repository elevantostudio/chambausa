import { Button } from "@/components/ui/button";
import { Mic, Pause, Play, Square, Trash2 } from "lucide-react";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { useEffect, useRef } from "react";

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob, duration: number) => void;
  maxDuration?: number;
}

export const AudioRecorder = ({ onRecordingComplete, maxDuration = 300 }: AudioRecorderProps) => {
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

  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioBlob) {
      onRecordingComplete(audioBlob, duration);
    }
  }, [audioBlob, duration, onRecordingComplete]);

  useEffect(() => {
    if (duration >= maxDuration && isRecording) {
      stopRecording();
    }
  }, [duration, maxDuration, isRecording, stopRecording]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-4">
      {/* Duration Display */}
      <div className="text-center">
        <div className="text-4xl font-mono text-primary mb-2">
          {formatDuration(duration)}
        </div>
        <div className="text-xs text-muted-foreground">
          Máximo: {formatDuration(maxDuration)}
        </div>
      </div>

      {/* Waveform Visualization */}
      {isRecording && !isPaused && (
        <div className="flex items-center justify-center gap-1 h-20">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="w-1 bg-primary animate-pulse rounded-full"
              style={{
                height: `${Math.random() * 60 + 20}%`,
                animationDelay: `${i * 50}ms`,
              }}
            />
          ))}
        </div>
      )}

      {/* Audio Preview */}
      {audioUrl && !isRecording && (
        <div className="border border-border bg-card p-4 rounded">
          <audio ref={audioRef} src={audioUrl} controls className="w-full" />
        </div>
      )}

      {/* Recording Controls */}
      <div className="flex items-center justify-center gap-3">
        {!isRecording && !audioBlob && (
          <Button
            onClick={startRecording}
            className="bg-red-600 hover:bg-red-700 text-white gap-2"
            size="lg"
          >
            <Mic className="w-5 h-5" />
            GRABAR
          </Button>
        )}

        {isRecording && !isPaused && (
          <>
            <Button onClick={pauseRecording} variant="outline" size="lg" className="gap-2">
              <Pause className="w-5 h-5" />
              PAUSAR
            </Button>
            <Button onClick={stopRecording} variant="destructive" size="lg" className="gap-2">
              <Square className="w-5 h-5" />
              DETENER
            </Button>
          </>
        )}

        {isRecording && isPaused && (
          <>
            <Button onClick={resumeRecording} variant="outline" size="lg" className="gap-2">
              <Play className="w-5 h-5" />
              CONTINUAR
            </Button>
            <Button onClick={stopRecording} variant="destructive" size="lg" className="gap-2">
              <Square className="w-5 h-5" />
              DETENER
            </Button>
          </>
        )}

        {audioBlob && !isRecording && (
          <Button onClick={resetRecording} variant="outline" size="lg" className="gap-2">
            <Trash2 className="w-5 h-5" />
            REINTENTAR
          </Button>
        )}
      </div>
    </div>
  );
};
