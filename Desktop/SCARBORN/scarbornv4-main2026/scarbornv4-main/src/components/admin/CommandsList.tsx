import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Clock, Send, Power, Trash2, Edit } from "lucide-react";
import { CommandSubmissionsModal } from "./CommandSubmissionsModal";
import { CommandEditModal } from "./CommandEditModal";

export const CommandsList = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCommandId, setSelectedCommandId] = useState<string | null>(null);
  const [editingCommand, setEditingCommand] = useState<any | null>(null);

  const { data: commands, isLoading } = useQuery({
    queryKey: ["commands-list"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("real_life_commands")
        .select(`
          *,
          assignments:command_assignments(id, status)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const toggleActive = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const { error } = await supabase
        .from("real_life_commands")
        .update({ is_active: !isActive })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commands-list"] });
      toast({ title: "Estado actualizado" });
    },
  });

  const deleteCommand = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("real_life_commands")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commands-list"] });
      toast({ title: "Orden eliminada" });
    },
  });

  const resendCommand = useMutation({
    mutationFn: async ({ id, timeLimit, assignmentType }: { id: string; timeLimit: number; assignmentType: string }) => {
      const { error } = await supabase.rpc("assign_command_to_users", {
        p_command_id: id,
        p_assignment_type: assignmentType,
        p_time_limit_hours: timeLimit,
        p_target_user_id: null,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commands-list"] });
      toast({ title: "Orden reenviada" });
    },
  });

  if (isLoading) return <div>Cargando...</div>;

  return (
    <>
      <Card className="border-border bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Órdenes Creadas</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Comando</TableHead>
                <TableHead>Prueba</TableHead>
                <TableHead>Tiempo</TableHead>
                <TableHead>Asignadas</TableHead>
                <TableHead>Completadas</TableHead>
                <TableHead>Expiradas</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {commands?.map((command) => {
                const totalAssigned = command.assignments?.length || 0;
                const completed = command.assignments?.filter((a: any) => a.status === "completed").length || 0;
                const expired = command.assignments?.filter((a: any) => a.status === "expired").length || 0;

                return (
                  <TableRow key={command.id}>
                    <TableCell className="max-w-[300px] truncate">
                      {command.command_text}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{command.proof_type}</Badge>
                    </TableCell>
                    <TableCell>{command.time_limit_hours}h</TableCell>
                    <TableCell>{totalAssigned}</TableCell>
                    <TableCell>{completed}</TableCell>
                    <TableCell>{expired}</TableCell>
                    <TableCell>
                      <Badge variant={command.is_active ? "default" : "secondary"}>
                        {command.is_active ? "Activa" : "Inactiva"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedCommandId(command.id)}
                          title="Ver envíos"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingCommand(command)}
                          title="Editar orden"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => resendCommand.mutate({
                            id: command.id,
                            timeLimit: command.time_limit_hours,
                            assignmentType: command.assignment_type,
                          })}
                          title="Reenviar orden"
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => toggleActive.mutate({ id: command.id, isActive: command.is_active })}
                          title="Activar/Desactivar"
                        >
                          <Power className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteCommand.mutate(command.id)}
                          title="Eliminar orden"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {selectedCommandId && (
        <CommandSubmissionsModal
          commandId={selectedCommandId}
          onClose={() => setSelectedCommandId(null)}
        />
      )}

      {editingCommand && (
        <CommandEditModal
          command={editingCommand}
          onClose={() => setEditingCommand(null)}
        />
      )}
    </>
  );
};
