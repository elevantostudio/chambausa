import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { RitualForm } from "./RitualForm";
import { RitualList } from "./RitualList";

const RITUALS_PER_PAGE = 20;

export interface Ritual {
  id: string;
  title: string;
  description: string;
  ritual_type: string;
  phase_id: string;
  ritual_order: number;
  completion_count_required: number;
  unlock_condition: string;
  ritual_config: any;
  created_at: string;
}

export interface Phase {
  id: string;
  phase_number: number;
  title: string;
}

export function RitualManagement() {
  const [rituals, setRituals] = useState<Ritual[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [phases, setPhases] = useState<Phase[]>([]);
  const [selectedRitual, setSelectedRitual] = useState<Ritual | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, [page]);

  const loadData = async () => {
    setLoading(true);
    try {
      const from = page * RITUALS_PER_PAGE;
      const to = from + RITUALS_PER_PAGE - 1;

      const [ritualsRes, phasesRes] = await Promise.all([
        supabase
          .from("rituals")
          .select("*", { count: 'exact' })
          .order("phase_id")
          .order("ritual_order")
          .range(from, to),
        supabase
          .from("phases")
          .select("id, phase_number, title")
          .order("phase_number")
      ]);

      if (ritualsRes.error) throw ritualsRes.error;
      if (phasesRes.error) throw phasesRes.error;

      setRituals(ritualsRes.data || []);
      setTotalCount(ritualsRes.count || 0);
      setPhases(phasesRes.data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (ritual: Ritual) => {
    setSelectedRitual(ritual);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (ritualId: string) => {
    if (!confirm("¿Estás seguro de eliminar este ritual?")) return;

    try {
      const { error } = await supabase
        .from("rituals")
        .delete()
        .eq("id", ritualId);

      if (error) throw error;

      toast({
        title: "Ritual eliminado",
        description: "El ritual ha sido eliminado exitosamente"
      });

      loadData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleFormSuccess = () => {
    setSelectedRitual(null);
    setPage(0);
    loadData();
  };

  const totalPages = Math.ceil(totalCount / RITUALS_PER_PAGE);

  return (
    <div className="space-y-6">
      {/* Formulario de creación/edición - Siempre visible */}
      <RitualForm
        ritual={selectedRitual}
        phases={phases}
        onSuccess={handleFormSuccess}
        onCancel={() => {
          setSelectedRitual(null);
        }}
      />

      {/* Lista de rituales */}
      <Card className="glass-ritual border-primary/20">
        <CardHeader>
          <CardTitle className="text-2xl font-cinzel text-ritual">
            Rituales Existentes
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Total: {totalCount} rituales
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">
              Cargando rituales...
            </div>
          ) : (
            <>
              <RitualList
                rituals={rituals}
                phases={phases}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
              
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-6 pt-6 border-t border-border">
                  <p className="text-sm text-muted-foreground">
                    Página {page + 1} de {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(p => Math.max(0, p - 1))}
                      disabled={page === 0}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Anterior
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                      disabled={page >= totalPages - 1}
                    >
                      Siguiente
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}