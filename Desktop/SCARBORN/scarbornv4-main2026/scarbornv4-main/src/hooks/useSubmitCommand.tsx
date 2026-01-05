import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

interface SubmitCommandParams {
  assignmentId: string;
  userId: string;
  commandId: string;
  submissionType: string;
  submissionFile?: Blob;
  submissionText?: string;
  assignedAt: string;
  expiresAt: string;
  obediencePoints: number;
  quickCompletionBonus: number;
}

const submissionSchema = z.object({
  submissionText: z.string().max(2000, "El texto no puede exceder 2000 caracteres").optional(),
  submissionType: z.enum(["photo", "audio", "text"]),
});

export const useSubmitCommand = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      assignmentId,
      userId,
      commandId,
      submissionType,
      submissionFile,
      submissionText,
      assignedAt,
      expiresAt,
      obediencePoints,
      quickCompletionBonus,
    }: SubmitCommandParams) => {
      // Validate inputs
      submissionSchema.parse({ submissionText, submissionType });
      
      let submissionUrl = null;

      // Upload file to storage if applicable
      if (submissionFile && (submissionType === "photo" || submissionType === "audio")) {
        const bucket = submissionType === "photo" ? "command-photos" : "command-audio";
        const fileExt = submissionType === "photo" ? "jpg" : "webm";
        const filePath = `${userId}/${commandId}_${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from(bucket)
          .upload(filePath, submissionFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(filePath);
        submissionUrl = urlData.publicUrl;
      }

      // Calculate points and bonus
      const completedAt = new Date();
      const assignedTime = new Date(assignedAt);
      const expiresTime = new Date(expiresAt);
      const totalTime = expiresTime.getTime() - assignedTime.getTime();
      const usedTime = completedAt.getTime() - assignedTime.getTime();
      const timePercentage = usedTime / totalTime;

      let pointsAwarded = obediencePoints;
      if (timePercentage < 0.5) {
        pointsAwarded += quickCompletionBonus;
      }

      // Update assignment
      const { error: updateError } = await supabase
        .from("command_assignments")
        .update({
          status: "completed",
          completed_at: completedAt.toISOString(),
          submission_type: submissionType,
          submission_url: submissionUrl,
          submission_text: submissionText,
          points_awarded: pointsAwarded,
        })
        .eq("id", assignmentId);

      if (updateError) throw updateError;

      // Update user's obedience score
      const { data: profile } = await supabase
        .from("profiles")
        .select("obedience_score")
        .eq("id", userId)
        .single();

      const newScore = (profile?.obedience_score || 0) + pointsAwarded;

      const { error: profileError } = await supabase
        .from("profiles")
        .update({ obedience_score: newScore })
        .eq("id", userId);

      if (profileError) throw profileError;

      // Check for achievements
      const { count } = await supabase
        .from("command_assignments")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("status", "completed");

      if (count === 1) {
        await supabase.from("achievements").insert({
          user_id: userId,
          achievement_key: "first_infiltration",
          achievement_title: "Agente Infiltrada",
          achievement_description: "Completaste tu primera orden de infiltración",
        });
      }

      return { pointsAwarded, wasQuick: timePercentage < 0.5 };
    },
    onSuccess: ({ pointsAwarded, wasQuick }) => {
      queryClient.invalidateQueries({ queryKey: ["active-commands"] });
      queryClient.invalidateQueries({ queryKey: ["ritual-progress"] });
      
      toast({
        title: wasQuick ? "🎯 OBEDIENCIA EXCEPCIONAL" : "✓ ORDEN COMPLETADA",
        description: `+${pointsAwarded} puntos de obediencia${wasQuick ? " (Bonus por rapidez)" : ""}`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};
