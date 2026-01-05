import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle2, Circle, Lock } from "lucide-react";

interface ProtocolTimelineProps {
  currentPhaseId: string | null;
  userId: string;
}

export const ProtocolTimeline = ({ currentPhaseId, userId }: ProtocolTimelineProps) => {
  const { data: phases } = useQuery({
    queryKey: ["phases"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("phases")
        .select("*")
        .order("phase_number");
      if (error) throw error;
      return data;
    },
  });

  const { data: phaseProgress } = useQuery({
    queryKey: ["phase-progress", userId],
    queryFn: async () => {
      const progress = await Promise.all(
        (phases || []).map(async (phase) => {
          const { data: rituals } = await supabase
            .from("rituals")
            .select("id")
            .eq("phase_id", phase.id);

          const { data: completed } = await supabase
            .from("user_ritual_logs")
            .select("ritual_id")
            .eq("user_id", userId)
            .in(
              "ritual_id",
              rituals?.map((r) => r.id) || []
            );

          return {
            phaseId: phase.id,
            total: rituals?.length || 0,
            completed: completed?.length || 0,
          };
        })
      );
      return progress;
    },
    enabled: !!phases && !!userId,
  });

  if (!phases) return null;

  const currentPhaseNumber = phases.find((p) => p.id === currentPhaseId)?.phase_number || 1;

  return (
    <div className="relative w-full">
      <div className="flex items-center justify-between gap-4">
        {phases.map((phase, index) => {
          const progress = phaseProgress?.find((p) => p.phaseId === phase.id);
          const isCompleted = progress && progress.completed === progress.total && progress.total > 0;
          const isCurrent = phase.id === currentPhaseId;
          const isLocked = phase.phase_number > currentPhaseNumber;

          return (
            <div key={phase.id} className="flex-1 relative">
              <div
                className={`border p-4 transition-all duration-300 ${
                  isCurrent
                    ? "border-primary bg-card ritual-glow scale-105"
                    : isCompleted
                    ? "border-accent/60 bg-accent/10"
                    : isLocked
                    ? "border-border bg-muted/20 opacity-50"
                    : "border-border bg-card"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5 text-accent" />
                  ) : isLocked ? (
                    <Lock className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <Circle className="w-5 h-5 text-primary" />
                  )}
                  <h3 className="text-sm font-bold text-primary tracking-wider">
                    FASE {phase.phase_number}
                  </h3>
                </div>
                <p className="text-xs text-foreground font-medium mb-2">{phase.title}</p>
                {progress && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Progreso</span>
                      <span>
                        {progress.completed}/{progress.total}
                      </span>
                    </div>
                    <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-500"
                        style={{
                          width: `${progress.total > 0 ? (progress.completed / progress.total) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
              {index < phases.length - 1 && (
                <div className="absolute top-1/2 -right-2 transform -translate-y-1/2 text-primary">
                  →
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
