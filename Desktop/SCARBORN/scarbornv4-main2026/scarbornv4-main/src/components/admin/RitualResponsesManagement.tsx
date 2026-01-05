import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { 
  BookCheck, MessageSquare, BarChart3, Users, Eye, Play, Mic, 
  Image as ImageIcon, CheckCircle, Search, Filter, 
  ChevronLeft, ChevronRight, X 
} from "lucide-react";

const ITEMS_PER_PAGE = 20;

export const RitualResponsesManagement = () => {
  const [selectedRitualId, setSelectedRitualId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | '7days' | '30days'>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'oldest' | 'name-asc' | 'name-desc'>('recent');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewingResponse, setViewingResponse] = useState<any | null>(null);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [viewingPhoto, setViewingPhoto] = useState<string | null>(null);

  // Global KPIs Query
  const { data: globalKPIs, isLoading: kpisLoading } = useQuery({
    queryKey: ['ritual-responses-kpis'],
    queryFn: async () => {
      const { data: logs, error } = await supabase
        .from('user_ritual_logs')
        .select('ritual_id, user_id');
      
      if (error) throw error;

      const uniqueRituals = new Set(logs?.map(l => l.ritual_id) || []);
      const uniqueUsers = new Set(logs?.map(l => l.user_id) || []);
      const totalResponses = logs?.length || 0;
      const avgPerRitual = uniqueRituals.size > 0 ? (totalResponses / uniqueRituals.size).toFixed(1) : '0';

      return {
        ritualsWithResponses: uniqueRituals.size,
        totalResponses,
        avgResponsesPerRitual: avgPerRitual,
        uniqueParticipants: uniqueUsers.size
      };
    }
  });

  // Rituals List Query
  const { data: rituals, isLoading: ritualsLoading } = useQuery({
    queryKey: ['rituals-with-responses'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rituals')
        .select(`
          id,
          title,
          ritual_type,
          user_ritual_logs(count)
        `)
        .order('title');
      
      if (error) throw error;

      return data?.map(r => ({
        id: r.id,
        title: r.title,
        ritual_type: r.ritual_type,
        response_count: r.user_ritual_logs?.[0]?.count || 0
      })).sort((a, b) => b.response_count - a.response_count);
    }
  });

  // Selected Ritual Data Query
  const { data: responses, isLoading: responsesLoading } = useQuery({
    queryKey: ['ritual-responses', selectedRitualId, dateFilter],
    queryFn: async () => {
      if (!selectedRitualId) return [];
      
      let logsQuery = supabase
        .from('user_ritual_logs')
        .select('*')
        .eq('ritual_id', selectedRitualId)
        .order('completed_at', { ascending: false });
      
      if (dateFilter === '7days') {
        logsQuery = logsQuery.gte('completed_at', 
          new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        );
      } else if (dateFilter === '30days') {
        logsQuery = logsQuery.gte('completed_at', 
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        );
      }
      
      const { data: logs, error: logsError } = await logsQuery;
      if (logsError) throw logsError;

      if (!logs || logs.length === 0) return [];

      // Fetch profiles separately
      const userIds = [...new Set(logs.map(log => log.user_id))];
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, civil_name, submissive_name, email')
        .in('id', userIds);
      
      if (profilesError) throw profilesError;

      // Join data
      const profilesMap = new Map(profiles?.map(p => [p.id, p]) || []);
      return logs.map(log => ({
        ...log,
        profiles: profilesMap.get(log.user_id) || null
      }));
    },
    enabled: !!selectedRitualId,
  });

  // Activity Chart Data
  const { data: activityData } = useQuery({
    queryKey: ['ritual-activity', selectedRitualId],
    queryFn: async () => {
      if (!selectedRitualId) return [];
      
      const { data, error } = await supabase
        .from('user_ritual_logs')
        .select('completed_at')
        .eq('ritual_id', selectedRitualId)
        .gte('completed_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());
      
      if (error) throw error;

      const dailyCounts: Record<string, number> = {};
      data?.forEach(log => {
        const date = new Date(log.completed_at).toISOString().split('T')[0];
        dailyCounts[date] = (dailyCounts[date] || 0) + 1;
      });

      return Object.entries(dailyCounts)
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date));
    },
    enabled: !!selectedRitualId,
  });

  // Selected Ritual Stats
  const selectedRitual = rituals?.find(r => r.id === selectedRitualId);
  const ritualStats = useMemo(() => {
    if (!responses) return null;
    
    const uniqueUsers = new Set(responses.map(r => r.profiles?.email)).size;
    const lastResponse = responses[0]?.completed_at;
    const last7Days = responses.filter(r => 
      new Date(r.completed_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    ).length;

    // Content analysis
    const textStats = responses
      .filter(r => {
        const data = r.completion_data as any;
        return data?.text_response;
      })
      .map(r => {
        const data = r.completion_data as any;
        return data.text_response?.length || 0;
      });
    const avgTextLength = textStats.length > 0 
      ? Math.round(textStats.reduce((a, b) => a + b, 0) / textStats.length) 
      : 0;

    const audioStats = responses
      .filter(r => {
        const data = r.completion_data as any;
        return data?.audio_url;
      })
      .map(r => {
        const data = r.completion_data as any;
        return data.duration || 0;
      });
    const totalAudioMinutes = audioStats.length > 0
      ? Math.round(audioStats.reduce((a, b) => a + b, 0) / 60)
      : 0;

    const photoCount = responses.filter(r => {
      const data = r.completion_data as any;
      return data?.photo_url;
    }).length;

    // Top participants
    const userCounts: Record<string, { count: number; name: string; lastDate: string }> = {};
    responses.forEach(r => {
      const profile = r.profiles;
      const email = profile?.email || 'unknown';
      const name = profile?.submissive_name || profile?.civil_name || 'Usuario';
      if (!userCounts[email]) {
        userCounts[email] = { count: 0, name, lastDate: r.completed_at };
      }
      userCounts[email].count++;
      if (new Date(r.completed_at) > new Date(userCounts[email].lastDate)) {
        userCounts[email].lastDate = r.completed_at;
      }
    });

    const topParticipants = Object.entries(userCounts)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 5);

    return {
      totalResponses: responses.length,
      uniqueUsers,
      lastResponse,
      last7Days,
      avgTextLength,
      totalAudioMinutes,
      photoCount,
      topParticipants
    };
  }, [responses]);

  // Filtered and Sorted Responses
  const filteredAndSortedResponses = useMemo(() => {
    if (!responses) return [];
    
    let filtered = responses;
    
    if (searchTerm) {
      filtered = filtered.filter(r => {
        const profile = r.profiles;
        const name = profile?.submissive_name || profile?.civil_name || '';
        const email = profile?.email || '';
        const search = searchTerm.toLowerCase();
        return name.toLowerCase().includes(search) || email.toLowerCase().includes(search);
      });
    }
    
    let sorted = [...filtered];
    if (sortBy === 'recent') {
      sorted.sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime());
    } else if (sortBy === 'oldest') {
      sorted.sort((a, b) => new Date(a.completed_at).getTime() - new Date(b.completed_at).getTime());
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) => {
        const profileA = a.profiles;
        const profileB = b.profiles;
        const nameA = profileA?.submissive_name || profileA?.civil_name || '';
        const nameB = profileB?.submissive_name || profileB?.civil_name || '';
        return nameA.localeCompare(nameB);
      });
    } else if (sortBy === 'name-desc') {
      sorted.sort((a, b) => {
        const profileA = a.profiles;
        const profileB = b.profiles;
        const nameA = profileA?.submissive_name || profileA?.civil_name || '';
        const nameB = profileB?.submissive_name || profileB?.civil_name || '';
        return nameB.localeCompare(nameA);
      });
    }
    
    return sorted;
  }, [responses, searchTerm, sortBy]);

  // Pagination
  const paginatedResponses = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    return filteredAndSortedResponses.slice(start, end);
  }, [filteredAndSortedResponses, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedResponses.length / ITEMS_PER_PAGE);

  const clearFilters = () => {
    setSearchTerm('');
    setDateFilter('all');
    setSortBy('recent');
    setCurrentPage(1);
  };

  if (kpisLoading || ritualsLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Global KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rituales con Respuestas</CardTitle>
            <BookCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{globalKPIs?.ritualsWithResponses || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Respuestas</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{globalKPIs?.totalResponses || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Promedio por Ritual</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{globalKPIs?.avgResponsesPerRitual || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sumisas Participantes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{globalKPIs?.uniqueParticipants || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Ritual Selector */}
      <Card>
        <CardHeader>
          <CardTitle>Seleccionar Ritual</CardTitle>
          <CardDescription>Elige un ritual para ver sus respuestas detalladas</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedRitualId || ''} onValueChange={setSelectedRitualId}>
            <SelectTrigger>
              <SelectValue placeholder="Selecciona un ritual para ver respuestas..." />
            </SelectTrigger>
            <SelectContent>
              {rituals?.map(ritual => (
                <SelectItem key={ritual.id} value={ritual.id}>
                  {ritual.title} - {ritual.response_count} respuestas - [{ritual.ritual_type}]
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Ritual Statistics Dashboard */}
      {selectedRitualId && ritualStats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* General Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Métricas Generales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total de respuestas:</span>
                <span className="text-lg font-semibold">{ritualStats.totalResponses}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Sumisas únicas:</span>
                <span className="text-lg font-semibold">{ritualStats.uniqueUsers}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Última respuesta:</span>
                <span className="text-sm">
                  {ritualStats.lastResponse 
                    ? new Date(ritualStats.lastResponse).toLocaleDateString('es-ES')
                    : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Últimos 7 días:</span>
                <span className="text-lg font-semibold">{ritualStats.last7Days}</span>
              </div>
            </CardContent>
          </Card>

          {/* Activity Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Actividad (Últimos 30 días)</CardTitle>
            </CardHeader>
            <CardContent>
              {activityData && activityData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={activityData}>
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(date) => new Date(date).getDate().toString()}
                      stroke="hsl(var(--muted-foreground))"
                    />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="count" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--primary))' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                  Sin datos de actividad
                </div>
              )}
            </CardContent>
          </Card>

          {/* Content Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Análisis de Contenido</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {selectedRitual?.ritual_type === 'text' && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Longitud promedio:</span>
                  <span className="text-lg font-semibold">{ritualStats.avgTextLength} caracteres</span>
                </div>
              )}
              {selectedRitual?.ritual_type === 'audio' && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total de minutos:</span>
                  <span className="text-lg font-semibold">{ritualStats.totalAudioMinutes} min</span>
                </div>
              )}
              {selectedRitual?.ritual_type === 'photo' && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total de imágenes:</span>
                  <span className="text-lg font-semibold">{ritualStats.photoCount}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top Participants */}
          <Card>
            <CardHeader>
              <CardTitle>Top Participantes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {ritualStats.topParticipants.map(([email, data], idx) => (
                  <div key={email} className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{idx + 1}</Badge>
                      <span className="text-sm">{data.name}</span>
                    </div>
                    <span className="text-sm font-semibold">{data.count} respuestas</span>
                  </div>
                ))}
                {ritualStats.topParticipants.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Sin participantes aún
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters and Search */}
      {selectedRitualId && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtros y Búsqueda
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nombre o email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>

              <Select value={dateFilter} onValueChange={(value: any) => setDateFilter(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las fechas</SelectItem>
                  <SelectItem value="7days">Últimos 7 días</SelectItem>
                  <SelectItem value="30days">Últimos 30 días</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Más recientes primero</SelectItem>
                  <SelectItem value="oldest">Más antiguas primero</SelectItem>
                  <SelectItem value="name-asc">Nombre (A-Z)</SelectItem>
                  <SelectItem value="name-desc">Nombre (Z-A)</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" onClick={clearFilters} className="gap-2">
                <X className="h-4 w-4" />
                Limpiar filtros
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Responses Table */}
      {selectedRitualId && (
        <Card>
          <CardHeader>
            <CardTitle>Respuestas Individuales</CardTitle>
            <CardDescription>
              Mostrando {paginatedResponses.length} de {filteredAndSortedResponses.length} respuestas
            </CardDescription>
          </CardHeader>
          <CardContent>
            {responsesLoading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <Skeleton key={i} className="h-20" />)}
              </div>
            ) : paginatedResponses.length > 0 ? (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Sumisa</TableHead>
                        <TableHead>Fecha</TableHead>
                        <TableHead>Contenido</TableHead>
                        <TableHead>Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedResponses.map((response: any) => {
                        const completionData = (response.completion_data || {}) as any;
                        const profile = response.profiles;
                        const userName = profile?.submissive_name || profile?.civil_name || 'Usuario';
                        const userEmail = profile?.email || '';

                        return (
                          <TableRow key={response.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{userName}</p>
                                <p className="text-xs text-muted-foreground">{userEmail}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <p className="text-sm">
                                {new Date(response.completed_at).toLocaleDateString('es-ES', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric'
                                })}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(response.completed_at).toLocaleTimeString('es-ES', {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </TableCell>
                            <TableCell>
                              {completionData.text_response && (
                                <div className="max-w-md">
                                  <p className="text-sm truncate">
                                    {completionData.text_response.substring(0, 60)}...
                                  </p>
                                </div>
                              )}
                              {completionData.audio_url && (
                                <div className="flex items-center gap-2">
                                  <Mic className="h-4 w-4 text-primary" />
                                  <span className="text-sm">
                                    Audio {completionData.duration ? 
                                      `(${Math.floor(completionData.duration / 60)}:${(completionData.duration % 60).toString().padStart(2, '0')})` 
                                      : ''}
                                  </span>
                                </div>
                              )}
                              {completionData.photo_url && (
                                <div className="flex items-center gap-2">
                                  <ImageIcon className="h-4 w-4 text-primary" />
                                  <span className="text-sm">Foto</span>
                                </div>
                              )}
                              {!completionData.text_response && !completionData.audio_url && !completionData.photo_url && (
                                <Badge variant="secondary">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Confirmado
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              {completionData.text_response && (
                                <Button 
                                  size="sm" 
                                  variant="ghost"
                                  onClick={() => setViewingResponse(response)}
                                  className="gap-2"
                                >
                                  <Eye className="h-4 w-4" />
                                  Ver
                                </Button>
                              )}
                              {completionData.audio_url && (
                                <Button 
                                  size="sm" 
                                  variant="ghost"
                                  onClick={() => setPlayingAudio(completionData.audio_url)}
                                  className="gap-2"
                                >
                                  <Play className="h-4 w-4" />
                                  Reproducir
                                </Button>
                              )}
                              {completionData.photo_url && (
                                <Button 
                                  size="sm" 
                                  variant="ghost"
                                  onClick={() => setViewingPhoto(completionData.photo_url)}
                                  className="gap-2"
                                >
                                  <Eye className="h-4 w-4" />
                                  Ver
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4">
                    <p className="text-sm text-muted-foreground">
                      Página {currentPage} de {totalPages}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Anterior
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                      >
                        Siguiente
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <MessageSquare className="h-12 w-12 mx-auto mb-4" />
                <p>No hay respuestas que coincidan con los filtros</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!selectedRitualId && (
        <Card className="p-12 text-center">
          <BookCheck className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            Selecciona un Ritual
          </h3>
          <p className="text-muted-foreground">
            Usa el selector de arriba para ver las respuestas de un ritual específico
          </p>
        </Card>
      )}

      {/* View Text Response Modal */}
      <Dialog open={!!viewingResponse} onOpenChange={() => setViewingResponse(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Respuesta Completa</DialogTitle>
            <DialogDescription>
              {(() => {
                const profile = viewingResponse?.profiles;
                return profile?.submissive_name || profile?.civil_name;
              })()}
              {' - '}
              {viewingResponse?.completed_at && new Date(viewingResponse.completed_at).toLocaleString('es-ES')}
            </DialogDescription>
          </DialogHeader>
          <div className="p-4 bg-muted/50 rounded-lg whitespace-pre-wrap">
            {(viewingResponse?.completion_data as any)?.text_response}
          </div>
        </DialogContent>
      </Dialog>

      {/* Audio Player Modal */}
      <Dialog open={!!playingAudio} onOpenChange={() => setPlayingAudio(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Audio de Respuesta</DialogTitle>
          </DialogHeader>
          <audio controls className="w-full" src={playingAudio || ''} autoPlay>
            Tu navegador no soporta audio.
          </audio>
        </DialogContent>
      </Dialog>

      {/* Photo Viewer Modal */}
      <Dialog open={!!viewingPhoto} onOpenChange={() => setViewingPhoto(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Foto de Respuesta</DialogTitle>
          </DialogHeader>
          <img 
            src={viewingPhoto || ''} 
            alt="Respuesta fotográfica" 
            className="w-full h-auto rounded-lg"
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};
