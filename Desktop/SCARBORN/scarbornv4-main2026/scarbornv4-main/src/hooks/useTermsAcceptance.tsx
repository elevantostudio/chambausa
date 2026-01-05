import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useTermsAcceptance = (userId: string | undefined) => {
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile-terms', userId],
    queryFn: async () => {
      if (!userId) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('terms_accepted_at')
        .eq('id', userId)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching profile terms:', error);
        return null;
      }
      return data;
    },
    enabled: !!userId,
    retry: 1,
    staleTime: 30000,
  });

  const acceptTermsMutation = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("No user ID");
      
      const { error } = await supabase
        .from('profiles')
        .update({ terms_accepted_at: new Date().toISOString() })
        .eq('id', userId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile-terms', userId] });
    },
  });

  return {
    hasAcceptedTerms: !!profile?.terms_accepted_at,
    isLoading,
    acceptTerms: acceptTermsMutation.mutateAsync,
    isAccepting: acceptTermsMutation.isPending,
  };
};