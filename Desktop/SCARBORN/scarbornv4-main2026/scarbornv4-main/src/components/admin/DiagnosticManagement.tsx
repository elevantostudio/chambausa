import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Edit, CheckCircle, XCircle, Trash2, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { KpiCard } from "./KpiCard";

interface QuestionFormData {
  question_order: number;
  question_text: string;
  question_type: 'open' | 'single_choice' | 'multiple_choice';
  options: string[];
  is_active: boolean;
}

export const DiagnosticManagement = () => {
  const [activeTab, setActiveTab] = useState<"questions" | "responses">("questions");
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>("");
  const [editingQuestion, setEditingQuestion] = useState<any>(null);
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [formData, setFormData] = useState<QuestionFormData>({
    question_order: 1,
    question_text: "",
    question_type: "open",
    options: [""],
    is_active: true
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Cargar todas las preguntas
  const { data: questions, isLoading: questionsLoading } = useQuery({
    queryKey: ['admin-diagnostic-questions'],
    queryFn: async () => {
      const { data } = await supabase
        .from('diagnostic_questions')
        .select('*')
        .order('question_order');
      return data;
    }
  });

  // Cargar usuarios que completaron diagnóstico
  const { data: users } = useQuery({
    queryKey: ['admin-diagnostic-users'],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id, civil_name, submissive_name, email, diagnostic_completed_at')
        .not('diagnostic_completed_at', 'is', null)
        .order('diagnostic_completed_at', { ascending: false });
      return data;
    }
  });

  // Cargar respuestas de un usuario específico
  const { data: userResponses } = useQuery({
    queryKey: ['admin-user-responses', selectedUserId],
    queryFn: async () => {
      if (!selectedUserId) return null;
      
      const { data } = await supabase
        .from('diagnostic_responses')
        .select(`
          *,
          diagnostic_questions (
            question_text,
            question_type,
            question_order
          )
        `)
        .eq('user_id', selectedUserId)
        .order('diagnostic_questions(question_order)');
      
      return data;
    },
    enabled: !!selectedUserId
  });

  // Cargar respuestas para una pregunta específica
  const { data: questionResponses, isLoading: questionResponsesLoading } = useQuery({
    queryKey: ['admin-question-responses', selectedQuestionId],
    queryFn: async () => {
      if (!selectedQuestionId) return null;
      
      // Fetch responses
      const { data: responses, error: responsesError } = await supabase
        .from('diagnostic_responses')
        .select('*')
        .eq('question_id', selectedQuestionId);
      
      if (responsesError || !responses || responses.length === 0) return [];
      
      // Fetch profiles for those user_ids
      const userIds = [...new Set(responses.map(r => r.user_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, civil_name, submissive_name')
        .in('id', userIds);
      
      // Create a map for quick lookup
      const profilesMap = new Map(profiles?.map(p => [p.id, p]) || []);
      
      // Combine responses with profiles
      return responses.map(r => ({
        ...r,
        profiles: profilesMap.get(r.user_id) || null
      }));
    },
    enabled: !!selectedQuestionId
  });

  // Calcular estadísticas para preguntas de opción
  const calculateChoiceStats = () => {
    if (!questionResponses) return null;

    const question = questions?.find(q => q.id === selectedQuestionId);
    if (!question || question.question_type === 'open') return null;

    if (question.question_type === 'single_choice') {
      const counts: Record<string, number> = {};
      questionResponses.forEach(r => {
        if (r.response_text) {
          counts[r.response_text] = (counts[r.response_text] || 0) + 1;
        }
      });
      return { type: 'single', counts, total: questionResponses.length };
    }

    if (question.question_type === 'multiple_choice') {
      const counts: Record<string, number> = {};
      questionResponses.forEach(r => {
        r.response_choices?.forEach(choice => {
          counts[choice] = (counts[choice] || 0) + 1;
        });
      });
      return { type: 'multiple', counts, total: questionResponses.length };
    }

    return null;
  };

  const choiceStats = calculateChoiceStats();

  // Mutations
  const createQuestionMutation = useMutation({
    mutationFn: async (data: QuestionFormData) => {
      const { error } = await supabase
        .from('diagnostic_questions')
        .insert({
          ...data,
          options: data.question_type !== 'open' ? data.options.filter(o => o.trim()) : null
        });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-diagnostic-questions'] });
      toast({ title: "Pregunta creada exitosamente" });
      setIsQuestionModalOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({ 
        title: "Error al crear pregunta", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const updateQuestionMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: QuestionFormData }) => {
      const { error } = await supabase
        .from('diagnostic_questions')
        .update({
          ...data,
          options: data.question_type !== 'open' ? data.options.filter(o => o.trim()) : null
        })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-diagnostic-questions'] });
      toast({ title: "Pregunta actualizada exitosamente" });
      setIsQuestionModalOpen(false);
      setEditingQuestion(null);
      resetForm();
    },
    onError: (error: any) => {
      toast({ 
        title: "Error al actualizar pregunta", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const deleteQuestionMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('diagnostic_questions')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-diagnostic-questions'] });
      toast({ title: "Pregunta eliminada exitosamente" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Error al eliminar pregunta", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const resetForm = () => {
    setFormData({
      question_order: (questions?.length || 0) + 1,
      question_text: "",
      question_type: "open",
      options: [""],
      is_active: true
    });
  };

  const handleOpenCreateModal = () => {
    resetForm();
    setEditingQuestion(null);
    setIsQuestionModalOpen(true);
  };

  const handleOpenEditModal = (question: any) => {
    setEditingQuestion(question);
    setFormData({
      question_order: question.question_order,
      question_text: question.question_text,
      question_type: question.question_type,
      options: question.options || [""],
      is_active: question.is_active
    });
    setIsQuestionModalOpen(true);
  };

  const handleSaveQuestion = () => {
    if (editingQuestion) {
      updateQuestionMutation.mutate({ id: editingQuestion.id, data: formData });
    } else {
      createQuestionMutation.mutate(formData);
    }
  };

  const handleAddOption = () => {
    setFormData(prev => ({ ...prev, options: [...prev.options, ""] }));
  };

  const handleRemoveOption = (index: number) => {
    setFormData(prev => ({ 
      ...prev, 
      options: prev.options.filter((_, i) => i !== index) 
    }));
  };

  const handleOptionChange = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      options: prev.options.map((opt, i) => i === index ? value : opt)
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Gestión de Diagnóstico</h2>
      </div>

      <KpiCard
        title="Total Sumisas Diagnosticadas"
        value={users?.length || 0}
        icon={Users}
        gradient="from-purple-500/20 to-purple-500/5"
      />

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="questions">Preguntas</TabsTrigger>
          <TabsTrigger value="responses">Análisis de Respuestas</TabsTrigger>
        </TabsList>

        {/* Tab: Gestión de Preguntas */}
        <TabsContent value="questions" className="space-y-4">
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Preguntas del Diagnóstico</h3>
              <Button size="sm" onClick={handleOpenCreateModal}>
                <Plus className="w-4 h-4 mr-2" />
                Nueva Pregunta
              </Button>
            </div>

            {questionsLoading ? (
              <div className="text-center py-8 text-muted-foreground">Cargando...</div>
            ) : (
              <div className="space-y-3">
                {questions?.map((question) => (
                  <div
                    key={question.id}
                    className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline">
                            #{question.question_order}
                          </Badge>
                          <Badge variant={question.question_type === 'open' ? 'default' : 'secondary'}>
                            {question.question_type === 'open' ? 'Abierta' : 
                             question.question_type === 'single_choice' ? 'Opción única' : 
                             'Opción múltiple'}
                          </Badge>
                          {question.is_active ? (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-500" />
                          )}
                        </div>
                        <p className="text-sm font-medium text-foreground">
                          {question.question_text}
                        </p>
                        {question.options && Array.isArray(question.options) && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {(question.options as string[]).map((opt: string, idx: number) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {opt}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleOpenEditModal(question)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => {
                            if (confirm('¿Estás seguro de eliminar esta pregunta?')) {
                              deleteQuestionMutation.mutate(question.id);
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>

        {/* Tab: Análisis de Respuestas */}
        <TabsContent value="responses" className="space-y-4">
          <Tabs defaultValue="by-user">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="by-user">Por Usuario</TabsTrigger>
              <TabsTrigger value="by-question">Por Pregunta</TabsTrigger>
            </TabsList>

            {/* Análisis por Usuario */}
            <TabsContent value="by-user" className="space-y-4">
              <Card className="p-6">
                <div className="space-y-4">
                  <div>
                    <Label>Seleccionar Usuario</Label>
                    <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Elige un usuario..." />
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

                  {userResponses && (
                    <div className="space-y-4 mt-6">
                      {userResponses.map((response: any) => (
                        <div key={response.id} className="p-4 border border-border rounded-lg">
                          <p className="font-semibold text-sm text-foreground mb-2">
                            {response.diagnostic_questions?.question_text}
                          </p>
                          {response.response_text && (
                            <p className="text-sm text-muted-foreground">
                              {response.response_text}
                            </p>
                          )}
                          {response.response_choices && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {response.response_choices.map((choice: string, idx: number) => (
                                <Badge key={idx} variant="secondary">
                                  ✓ {choice}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            </TabsContent>

            {/* Análisis por Pregunta */}
            <TabsContent value="by-question" className="space-y-4">
              <Card className="p-6">
                <div className="space-y-4">
                  <div>
                    <Label>Seleccionar Pregunta</Label>
                    <Select value={selectedQuestionId} onValueChange={setSelectedQuestionId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Elige una pregunta..." />
                      </SelectTrigger>
                      <SelectContent>
                        {questions?.map((q) => (
                          <SelectItem key={q.id} value={q.id}>
                            #{q.question_order} - {q.question_text.substring(0, 50)}...
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {!selectedQuestionId && (
                    <div className="text-center py-12 text-muted-foreground">
                      <p>Selecciona una pregunta para ver sus respuestas</p>
                    </div>
                  )}

                  {selectedQuestionId && questionResponsesLoading && (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>Cargando respuestas...</p>
                    </div>
                  )}

                  {selectedQuestionId && !questionResponsesLoading && questionResponses && questionResponses.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No hay respuestas para esta pregunta aún</p>
                    </div>
                  )}

                  {selectedQuestionId && choiceStats && (
                    <div className="mt-6 p-4 bg-muted/30 rounded-lg border border-border">
                      <h4 className="font-semibold mb-4 text-foreground">
                        📊 Distribución de Respuestas ({choiceStats.total} total)
                      </h4>
                      <div className="space-y-3">
                        {Object.entries(choiceStats.counts).map(([option, count]) => {
                          const percentage = (count / choiceStats.total) * 100;
                          return (
                            <div key={option}>
                              <div className="flex justify-between text-sm mb-1">
                                <span className="text-foreground">{option}</span>
                                <span className="font-semibold text-primary">
                                  {count} ({percentage.toFixed(1)}%)
                                </span>
                              </div>
                              <div className="h-3 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-primary transition-all duration-300"
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {selectedQuestionId && questionResponses && questionResponses.length > 0 && (
                    <div className="mt-6 p-4 bg-muted/30 rounded-lg border border-border">
                      <h4 className="font-semibold mb-4 text-foreground">
                        👥 Respuestas Individuales ({questionResponses.length} total)
                      </h4>
                      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                        {questionResponses.map((response: any) => (
                          <div key={response.id} className="p-4 bg-card rounded-lg border border-border hover:border-primary/50 transition-colors">
                            <p className="text-sm font-medium text-foreground mb-2">
                              {response.profiles?.submissive_name || response.profiles?.civil_name || 'Usuario'}
                            </p>
                            
                            {response.response_text && (
                              <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded">
                                {response.response_text}
                              </p>
                            )}
                            
                            {response.response_choices && response.response_choices.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-2">
                                {response.response_choices.map((choice: string, idx: number) => (
                                  <Badge key={idx} variant="secondary">✓ {choice}</Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>

      {/* Question Edit/Create Modal */}
      <Dialog open={isQuestionModalOpen} onOpenChange={setIsQuestionModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingQuestion ? 'Editar Pregunta' : 'Nueva Pregunta'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Orden</Label>
              <Input
                type="number"
                value={formData.question_order}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  question_order: parseInt(e.target.value) 
                }))}
                min={1}
              />
            </div>

            <div>
              <Label>Texto de la Pregunta</Label>
              <Textarea
                value={formData.question_text}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  question_text: e.target.value 
                }))}
                placeholder="Escribe la pregunta aquí..."
                className="min-h-[100px]"
              />
            </div>

            <div>
              <Label>Tipo de Pregunta</Label>
              <Select
                value={formData.question_type}
                onValueChange={(value: any) => setFormData(prev => ({ 
                  ...prev, 
                  question_type: value,
                  options: value === 'open' ? [] : [""]
                }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Abierta (texto libre)</SelectItem>
                  <SelectItem value="single_choice">Opción única</SelectItem>
                  <SelectItem value="multiple_choice">Opción múltiple</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.question_type !== 'open' && (
              <div>
                <Label>Opciones de Respuesta</Label>
                <div className="space-y-2 mt-2">
                  {formData.options.map((option, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        value={option}
                        onChange={(e) => handleOptionChange(index, e.target.value)}
                        placeholder={`Opción ${index + 1}`}
                      />
                      {formData.options.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveOption(index)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAddOption}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Agregar Opción
                  </Button>
                </div>
              </div>
            )}

            <div className="flex items-center space-x-2">
              <Switch
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData(prev => ({ 
                  ...prev, 
                  is_active: checked 
                }))}
              />
              <Label>Pregunta activa</Label>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setIsQuestionModalOpen(false);
                  setEditingQuestion(null);
                  resetForm();
                }}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSaveQuestion}
                disabled={
                  !formData.question_text.trim() ||
                  createQuestionMutation.isPending ||
                  updateQuestionMutation.isPending
                }
              >
                {createQuestionMutation.isPending || updateQuestionMutation.isPending
                  ? 'Guardando...'
                  : 'Guardar'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
