import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap } from "lucide-react";

const commandSchema = z.object({
  commandText: z.string().min(1).max(1000, "El comando no puede exceder 1000 caracteres"),
  proofType: z.enum(["photo", "audio", "text", "mark_complete"]),
  obediencePoints: z.number().min(0).max(500),
});

export const CommandGenerator = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [commandText, setCommandText] = useState("");
  const [proofType, setProofType] = useState<string>("photo");
  const [timeLimit, setTimeLimit] = useState<string>("24");
  const [assignmentType, setAssignmentType] = useState<string>("broadcast");
  const [targetUserId, setTargetUserId] = useState<string>("");
  const [obediencePoints, setObediencePoints] = useState<string>("50");

  // Fetch submissive users for individual assignment
  const { data: users } = useQuery({
    queryKey: ["submissive-users"],
    queryFn: async () => {
      // First get submissive user IDs
      const { data: roleData, error: roleError } = await supabase
        .from("user_roles")
        .select("user_id")
        .eq("role", "submissive");

      if (roleError) throw roleError;
      
      const userIds = roleData?.map(r => r.user_id) || [];
      if (userIds.length === 0) return [];

      // Then fetch their profiles
      const { data, error } = await supabase
        .from("profiles")
        .select("id, civil_name, submissive_name, email")
        .in("id", userIds);

      if (error) throw error;
      return data;
    },
  });

  const createCommand = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No authenticated user");

      // Validate inputs
      commandSchema.parse({
        commandText,
        proofType,
        obediencePoints: parseInt(obediencePoints),
      });

      // Create command
      const { data: command, error: commandError } = await supabase
        .from("real_life_commands")
        .insert({
          command_text: commandText,
          proof_type: proofType,
          time_limit_hours: parseInt(timeLimit),
          assignment_type: assignmentType,
          obedience_points: parseInt(obediencePoints),
          created_by: user.id,
        })
        .select()
        .single();

      if (commandError) throw commandError;

      // Assign to users
      const { data: assignedCount, error: assignError } = await supabase.rpc(
        "assign_command_to_users",
        {
          p_command_id: command.id,
          p_assignment_type: assignmentType,
          p_time_limit_hours: parseInt(timeLimit),
          p_target_user_id: assignmentType === "individual" ? targetUserId : null,
        }
      );

      if (assignError) throw assignError;

      return { command, assignedCount };
    },
    onSuccess: ({ assignedCount }) => {
      queryClient.invalidateQueries({ queryKey: ["commands-list"] });
      toast({
        title: "🎯 ORDEN INFILTRADA",
        description: `Enviada a ${assignedCount} usuaria${assignedCount !== 1 ? "s" : ""}`,
      });
      
      // Reset form
      setCommandText("");
      setProofType("photo");
      setTimeLimit("24");
      setAssignmentType("broadcast");
      setTargetUserId("");
      setObediencePoints("50");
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
    <Card className="border-ritual bg-card/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-ritual">
          <Zap className="h-5 w-5" />
          Generador de Órdenes de Infiltración
        </CardTitle>
        <CardDescription>
          Crea órdenes que infiltrarán el protocolo en la realidad de las usuarias
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="command-text">Comando de Vida Real</Label>
          <Textarea
            id="command-text"
            placeholder="Escribe la orden que infiltrará el protocolo en su realidad..."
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
          <Label htmlFor="proof-type">Tipo de Prueba Requerida</Label>
          <Select value={proofType} onValueChange={setProofType}>
            <SelectTrigger id="proof-type" className="mt-1">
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
          <Label htmlFor="time-limit">Tiempo Límite</Label>
          <Select value={timeLimit} onValueChange={setTimeLimit}>
            <SelectTrigger id="time-limit" className="mt-1">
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
          <Label>Tipo de Asignación</Label>
          <RadioGroup value={assignmentType} onValueChange={setAssignmentType} className="mt-2">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="broadcast" id="broadcast" />
              <Label htmlFor="broadcast">Enviar a todas las usuarias</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="individual" id="individual" />
              <Label htmlFor="individual">Asignar a usuaria específica</Label>
            </div>
          </RadioGroup>
        </div>

        {assignmentType === "individual" && (
          <div>
            <Label htmlFor="target-user">Usuaria</Label>
            <Select value={targetUserId} onValueChange={setTargetUserId}>
              <SelectTrigger id="target-user" className="mt-1">
                <SelectValue placeholder="Selecciona una usuaria" />
              </SelectTrigger>
              <SelectContent>
                {users?.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.submissive_name || user.civil_name || user.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div>
          <Label htmlFor="obedience-points">Puntos de Obediencia</Label>
          <Input
            id="obedience-points"
            type="number"
            value={obediencePoints}
            onChange={(e) => setObediencePoints(e.target.value)}
            min="0"
            max="500"
            className="mt-1"
          />
        </div>

        <Button
          onClick={() => createCommand.mutate()}
          disabled={!commandText || createCommand.isPending || (assignmentType === "individual" && !targetUserId)}
          className="w-full"
        >
          <Zap className="mr-2 h-4 w-4" />
          {createCommand.isPending ? "INFILTRANDO..." : "INFILTRAR PROTOCOLO"}
        </Button>
      </CardContent>
    </Card>
  );
};
