import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface RitualProgress {
  currentPhaseId: string | null;
  obedienceScore: number;
  obedienceStreak: number;
  phaseNumber: number | null;
  phaseTitle: string | null;
  ritualsCompleted: number;
  totalRitualsInPhase: number;
  achievements: Array<{
    id: string;
    achievement_key: string;
    achievement_title: string;
    achievement_description: string | null;
    icon_url: string | null;
    unlocked_at: string;
  }>;
}

export const useRitualProgress = (userId: string | undefined) => {
  return useQuery({
    queryKey: ["ritual-progress", userId],
    queryFn: async (): Promise<RitualProgress> => {
      if (!userId) throw new Error("User ID required");

      // Get profile with current phase info
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select(`
          current_phase_id,
          obedience_score,
          obedience_streak
        `)
        .eq("id", userId)
        .maybeSingle();

      if (profileError) throw profileError;
      if (!profile) throw new Error("Profile not found");

      // Get phase details
      let phaseNumber = null;
      let phaseTitle = null;
      let totalRitualsInPhase = 0;

      if (profile.current_phase_id) {
        const { data: phase } = await supabase
          .from("phases")
          .select("phase_number, title")
          .eq("id", profile.current_phase_id)
          .maybeSingle();

        if (phase) {
          phaseNumber = phase.phase_number;
          phaseTitle = phase.title;
        }

        // Count total rituals in current phase
        const { count } = await supabase
          .from("rituals")
          .select("*", { count: "exact", head: true })
          .eq("phase_id", profile.current_phase_id);

        totalRitualsInPhase = count || 0;
      }

      // Count completed rituals
      const { count: ritualsCompleted } = await supabase
        .from("user_ritual_logs")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId);

      // Get achievements
      const { data: achievements } = await supabase
        .from("achievements")
        .select("*")
        .eq("user_id", userId)
        .order("unlocked_at", { ascending: false });

      return {
        currentPhaseId: profile.current_phase_id,
        obedienceScore: profile.obedience_score || 0,
        obedienceStreak: profile.obedience_streak || 0,
        phaseNumber,
        phaseTitle,
        ritualsCompleted: ritualsCompleted || 0,
        totalRitualsInPhase,
        achievements: achievements || [],
      };
    },
    enabled: !!userId,
    retry: 1,
  });
};
