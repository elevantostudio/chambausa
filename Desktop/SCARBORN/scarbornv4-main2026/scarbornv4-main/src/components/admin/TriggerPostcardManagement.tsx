import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Trash2, Eye, BarChart3, Clock, Users, Pencil } from "lucide-react";
import { TriggerPostcard } from "@/components/ritual/TriggerPostcard";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const TriggerPostcardManagement = () => {
  const [mainPhrase, setMainPhrase] = useState("");
  const [subPhrase, setSubPhrase] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [editingPostcard, setEditingPostcard] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const queryClient = useQueryClient();

  const { data: postcards, isLoading } = useQuery({
    queryKey: ['trigger-postcards'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('trigger_postcards')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  const { data: analytics } = useQuery({
    queryKey: ['postcard-analytics'],
    queryFn: async () => {
      // Get view stats per postcard
      const { data: viewStats, error: viewError } = await supabase
        .from('user_postcard_views')
        .select('postcard_id, viewing_duration, dismissed_at');
      
      if (viewError) throw viewError;

      // Get postcards with their display counts and created dates
      const { data: postcardData, error: postcardError } = await supabase
        .from('trigger_postcards')
        .select('id, main_phrase, display_count, created_at');
      
      if (postcardError) throw postcardError;

      // Calculate stats per postcard
      const statsMap = new Map();
      
      postcardData?.forEach(postcard => {
        const views = viewStats?.filter(v => v.postcard_id === postcard.id) || [];
        const validDurations = views
          .filter(v => v.viewing_duration != null)
          .map(v => v.viewing_duration!);
        
        statsMap.set(postcard.id, {
          postcard_id: postcard.id,
          main_phrase: postcard.main_phrase,
          display_count: postcard.display_count || 0,
          created_at: postcard.created_at,
          view_count: views.length,
          avg_duration: validDurations.length > 0 
            ? validDurations.reduce((a, b) => a + b, 0) / validDurations.length 
            : 0,
          quick_dismissals: views.filter(v => v.viewing_duration && v.viewing_duration < 3).length,
        });
      });

      return Array.from(statsMap.values())
        .sort((a, b) => b.display_count - a.display_count);
    },
  });

  const createMutation = useMutation({
    mutationFn: async (newPostcard: { main_phrase: string; sub_phrase: string }) => {
      const { error } = await supabase
        .from('trigger_postcards')
        .insert(newPostcard);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trigger-postcards'] });
      setMainPhrase("");
      setSubPhrase("");
      toast.success("Postcard creada exitosamente");
    },
    onError: (error) => {
      toast.error("Error al crear postcard: " + error.message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, main_phrase, sub_phrase }: { id: string; main_phrase: string; sub_phrase: string }) => {
      const { error } = await supabase
        .from('trigger_postcards')
        .update({ main_phrase, sub_phrase })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trigger-postcards'] });
      setMainPhrase("");
      setSubPhrase("");
      setEditingPostcard(null);
      toast.success("Postcard actualizada exitosamente");
    },
    onError: (error) => {
      toast.error("Error al actualizar postcard: " + error.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('trigger_postcards')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trigger-postcards'] });
      toast.success("Postcard eliminada");
    },
    onError: (error) => {
      toast.error("Error al eliminar: " + error.message);
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const { error } = await supabase
        .from('trigger_postcards')
        .update({ is_active: isActive })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trigger-postcards'] });
    },
    onError: (error) => {
      toast.error("Error al actualizar: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainPhrase.trim()) {
      toast.error("La frase principal es requerida");
      return;
    }
    
    if (editingPostcard) {
      updateMutation.mutate({
        id: editingPostcard,
        main_phrase: mainPhrase,
        sub_phrase: subPhrase,
      });
    } else {
      createMutation.mutate({
        main_phrase: mainPhrase,
        sub_phrase: subPhrase,
      });
    }
  };

  const handleEdit = (postcard: any) => {
    setEditingPostcard(postcard.id);
    setMainPhrase(postcard.main_phrase);
    setSubPhrase(postcard.sub_phrase || "");
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingPostcard(null);
    setMainPhrase("");
    setSubPhrase("");
  };

  // Calculate top 5 and pagination
  const topPostcards = analytics?.slice(0, 5) || [];
  const totalPages = Math.ceil((analytics?.length || 0) / itemsPerPage);
  const paginatedAnalytics = analytics?.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="space-y-6">
      {/* Dashboard Top 5 */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Top 5 Postcards Más Mostradas
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {topPostcards.length > 0 ? (
            topPostcards.map((stat: any, index: number) => (
              <Card key={stat.postcard_id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      #{index + 1}
                    </CardTitle>
                    <Badge variant="secondary">{stat.display_count}x</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="font-semibold mb-3 line-clamp-2 min-h-[48px]">{stat.main_phrase}</p>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div className="text-center">
                      <div className="text-muted-foreground text-xs">Vistas</div>
                      <div className="font-semibold">{stat.view_count}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-muted-foreground text-xs">Tiempo</div>
                      <div className="font-semibold">{stat.avg_duration > 0 ? `${stat.avg_duration.toFixed(1)}s` : '-'}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-muted-foreground text-xs">&lt;3s</div>
                      <div className="font-semibold">{stat.quick_dismissals}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="text-muted-foreground col-span-full text-center py-8">
              No hay datos todavía
            </p>
          )}
        </div>
      </div>

      {/* Crear/Editar Postcard Form */}
      <Card>
        <CardHeader>
          <CardTitle>
            {editingPostcard ? "Editar Trigger Postcard" : "Crear Nueva Trigger Postcard"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="mainPhrase">Frase Principal (Rojo - Anton)</Label>
              <Input
                id="mainPhrase"
                value={mainPhrase}
                onChange={(e) => setMainPhrase(e.target.value)}
                placeholder="Ej: Resistir es inútil"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="subPhrase">Sub Frase (Blanco - Arvo)</Label>
              <Textarea
                id="subPhrase"
                value={subPhrase}
                onChange={(e) => setSubPhrase(e.target.value)}
                placeholder="Ej: Tu cuerpo ya decidió por ti."
                className="mt-1"
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingPostcard 
                  ? (updateMutation.isPending ? "Actualizando..." : "Actualizar Postcard")
                  : (createMutation.isPending ? "Creando..." : "Crear Postcard")
                }
              </Button>
              
              {editingPostcard && (
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={handleCancelEdit}
                >
                  Cancelar
                </Button>
              )}
              
              <Button 
                type="button" 
                variant="outline"
                onClick={() => setPreviewOpen(true)}
                disabled={!mainPhrase.trim()}
              >
                <Eye className="w-4 h-4 mr-2" />
                Vista Previa
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Postcards Existentes */}
      <Card>
        <CardHeader>
          <CardTitle>Postcards Existentes ({postcards?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Cargando...</p>
          ) : postcards && postcards.length > 0 ? (
            <div className="space-y-4">
              {postcards.map((postcard) => (
                <div
                  key={postcard.id}
                  className="flex items-start justify-between p-4 border rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-lg" style={{ fontFamily: 'Anton, sans-serif' }}>
                      {postcard.main_phrase}
                    </p>
                    {postcard.sub_phrase && (
                      <p className="text-sm text-muted-foreground mt-1" style={{ fontFamily: 'Arvo, serif' }}>
                        {postcard.sub_phrase}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                      Mostrada {postcard.display_count || 0} veces
                    </p>
                  </div>

                  <div className="flex items-center gap-3 ml-4">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={postcard.is_active}
                        onCheckedChange={(checked) =>
                          toggleActiveMutation.mutate({
                            id: postcard.id,
                            isActive: checked,
                          })
                        }
                      />
                      <Label className="text-sm">
                        {postcard.is_active ? "Activa" : "Inactiva"}
                      </Label>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(postcard)}
                      title="Editar postcard"
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(postcard.id)}
                      disabled={deleteMutation.isPending}
                      title="Eliminar postcard"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No hay postcards creadas aún</p>
          )}
        </CardContent>
      </Card>

      {/* Analytics Table Completa */}
      <Card>
        <CardHeader>
          <CardTitle>Todas las Postcards - Analytics Completo</CardTitle>
          <CardDescription>
            Historial completo de métricas y engagement
          </CardDescription>
        </CardHeader>
        <CardContent>
          {paginatedAnalytics && paginatedAnalytics.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Postcard</TableHead>
                      <TableHead>Fecha Creación</TableHead>
                      <TableHead className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Eye className="w-4 h-4" />
                          Mostrada
                        </div>
                      </TableHead>
                      <TableHead className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Users className="w-4 h-4" />
                          Vistas
                        </div>
                      </TableHead>
                      <TableHead className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Clock className="w-4 h-4" />
                          Tiempo Prom.
                        </div>
                      </TableHead>
                      <TableHead className="text-center">Dismissals &lt;3s</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedAnalytics.map((stat: any) => (
                      <TableRow key={stat.postcard_id}>
                        <TableCell className="font-medium max-w-md truncate">
                          {stat.main_phrase}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(stat.created_at).toLocaleDateString('es-ES', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </TableCell>
                        <TableCell className="text-center">{stat.display_count}</TableCell>
                        <TableCell className="text-center">{stat.view_count}</TableCell>
                        <TableCell className="text-center">
                          {stat.avg_duration > 0 ? `${stat.avg_duration.toFixed(1)}s` : '-'}
                        </TableCell>
                        <TableCell className="text-center">{stat.quick_dismissals}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              
              {/* Paginación */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    Anterior
                  </Button>
                  <span className="text-sm text-muted-foreground px-4">
                    Página {currentPage} de {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Siguiente
                  </Button>
                </div>
              )}
            </>
          ) : (
            <p className="text-muted-foreground text-center py-8">No hay datos de analytics todavía</p>
          )}
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Vista Previa</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center p-4">
            <TriggerPostcard
              mainPhrase={mainPhrase || "Tu frase aquí"}
              subPhrase={subPhrase || ""}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
