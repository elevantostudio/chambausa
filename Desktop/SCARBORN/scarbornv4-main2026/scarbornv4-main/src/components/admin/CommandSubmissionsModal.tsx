import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

interface CommandSubmissionsModalProps {
  commandId: string;
  onClose: () => void;
}

export const CommandSubmissionsModal = ({ commandId, onClose }: CommandSubmissionsModalProps) => {
  const { data: submissions } = useQuery({
    queryKey: ["command-submissions", commandId],
    queryFn: async () => {
      // Get assignments
      const { data: assignments, error: assignError } = await supabase
        .from("command_assignments")
        .select("*")
        .eq("command_id", commandId)
        .order("assigned_at", { ascending: false });

      if (assignError) throw assignError;
      if (!assignments || assignments.length === 0) return [];

      // Get user IDs and fetch profiles
      const userIds = assignments.map(a => a.user_id);
      const { data: profiles, error: profileError } = await supabase
        .from("profiles")
        .select("id, civil_name, submissive_name, email")
        .in("id", userIds);

      if (profileError) throw profileError;

      // Merge data
      return assignments.map(assignment => ({
        ...assignment,
        profile: profiles?.find(p => p.id === assignment.user_id)
      }));
    },
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      active: "secondary",
      completed: "default",
      expired: "destructive",
    };
    return <Badge variant={variants[status] || "secondary"}>{status}</Badge>;
  };

  return (
    <Dialog open={!!commandId} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Submissions de Orden</DialogTitle>
        </DialogHeader>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuaria</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Asignada</TableHead>
              <TableHead>Expira</TableHead>
              <TableHead>Completada</TableHead>
              <TableHead>Puntos</TableHead>
              <TableHead>Evidencia</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {submissions?.map((sub) => (
              <TableRow key={sub.id}>
                <TableCell>
                  {sub.profile?.submissive_name || sub.profile?.civil_name || sub.profile?.email}
                </TableCell>
                <TableCell>{getStatusBadge(sub.status)}</TableCell>
                <TableCell>
                  {formatDistanceToNow(new Date(sub.assigned_at), { locale: es, addSuffix: true })}
                </TableCell>
                <TableCell>
                  {formatDistanceToNow(new Date(sub.expires_at), { locale: es, addSuffix: true })}
                </TableCell>
                <TableCell>
                  {sub.completed_at
                    ? formatDistanceToNow(new Date(sub.completed_at), { locale: es, addSuffix: true })
                    : "-"}
                </TableCell>
                <TableCell>{sub.points_awarded || 0}</TableCell>
                <TableCell>
                  {sub.submission_type === "text" && sub.submission_text && (
                    <div className="max-w-[200px] truncate" title={sub.submission_text}>
                      {sub.submission_text}
                    </div>
                  )}
                  {(sub.submission_type === "photo" || sub.submission_type === "audio") && sub.submission_url && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => window.open(sub.submission_url, "_blank")}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  )}
                  {sub.submission_type === "mark_complete" && sub.status === "completed" && (
                    <Badge variant="outline">Marcado</Badge>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DialogContent>
    </Dialog>
  );
};
