import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { z } from "zod";

interface ExecuteRitualParams {
  ritualId: string;
  userId: string;
  ritualType: string;
  completionData?: {
    text_response?: string;
    audio_url?: string;
    photo_url?: string;
    duration?: number;
  };
}

const completionDataSchema = z.object({
  text_response: z.string().max(1000, "La respuesta no puede exceder 1000 caracteres").optional(),
  audio_url: z.string().url("URL de audio inválida").optional(),
  photo_url: z.string().url("URL de foto inválida").optional(),
  duration: z.number().optional(),
  submitted_at: z.string().optional(),
});

export const useRitualExecution = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: ExecuteRitualParams) => {
      const { ritualId, userId, completionData } = params;

      // Validate completion data
      if (completionData) {
        completionDataSchema.parse({
          ...completionData,
          submitted_at: new Date().toISOString(),
        });
      }

      // Save ritual completion log
      const { error: logError } = await supabase
        .from("user_ritual_logs")
        .insert({
          user_id: userId,
          ritual_id: ritualId,
          completed_at: new Date().toISOString(),
          completion_data: {
            ...completionData,
            submitted_at: new Date().toISOString(),
          },
        });

      if (logError) throw logError;

      // Get current profile
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("obedience_score, obedience_streak, current_phase_id")
        .eq("id", userId)
        .maybeSingle();

      if (profileError) throw profileError;

      // Update obedience score (+10 per ritual)
      const newScore = (profile.obedience_score || 0) + 10;
      
      // Update streak (increment by 1)
      const newStreak = (profile.obedience_streak || 0) + 1;

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          obedience_score: newScore,
          obedience_streak: newStreak,
        })
        .eq("id", userId);

      if (updateError) throw updateError;

      // Check if all rituals in current phase are completed
      if (profile.current_phase_id) {
        const { data: rituals } = await supabase
          .from("rituals")
          .select("id")
          .eq("phase_id", profile.current_phase_id)
          .order("ritual_order");

        const { data: completedLogs } = await supabase
          .from("user_ritual_logs")
          .select("ritual_id")
          .eq("user_id", userId);

        const completedIds = new Set(completedLogs?.map((log) => log.ritual_id));
        const allCompleted = rituals?.every((r) => completedIds.has(r.id));

        // If phase complete, advance to next phase
        if (allCompleted) {
          const { data: currentPhase } = await supabase
            .from("phases")
            .select("phase_number")
            .eq("id", profile.current_phase_id)
            .maybeSingle();

          if (currentPhase) {
            const { data: nextPhase } = await supabase
              .from("phases")
              .select("id")
              .eq("phase_number", currentPhase.phase_number + 1)
              .maybeSingle();

            if (nextPhase) {
              await supabase
                .from("profiles")
                .update({ current_phase_id: nextPhase.id })
                .eq("id", userId);

              toast({
                title: "🎉 FASE COMPLETADA",
                description: "Has desbloqueado una nueva fase del Protocolo Scarborn",
              });
            }
          }
        }
      }

      // Check for achievements (simple examples)
      const { data: totalCompleted } = await supabase
        .from("user_ritual_logs")
        .select("id", { count: "exact" })
        .eq("user_id", userId);

      // First ritual achievement
      if (totalCompleted?.length === 1) {
        await supabase.from("achievements").insert({
          user_id: userId,
          achievement_key: "first_ritual",
          achievement_title: "Primera Sumisión",
          achievement_description: "Completa tu primer ritual",
        });
      }

      // 10 rituals achievement
      if (totalCompleted?.length === 10) {
        await supabase.from("achievements").insert({
          user_id: userId,
          achievement_key: "ten_rituals",
          achievement_title: "Sumisa Dedicada",
          achievement_description: "Completa 10 rituales",
        });
      }

      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ritual-progress"] });
      queryClient.invalidateQueries({ queryKey: ["phase-rituals"] });
      queryClient.invalidateQueries({ queryKey: ["phase-progress"] });
      toast({
        title: "✓ RITUAL COMPLETADO",
        description: "Tu obediencia ha sido registrada",
      });
    },
    onError: (error) => {
      console.error("Error executing ritual:", error);
      toast({
        title: "Error",
        description: "No se pudo completar el ritual. Intenta nuevamente.",
        variant: "destructive",
      });
    },
  });
};

// Hook to upload audio file to storage
export const useUploadAudio = () => {
  return useMutation({
    mutationFn: async ({
      userId,
      ritualId,
      audioBlob,
    }: {
      userId: string;
      ritualId: string;
      audioBlob: Blob;
    }) => {
      const fileName = `${userId}/${ritualId}_${Date.now()}.webm`;
      const { data, error } = await supabase.storage
        .from("ritual-audio")
        .upload(fileName, audioBlob, {
          contentType: "audio/webm",
        });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from("ritual-audio")
        .getPublicUrl(data.path);

      return urlData.publicUrl;
    },
  });
};

// Hook to upload photo to storage
export const useUploadPhoto = () => {
  return useMutation({
    mutationFn: async ({
      userId,
      ritualId,
      photoBlob,
    }: {
      userId: string;
      ritualId: string;
      photoBlob: Blob;
    }) => {
      const fileName = `${userId}/${ritualId}_${Date.now()}.jpg`;
      const { data, error } = await supabase.storage
        .from("ritual-photos")
        .upload(fileName, photoBlob, {
          contentType: "image/jpeg",
        });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from("ritual-photos")
        .getPublicUrl(data.path);

      return urlData.publicUrl;
    },
  });
};
