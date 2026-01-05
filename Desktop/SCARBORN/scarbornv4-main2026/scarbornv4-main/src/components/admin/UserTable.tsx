import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { UserEditModal } from "./UserEditModal";
import { UserDeleteModal } from "./UserDeleteModal";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

const USERS_PER_PAGE = 20;

interface UserData {
  id: string;
  email: string;
  civil_name: string | null;
  submissive_name: string | null;
  current_phase_id: string | null;
  obedience_score: number;
  updated_at: string;
  phase_title: string | null;
  phase_number: number | null;
}

export function UserTable() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [deletingUser, setDeletingUser] = useState<UserData | null>(null);
  const [page, setPage] = useState(0);

  const { data: usersData, isLoading, error } = useQuery({
    queryKey: ["admin-users", page],
    queryFn: async (): Promise<{ users: UserData[], totalCount: number }> => {
      const from = page * USERS_PER_PAGE;
      const to = from + USERS_PER_PAGE - 1;

      console.log('Fetching users page:', page, 'range:', from, '-', to);

      // Simple query without joins for speed
      const { data, error, count } = await supabase
        .from("profiles")
        .select("id, email, civil_name, submissive_name, current_phase_id, obedience_score, updated_at", { count: 'exact' })
        .order("updated_at", { ascending: false })
        .range(from, to);

      if (error) {
        console.error('Error fetching profiles:', error);
        throw error;
      }

      console.log('Fetched profiles:', data?.length, 'total:', count);

      // Fetch phases separately
      const { data: phasesData, error: phasesError } = await supabase
        .from("phases")
        .select("id, title, phase_number");

      if (phasesError) throw phasesError;

      const phasesMap = new Map(
        phasesData?.map(phase => [phase.id, phase]) || []
      );

      const users = (data || []).map((user: any) => {
        const phase = user.current_phase_id ? phasesMap.get(user.current_phase_id) : null;
        return {
          id: user.id,
          email: user.email,
          civil_name: user.civil_name,
          submissive_name: user.submissive_name,
          current_phase_id: user.current_phase_id,
          obedience_score: user.obedience_score || 0,
          updated_at: user.updated_at,
          phase_title: phase?.title || null,
          phase_number: phase?.phase_number || null,
        };
      });

      console.log('Processed users:', users);

      return { users, totalCount: count || 0 };
    },
  });

  if (error) {
    console.error('Query error:', error);
  }

  const users = usersData?.users || [];
  const totalPages = Math.ceil((usersData?.totalCount || 0) / USERS_PER_PAGE);

  const deleteMutation = useMutation({
    mutationFn: async (userId: string) => {
      console.log('Eliminando usuario:', userId);
      
      // Call edge function to delete user completely (including auth)
      const { data, error } = await supabase.functions.invoke('delete-user', {
        body: { userId }
      });

      if (error) {
        console.error('Error al eliminar usuario:', error);
        throw new Error(error.message || "Error al eliminar usuario");
      }

      console.log('Usuario eliminado exitosamente:', data);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast({
        title: "Usuario eliminado",
        description: "El perfil ha sido eliminado correctamente",
      });
      setDeletingUser(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDelete = () => {
    if (deletingUser) {
      deleteMutation.mutate(deletingUser.id);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Usuarias Registradas</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Cargando usuarios...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Usuarias Registradas</CardTitle>
          <CardDescription>
            Gestiona los perfiles de las sumisas del sistema ({usersData?.totalCount || 0} total)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Nombre de Sumisa</TableHead>
                  <TableHead>Fase Actual</TableHead>
                  <TableHead>Última Actividad</TableHead>
                  <TableHead>Tasa de Obediencia</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users && users.length > 0 ? (
                  users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.email}</TableCell>
                      <TableCell>{user.submissive_name || user.civil_name || "Sin nombre"}</TableCell>
                      <TableCell>
                        {user.phase_number ? `Fase ${user.phase_number}: ${user.phase_title}` : "Sin fase"}
                      </TableCell>
                      <TableCell>
                        {formatDistanceToNow(new Date(user.updated_at), {
                          addSuffix: true,
                          locale: es,
                        })}
                      </TableCell>
                      <TableCell>{user.obedience_score.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setEditingUser(user)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeletingUser(user)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      No hay usuarios registrados
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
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
        </CardContent>
      </Card>

      {editingUser && (
        <UserEditModal
          user={editingUser}
          open={!!editingUser}
          onOpenChange={(open) => !open && setEditingUser(null)}
        />
      )}

      {deletingUser && (
        <UserDeleteModal
          user={deletingUser}
          open={!!deletingUser}
          onOpenChange={(open) => !open && setDeletingUser(null)}
          onConfirm={handleDelete}
        />
      )}
    </>
  );
}
