import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useActiveCommands = (userId: string | undefined) => {
  return useQuery({
    queryKey: ["active-commands", userId],
    queryFn: async () => {
      if (!userId) throw new Error("User ID is required");

      const { data, error } = await supabase
        .from("command_assignments")
        .select(`
          *,
          command:real_life_commands(
            id,
            command_text,
            proof_type,
            obedience_points,
            time_limit_hours
          )
        `)
        .eq("user_id", userId)
        .eq("status", "active")
        .order("expires_at", { ascending: true });

      if (error) {
        console.error("Error fetching active commands:", error);
        throw error;
      }
      
      console.log("Active commands fetched:", data);
      return data;
    },
    enabled: !!userId,
    refetchInterval: 30000, // Refetch every 30s to update countdowns
  });
};
