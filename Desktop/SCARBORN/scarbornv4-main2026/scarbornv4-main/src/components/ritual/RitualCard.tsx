import { CheckCircle2, Lock, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getPillarsByIds } from "@/lib/pillars";

export type RitualStatus = "completed" | "available" | "locked";

interface RitualCardProps {
  ritual: {
    id: string;
    title: string;
    description: string;
    ritual_type: string;
    completion_count_required: number;
    ritual_config?: any;
  };
  status: RitualStatus;
  completedAt?: string | null;
  completionCount?: number;
  onExecute?: () => void;
}

export const RitualCard = ({
  ritual,
  status,
  completedAt,
  completionCount = 0,
  onExecute,
}: RitualCardProps) => {
  const isCompleted = status === "completed";
  const isAvailable = status === "available";
  const isLocked = status === "locked";
  const pillars = getPillarsByIds(ritual.ritual_config?.pillars || []);

  return (
    <div
      className={`border p-6 transition-all duration-300 ${
        isCompleted
          ? "border-accent/60 bg-accent/10"
          : isAvailable
          ? "border-primary bg-card ritual-glow cursor-pointer hover:scale-105"
          : "border-border bg-muted/20 opacity-60"
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              {isCompleted && <CheckCircle2 className="w-5 h-5 text-accent" />}
              {isLocked && <Lock className="w-5 h-5 text-muted-foreground" />}
              {isAvailable && <Play className="w-5 h-5 text-primary" />}
              <h3 className="text-lg font-bold text-foreground">{ritual.title}</h3>
            </div>
            <Badge variant="outline" className="text-xs shrink-0">
              {ritual.ritual_type}
            </Badge>
          </div>
          
          {/* Pilares - Prominente */}
          {pillars.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {pillars.map((pillar) => (
                <Badge 
                  key={pillar.id} 
                  className={`${pillar.color} text-sm font-medium`}
                  variant="outline"
                >
                  {pillar.name}
                </Badge>
              ))}
            </div>
          )}
          
          <p className="text-sm text-muted-foreground mb-4">{ritual.description}</p>
          
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            {ritual.completion_count_required > 1 && (
              <span>
                Repeticiones: {completionCount}/{ritual.completion_count_required}
              </span>
            )}
          </div>
        </div>
      </div>

      {isCompleted && completedAt && (
        <div className="text-xs text-accent border-t border-accent/30 pt-3">
          ✓ Completado: {new Date(completedAt).toLocaleDateString("es-ES", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      )}

      {isAvailable && (
        <Button
          onClick={onExecute}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold tracking-wider"
        >
          EJECUTAR RITUAL
        </Button>
      )}

      {isLocked && (
        <div className="text-xs text-muted-foreground text-center py-2">
          🔒 Completa el ritual anterior para desbloquear
        </div>
      )}
    </div>
  );
};
