import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface UserEditModalProps {
  user: {
    id: string;
    email: string;
    civil_name: string | null;
    submissive_name: string | null;
    current_phase_id: string | null;
    obedience_score: number;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserEditModal({ user, open, onOpenChange }: UserEditModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    civil_name: user.civil_name || "",
    submissive_name: user.submissive_name || "",
    current_phase_id: user.current_phase_id || "",
    obedience_score: user.obedience_score,
  });

  const { data: phases } = useQuery({
    queryKey: ["phases"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("phases")
        .select("id, phase_number, title")
        .order("phase_number");

      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    setFormData({
      civil_name: user.civil_name || "",
      submissive_name: user.submissive_name || "",
      current_phase_id: user.current_phase_id || "",
      obedience_score: user.obedience_score,
    });
  }, [user]);

  const updateMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("profiles")
        .update({
          civil_name: formData.civil_name,
          submissive_name: formData.submissive_name,
          current_phase_id: formData.current_phase_id,
          obedience_score: formData.obedience_score,
        })
        .eq("id", user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast({
        title: "Perfil actualizado",
        description: "Los cambios se han guardado correctamente",
      });
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">Editar Perfil de Usuario</DialogTitle>
          <DialogDescription className="text-sm">
            Modifica la información del perfil de {user.email}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="civil_name">Nombre Civil</Label>
            <Input
              id="civil_name"
              value={formData.civil_name}
              onChange={(e) => setFormData({ ...formData, civil_name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="submissive_name">Nombre de Sumisa</Label>
            <Input
              id="submissive_name"
              value={formData.submissive_name}
              onChange={(e) => setFormData({ ...formData, submissive_name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phase">Fase Actual</Label>
            <Select
              value={formData.current_phase_id}
              onValueChange={(value) => setFormData({ ...formData, current_phase_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona una fase" />
              </SelectTrigger>
              <SelectContent>
                {phases?.map((phase) => (
                  <SelectItem key={phase.id} value={phase.id}>
                    Fase {phase.phase_number}: {phase.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="obedience_score">Tasa de Obediencia</Label>
            <Input
              id="obedience_score"
              type="number"
              step="0.01"
              value={formData.obedience_score}
              onChange={(e) =>
                setFormData({ ...formData, obedience_score: parseFloat(e.target.value) })
              }
            />
          </div>

          <div className="flex flex-col sm:flex-row justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
              Cancelar
            </Button>
            <Button type="submit" disabled={updateMutation.isPending} className="w-full sm:w-auto">
              {updateMutation.isPending ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
