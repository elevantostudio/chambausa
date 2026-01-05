import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import type { Ritual, Phase } from "./RitualManagement";
import { getPillarsByIds } from "@/lib/pillars";

interface RitualListProps {
  rituals: Ritual[];
  phases: Phase[];
  onEdit: (ritual: Ritual) => void;
  onDelete: (ritualId: string) => void;
}

const ritualTypeLabels: Record<string, string> = {
  confirmation: "Confirmación",
  text: "Texto",
  audio: "Audio",
  photo: "Foto"
};

const ritualTypeColors: Record<string, string> = {
  confirmation: "bg-primary/20 text-primary border-primary/40",
  text: "bg-secondary/20 text-secondary border-secondary/40",
  audio: "bg-accent/20 text-accent border-accent/40",
  photo: "bg-gold-shimmer/20 text-gold-shimmer border-gold-shimmer/40"
};

export function RitualList({ rituals, phases, onEdit, onDelete }: RitualListProps) {
  const getRitualsByPhase = (phaseId: string) => {
    return rituals.filter(r => r.phase_id === phaseId);
  };

  if (rituals.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No hay rituales creados. Crea el primer ritual para comenzar.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {phases.map(phase => {
        const phaseRituals = getRitualsByPhase(phase.id);
        if (phaseRituals.length === 0) return null;

        return (
          <div key={phase.id} className="space-y-4">
            <h3 className="text-lg font-cinzel text-ritual">
              Fase {phase.phase_number}: {phase.title}
            </h3>
            <div className="space-y-3">
              {phaseRituals.map(ritual => {
                const pillars = getPillarsByIds(ritual.ritual_config?.pillars || []);
                return (
                  <div
                    key={ritual.id}
                    className="flex items-start justify-between p-4 rounded-lg border border-border bg-card/50 hover:bg-card/80 transition-colors"
                  >
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-muted-foreground">
                          #{ritual.ritual_order}
                        </span>
                        <h4 className="font-semibold text-foreground">
                          {ritual.title}
                        </h4>
                        <Badge 
                          variant="outline" 
                          className={ritualTypeColors[ritual.ritual_type] || ""}
                        >
                          {ritualTypeLabels[ritual.ritual_type] || ritual.ritual_type}
                        </Badge>
                        {ritual.completion_count_required > 1 && (
                          <Badge variant="secondary" className="text-xs">
                            x{ritual.completion_count_required}
                          </Badge>
                        )}
                      </div>
                      
                      {/* Pilares */}
                      {pillars.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {pillars.map((pillar) => (
                            <Badge 
                              key={pillar.id}
                              className={`${pillar.color} text-xs`}
                              variant="outline"
                            >
                              {pillar.name}
                            </Badge>
                          ))}
                        </div>
                      )}
                      
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {ritual.description}
                      </p>
                      {ritual.ritual_config?.requires_input && (
                        <p className="text-xs text-accent">
                          📝 Requiere entrada: {ritual.ritual_config.input_label}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onEdit(ritual)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDelete(ritual.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}