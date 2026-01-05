import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AudioRecorder } from "./AudioRecorder";
import { ImageUploader } from "./ImageUploader";
import { useRitualExecution, useUploadAudio, useUploadPhoto } from "@/hooks/useRitualExecution";
import { Loader2 } from "lucide-react";

interface RitualExecutionModalProps {
  ritual: {
    id: string;
    title: string;
    description: string;
    ritual_type: string;
    ritual_config?: {
      input_label?: string;
      min_length?: number;
      max_duration?: number;
    };
  } | null;
  userId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const RitualExecutionModal = ({
  ritual,
  userId,
  isOpen,
  onClose,
}: RitualExecutionModalProps) => {
  const [textResponse, setTextResponse] = useState("");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioDuration, setAudioDuration] = useState(0);
  const [photoBlob, setPhotoBlob] = useState<Blob | null>(null);

  const executeRitual = useRitualExecution();
  const uploadAudio = useUploadAudio();
  const uploadPhoto = useUploadPhoto();

  if (!ritual) return null;

  const handleSubmit = async () => {
    let completionData: any = {};

    try {
      // Handle audio upload
      if (ritual.ritual_type === "audio" && audioBlob) {
        const audioUrl = await uploadAudio.mutateAsync({
          userId,
          ritualId: ritual.id,
          audioBlob,
        });
        completionData.audio_url = audioUrl;
        completionData.duration = audioDuration;
      }

      // Handle photo upload
      if (ritual.ritual_type === "photo" && photoBlob) {
        const photoUrl = await uploadPhoto.mutateAsync({
          userId,
          ritualId: ritual.id,
          photoBlob,
        });
        completionData.photo_url = photoUrl;
      }

      // Handle text response
      if (ritual.ritual_type === "text" && textResponse) {
        completionData.text_response = textResponse;
      }

      // Execute ritual
      await executeRitual.mutateAsync({
        ritualId: ritual.id,
        userId,
        ritualType: ritual.ritual_type,
        completionData,
      });

      // Reset and close
      setTextResponse("");
      setAudioBlob(null);
      setPhotoBlob(null);
      onClose();
    } catch (error) {
      console.error("Error submitting ritual:", error);
    }
  };

  const canSubmit = () => {
    if (ritual.ritual_type === "confirmation") return true;
    if (ritual.ritual_type === "text") {
      const minLength = ritual.ritual_config?.min_length || 0;
      return textResponse.length >= minLength;
    }
    if (ritual.ritual_type === "audio") return !!audioBlob;
    if (ritual.ritual_type === "photo") return !!photoBlob;
    return false;
  };

  const isLoading = executeRitual.isPending || uploadAudio.isPending || uploadPhoto.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-background border-primary p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl sm:text-2xl font-bold text-primary tracking-wider">
            {ritual.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <p className="text-foreground leading-relaxed">{ritual.description}</p>

          {/* Confirmation Type */}
          {ritual.ritual_type === "confirmation" && (
            <div className="border border-border bg-card p-6 text-center">
              <p className="text-muted-foreground mb-4">
                Confirma que has completado este ritual
              </p>
            </div>
          )}

          {/* Text Type */}
          {ritual.ritual_type === "text" && (
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">
                {ritual.ritual_config?.input_label || "Tu respuesta"}
                {ritual.ritual_config?.min_length && (
                  <span className="ml-2">
                    (Mínimo {ritual.ritual_config.min_length} caracteres)
                  </span>
                )}
              </label>
              <Textarea
                value={textResponse}
                onChange={(e) => setTextResponse(e.target.value)}
                placeholder="Escribe aquí..."
                className="min-h-[150px] resize-none"
                maxLength={2000}
              />
              <div className="text-xs text-muted-foreground text-right">
                {textResponse.length} / 2000
              </div>
            </div>
          )}

          {/* Audio Type */}
          {ritual.ritual_type === "audio" && (
            <AudioRecorder
              onRecordingComplete={(blob, duration) => {
                setAudioBlob(blob);
                setAudioDuration(duration);
              }}
              maxDuration={ritual.ritual_config?.max_duration || 300}
            />
          )}

          {/* Photo Type */}
          {ritual.ritual_type === "photo" && (
            <ImageUploader onImageCapture={(blob) => setPhotoBlob(blob)} />
          )}

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit() || isLoading}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold tracking-wider py-4 sm:py-6 text-base sm:text-lg"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 mr-2 animate-spin" />
                PROCESANDO...
              </>
            ) : (
              "COMPLETAR RITUAL"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
