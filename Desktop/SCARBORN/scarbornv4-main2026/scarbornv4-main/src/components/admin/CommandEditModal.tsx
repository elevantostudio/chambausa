import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface CommandEditModalProps {
  command: any;
  onClose: () => void;
}

export const CommandEditModal = ({ command, onClose }: CommandEditModalProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [commandText, setCommandText] = useState(command.command_text);
  const [proofType, setProofType] = useState(command.proof_type);
  const [timeLimit, setTimeLimit] = useState(command.time_limit_hours.toString());
  const [obediencePoints, setObediencePoints] = useState(command.obedience_points.toString());

  useEffect(() => {
    setCommandText(command.command_text);
    setProofType(command.proof_type);
    setTimeLimit(command.time_limit_hours.toString());
    setObediencePoints(command.obedience_points.toString());
  }, [command]);

  const updateCommand = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("real_life_commands")
        .update({
          command_text: commandText,
          proof_type: proofType,
          time_limit_hours: parseInt(timeLimit),
          obedience_points: parseInt(obediencePoints),
        })
        .eq("id", command.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commands-list"] });
      toast({
        title: "✓ ORDEN ACTUALIZADA",
        description: "Los cambios se han guardado correctamente",
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar Orden</DialogTitle>
          <DialogDescription>
            Modifica los detalles de esta orden de infiltración
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 mt-4">
          <div>
            <Label htmlFor="edit-command-text">Comando de Vida Real</Label>
            <Textarea
              id="edit-command-text"
              value={commandText}
              onChange={(e) => setCommandText(e.target.value)}
              maxLength={500}
              className="min-h-[100px] mt-1"
            />
            <p className="text-xs text-muted-foreground mt-1">
              {commandText.length}/500 caracteres
            </p>
          </div>

          <div>
            <Label htmlFor="edit-proof-type">Tipo de Prueba Requerida</Label>
            <Select value={proofType} onValueChange={setProofType}>
              <SelectTrigger id="edit-proof-type" className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="photo">Subir una foto</SelectItem>
                <SelectItem value="audio">Subir un audio</SelectItem>
                <SelectItem value="text">Escribir una descripción</SelectItem>
                <SelectItem value="mark_complete">Marcar como completado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="edit-time-limit">Tiempo Límite</Label>
            <Select value={timeLimit} onValueChange={setTimeLimit}>
              <SelectTrigger id="edit-time-limit" className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 hora</SelectItem>
                <SelectItem value="3">3 horas</SelectItem>
                <SelectItem value="6">6 horas</SelectItem>
                <SelectItem value="12">12 horas</SelectItem>
                <SelectItem value="24">24 horas (1 día)</SelectItem>
                <SelectItem value="48">48 horas (2 días)</SelectItem>
                <SelectItem value="72">72 horas (3 días)</SelectItem>
                <SelectItem value="96">96 horas (4 días)</SelectItem>
                <SelectItem value="120">120 horas (5 días)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="edit-obedience-points">Puntos de Obediencia</Label>
            <Input
              id="edit-obedience-points"
              type="number"
              value={obediencePoints}
              onChange={(e) => setObediencePoints(e.target.value)}
              min="0"
              max="500"
              className="mt-1"
            />
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              onClick={() => updateCommand.mutate()}
              disabled={!commandText || updateCommand.isPending}
            >
              {updateCommand.isPending ? "GUARDANDO..." : "GUARDAR CAMBIOS"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
