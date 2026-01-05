import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useDiagnosticQuestionnaire = (userId: string | undefined) => {
  const queryClient = useQueryClient();

  // Verificar si completó diagnóstico
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['profile-diagnostic', userId],
    queryFn: async () => {
      if (!userId) return null;
      
      const { data } = await supabase
        .from('profiles')
        .select('diagnostic_completed_at')
        .eq('id', userId)
        .maybeSingle();
      
      return data;
    },
    enabled: !!userId,
    retry: 1,
  });

  // Cargar preguntas activas
  const { data: questions, isLoading: questionsLoading } = useQuery({
    queryKey: ['diagnostic-questions'],
    queryFn: async () => {
      const { data } = await supabase
        .from('diagnostic_questions')
        .select('*')
        .eq('is_active', true)
        .order('question_order');
      
      // Type assertion for question_type
      return data?.map(q => ({
        ...q,
        question_type: q.question_type as 'open' | 'single_choice' | 'multiple_choice',
        options: q.options as string[] | null
      }));
    },
  });

  // Submit respuestas
  const submitMutation = useMutation({
    mutationFn: async (responses: Array<{
      question_id: string;
      response_text?: string;
      response_choices?: string[];
    }>) => {
      if (!userId) throw new Error("No user ID");

      try {
        // Insertar todas las respuestas
        const dataToInsert = responses.map(r => ({
          user_id: userId,
          question_id: r.question_id,
          response_text: r.response_text || null,
          response_choices: (r.response_choices && r.response_choices.length > 0) ? r.response_choices : null
        }));
        
        const { error } = await supabase
          .from('diagnostic_responses')
          .insert(dataToInsert);
        
        if (error) {
          console.error("Error insertando respuestas:", error);
          throw error;
        }

        // Marcar diagnóstico como completado
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ diagnostic_completed_at: new Date().toISOString() })
          .eq('id', userId);

        if (profileError) {
          console.error("Error actualizando perfil:", profileError);
          throw profileError;
        }
      } catch (error: any) {
        console.error("Error completo:", error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile-diagnostic', userId] });
    },
  });

  return {
    hasCompletedDiagnostic: !!profile?.diagnostic_completed_at,
    questions,
    isLoading: profileLoading || questionsLoading,
    submitResponses: submitMutation.mutateAsync,
    isSubmitting: submitMutation.isPending,
  };
};
