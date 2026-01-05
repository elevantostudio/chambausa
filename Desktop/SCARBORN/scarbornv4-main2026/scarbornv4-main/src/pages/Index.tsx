import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useRitualProgress } from "@/hooks/useRitualProgress";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProtocolTimeline } from "@/components/ritual/ProtocolTimeline";
import { RitualCard, RitualStatus } from "@/components/ritual/RitualCard";
import { RitualExecutionModal } from "@/components/ritual/RitualExecutionModal";
import { AchievementBadge } from "@/components/ritual/AchievementBadge";
import { ScarbornWarningModal } from "@/components/ritual/ScarbornWarningModal";
import { DiagnosticQuestionnaireModal } from "@/components/ritual/DiagnosticQuestionnaireModal";
import { useTermsAcceptance } from "@/hooks/useTermsAcceptance";
import { useDiagnosticQuestionnaire } from "@/hooks/useDiagnosticQuestionnaire";
import { useTriggerPostcards } from "@/hooks/useTriggerPostcards";
import { UrgentCommandBanner } from "@/components/mission/UrgentCommandBanner";
import { Award, Flame, Target } from "lucide-react";

const Index = () => {
  const { user, loading, signOut, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedRitual, setSelectedRitual] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [ritualFilter, setRitualFilter] = useState<'all' | 'completed' | 'pending'>('all');

  const { data: progress, isLoading: progressLoading } = useRitualProgress(user?.id);
  const { hasAcceptedTerms, isLoading: termsLoading, acceptTerms, isAccepting } = useTermsAcceptance(user?.id);
  const { hasCompletedDiagnostic, questions, submitResponses, isSubmitting: diagnosticSubmitting } = useDiagnosticQuestionnaire(user?.id);
  const { PostcardOverlay } = useTriggerPostcards();

  const { data: rituals } = useQuery({
    queryKey: ["phase-rituals", progress?.currentPhaseId, user?.id],
    queryFn: async () => {
      if (!progress?.currentPhaseId || !user?.id) return [];

      const { data: ritualsData, error: ritualsError } = await supabase
        .from("rituals")
        .select("*")
        .eq("phase_id", progress.currentPhaseId)
        .order("ritual_order");

      if (ritualsError) throw ritualsError;

      const { data: logsData } = await supabase
        .from("user_ritual_logs")
        .select("ritual_id, completed_at")
        .eq("user_id", user.id);

      const { data: overridesData } = await supabase
        .from("ritual_overrides")
        .select("*")
        .eq("user_id", user.id);

      const completedIds = new Set(logsData?.map((l) => l.ritual_id));
      const overridesMap = new Map(overridesData?.map((o) => [o.ritual_id, o]));

      return ritualsData?.map((ritual, index) => {
        const override = overridesMap.get(ritual.id);
        const isCompleted = completedIds.has(ritual.id);
        const previousCompleted =
          index === 0 || completedIds.has(ritualsData[index - 1]?.id);

        let status: RitualStatus = "locked";
        if (override?.is_locked) {
          status = "locked";
        } else if (override?.is_unlocked) {
          status = "available";
        } else if (isCompleted) {
          status = "completed";
        } else if (previousCompleted) {
          status = "available";
        }

        const log = logsData?.find((l) => l.ritual_id === ritual.id);

        return {
          ...ritual,
          status,
          completedAt: log?.completed_at,
        };
      })
      .sort((a, b) => {
        // Sort by status priority: available -> locked -> completed
        const statusPriority = {
          'available': 1,
          'locked': 2,
          'completed': 3
        };
        
        const priorityDiff = statusPriority[a.status] - statusPriority[b.status];
        
        // If same status, maintain ritual_order
        return priorityDiff === 0 ? a.ritual_order - b.ritual_order : priorityDiff;
      });
    },
    enabled: !!progress?.currentPhaseId && !!user?.id,
  });

  // Filter rituals based on selected filter
  const filteredRituals = rituals?.filter((ritual) => {
    if (ritualFilter === 'completed') return ritual.status === 'completed';
    if (ritualFilter === 'pending') return ritual.status !== 'completed';
    return true; // 'all'
  });

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!loading && user && isAdmin) {
      navigate("/admin");
    }
  }, [user, loading, isAdmin, navigate]);

  const handleAcceptTerms = async () => {
    try {
      await acceptTerms();
    } catch (error) {
      console.error("Error accepting terms:", error);
    }
  };

  if (loading || progressLoading || termsLoading || isAccepting || diagnosticSubmitting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="inline-block px-6 py-3 border border-primary bg-card ritual-glow">
            <p className="text-primary font-bold tracking-widest">CARGANDO PROTOCOLO...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user || !progress) {
    return null;
  }

  const showWarningModal = !loading && !termsLoading && user && !isAdmin && !hasAcceptedTerms && !isAccepting;
  const showDiagnosticModal = !loading && !termsLoading && user && !isAdmin && hasAcceptedTerms && !hasCompletedDiagnostic;
  const showMainContent = !loading && user && !isAdmin && hasAcceptedTerms && hasCompletedDiagnostic;

  return (
    <>
      <ScarbornWarningModal 
        isOpen={showWarningModal} 
        onAccept={handleAcceptTerms}
        isAccepting={isAccepting}
      />
      <DiagnosticQuestionnaireModal
        isOpen={showDiagnosticModal}
        questions={questions || []}
        onSubmit={submitResponses}
      />
      <PostcardOverlay />
      
      {showMainContent && (
        <>
        <UrgentCommandBanner userId={user.id} />
        <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="border border-border bg-card p-6 ritual-glow">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <img 
                src="/logo_Scarborn_Oct_2025.png" 
                alt="Scarborn Protocol"
                className="h-12 md:h-16 w-auto mb-2"
              />
              <p className="text-sm text-secondary uppercase tracking-widest">
                [ EL TEMPLO · INTERFAZ SUMISA ]
              </p>
            </div>
            <Button
              onClick={async () => {
                toast({
                  title: "Desconectando...",
                  description: "Cerrando tu sesión",
                });
                await signOut();
              }}
              variant="outline"
              className="border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground"
            >
              DESCONECTAR
            </Button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border border-border bg-card p-6 text-center">
            <Target className="w-8 h-8 text-primary mx-auto mb-2" />
            <div className="text-3xl font-bold text-primary mb-1">
              {progress.obedienceScore}
            </div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">
              Puntos de Obediencia
            </div>
          </div>
          <div className="border border-border bg-card p-6 text-center">
            <Flame className="w-8 h-8 text-orange-500 mx-auto mb-2" />
            <div className="text-3xl font-bold text-orange-500 mb-1">
              {progress.obedienceStreak}
            </div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">
              Racha Actual
            </div>
          </div>
          <div className="border border-border bg-card p-6 text-center">
            <Award className="w-8 h-8 text-amber-500 mx-auto mb-2" />
            <div className="text-3xl font-bold text-amber-500 mb-1">
              {progress.achievements.length}
            </div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">
              Logros Desbloqueados
            </div>
          </div>
        </div>

        {/* Protocol Timeline */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-primary uppercase tracking-wider">
            Progreso del Protocolo
          </h2>
          <ProtocolTimeline currentPhaseId={progress.currentPhaseId} userId={user.id} />
        </div>

        {/* Current Phase Rituals */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-primary uppercase tracking-wider">
              {progress.phaseTitle || "Rituales"}
            </h2>
            <Select value={ritualFilter} onValueChange={(value) => setRitualFilter(value as typeof ritualFilter)}>
              <SelectTrigger className="w-[200px] border-primary/50 bg-card">
                <SelectValue placeholder="Filtrar rituales" />
              </SelectTrigger>
              <SelectContent className="bg-card border-primary/50">
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="pending">No Completados</SelectItem>
                <SelectItem value="completed">Completados</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredRituals?.map((ritual) => (
              <RitualCard
                key={ritual.id}
                ritual={ritual}
                status={ritual.status}
                completedAt={ritual.completedAt}
                onExecute={() => {
                  setSelectedRitual(ritual);
                  setIsModalOpen(true);
                }}
              />
            ))}
            {filteredRituals?.length === 0 && (
              <div className="col-span-full border border-border bg-card p-8 text-center">
                <p className="text-muted-foreground">
                  {ritualFilter === 'completed' 
                    ? 'No hay rituales completados todavía' 
                    : 'No hay rituales pendientes'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Achievements */}
        {progress.achievements.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-amber-500 uppercase tracking-wider">
              Logros Desbloqueados
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {progress.achievements.map((achievement) => (
                <AchievementBadge key={achievement.id} achievement={achievement} />
              ))}
            </div>
          </div>
        )}

        {/* Ritual Execution Modal */}
        <RitualExecutionModal
          ritual={selectedRitual}
          userId={user.id}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedRitual(null);
          }}
        />

        {/* Age Restriction Warning */}
        <div className="mt-8 text-center space-y-1 border border-destructive/30 bg-destructive/5 p-4 ritual-glow">
          <p className="text-sm font-bold text-destructive uppercase tracking-wider">
            Contenido explícito. Solo para mayores de 18 años.
          </p>
          <p className="text-xs text-muted-foreground italic">
            Al continuar, confirmas que estás lista para cruzar tu propio límite.
          </p>
        </div>

        {/* Footer */}
        <div className="mt-8 pb-8 text-center border-t border-border pt-6">
          <p className="text-sm text-muted-foreground">
            © 2025 Scarborn. Born from scars. Todos los derechos y sombras reservados.
          </p>
          <p className="text-xs text-muted-foreground/50 mt-2 font-mono">
            v4.0 • Build 2025-11-02
          </p>
        </div>
        </div>
        </div>
        </>
      )}
    </>
  );
};

export default Index;
