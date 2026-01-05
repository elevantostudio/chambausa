import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import type { Ritual, Phase } from "./RitualManagement";
import { SCARBORN_PILLARS } from "@/lib/pillars";

interface RitualFormProps {
  ritual: Ritual | null;
  phases: Phase[];
  onSuccess: () => void;
  onCancel: () => void;
}

const ritualSchema = z.object({
  title: z.string().min(1, "El título es requerido").max(200),
  description: z.string().min(1, "La descripción es requerida").max(1000),
  ritual_type: z.enum(["confirmation", "text", "audio", "photo"]),
  phase_id: z.string().uuid("Selecciona una fase válida"),
  ritual_order: z.number().min(1, "El orden debe ser mayor a 0"),
  completion_count_required: z.number().min(1, "Debe ser al menos 1"),
  unlock_condition: z.string().min(1, "La condición es requerida")
});

export function RitualForm({ ritual, phases, onSuccess, onCancel }: RitualFormProps) {
  const [formData, setFormData] = useState({
    title: ritual?.title || "",
    description: ritual?.description || "",
    ritual_type: ritual?.ritual_type || "confirmation",
    phase_id: ritual?.phase_id || "",
    ritual_order: ritual?.ritual_order || 1,
    completion_count_required: ritual?.completion_count_required || 1,
    unlock_condition: ritual?.unlock_condition || "previous_ritual_completed",
    pillars: (ritual?.ritual_config?.pillars || []) as string[]
  });

  const [ritualConfig, setRitualConfig] = useState({
    requires_input: ritual?.ritual_config?.requires_input || false,
    input_type: ritual?.ritual_config?.input_type || "text",
    input_label: ritual?.ritual_config?.input_label || "",
    button_text: ritual?.ritual_config?.button_text || "Confirmar"
  });

  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (ritual) {
      setFormData({
        title: ritual.title,
        description: ritual.description,
        ritual_type: ritual.ritual_type,
        phase_id: ritual.phase_id,
        ritual_order: ritual.ritual_order,
        completion_count_required: ritual.completion_count_required,
        unlock_condition: ritual.unlock_condition,
        pillars: (ritual.ritual_config?.pillars || []) as string[]
      });
      
      setRitualConfig({
        requires_input: ritual.ritual_config?.requires_input || false,
        input_type: ritual.ritual_config?.input_type || "text",
        input_label: ritual.ritual_config?.input_label || "",
        button_text: ritual.ritual_config?.button_text || "Confirmar"
      });
    } else {
      // Reset form when creating new ritual
      setFormData({
        title: "",
        description: "",
        ritual_type: "confirmation",
        phase_id: "",
        ritual_order: 1,
        completion_count_required: 1,
        unlock_condition: "previous_ritual_completed",
        pillars: []
      });
      
      setRitualConfig({
        requires_input: false,
        input_type: "text",
        input_label: "",
        button_text: "Confirmar"
      });
    }
  }, [ritual]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const validated = ritualSchema.parse({
        ...formData,
        ritual_order: Number(formData.ritual_order),
        completion_count_required: Number(formData.completion_count_required)
      });

      const finalConfig = formData.ritual_type === "confirmation" 
        ? { ...ritualConfig, pillars: formData.pillars }
        : { pillars: formData.pillars };

      const dataToSave: any = {
        title: validated.title,
        description: validated.description,
        ritual_type: validated.ritual_type,
        phase_id: validated.phase_id,
        ritual_order: validated.ritual_order,
        completion_count_required: validated.completion_count_required,
        unlock_condition: validated.unlock_condition,
        ritual_config: finalConfig
      };

      if (ritual) {
        const { error } = await supabase
          .from("rituals")
          .update(dataToSave)
          .eq("id", ritual.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("rituals")
          .insert([dataToSave]);
        if (error) throw error;
      }

      toast({
        title: ritual ? "Ritual actualizado" : "Ritual creado",
        description: "Los cambios se han guardado exitosamente"
      });

      onSuccess();
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Error de validación",
          description: error.errors[0].message,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive"
        });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="glass-ritual border-primary/20">
      <CardHeader>
        <CardTitle className="text-xl font-cinzel text-ritual">
          {ritual ? "Editar Ritual" : "Nuevo Ritual"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título del Ritual</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Ej: El Primer Juramento"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ritual_type">Tipo de Ritual</Label>
              <Select
                value={formData.ritual_type}
                onValueChange={(value) => setFormData({ ...formData, ritual_type: value })}
              >
                <SelectTrigger id="ritual_type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="confirmation">Confirmación</SelectItem>
                  <SelectItem value="text">Texto</SelectItem>
                  <SelectItem value="audio">Audio</SelectItem>
                  <SelectItem value="photo">Foto</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Pilares Scarborn */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Pilares Scarborn</Label>
            <p className="text-sm text-muted-foreground">
              Selecciona uno o más pilares a los que pertenece este ritual
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SCARBORN_PILLARS.map((pillar) => (
                <div key={pillar.id} className="flex items-start space-x-3 p-3 rounded-lg border border-border/50 hover:border-primary/50 transition-colors">
                  <Checkbox
                    id={`pillar-${pillar.id}`}
                    checked={formData.pillars.includes(pillar.id)}
                    onCheckedChange={(checked) => {
                      setFormData(prev => ({
                        ...prev,
                        pillars: checked
                          ? [...prev.pillars, pillar.id]
                          : prev.pillars.filter(p => p !== pillar.id)
                      }));
                    }}
                  />
                  <div className="space-y-1 flex-1">
                    <Label
                      htmlFor={`pillar-${pillar.id}`}
                      className="cursor-pointer font-medium leading-none"
                    >
                      {pillar.name}
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      {pillar.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción / Marco Narrativo</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe el ritual, su significado y lo que el submiso debe hacer..."
              rows={4}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phase_id">Fase</Label>
              <Select
                value={formData.phase_id}
                onValueChange={(value) => setFormData({ ...formData, phase_id: value })}
              >
                <SelectTrigger id="phase_id">
                  <SelectValue placeholder="Seleccionar fase" />
                </SelectTrigger>
                <SelectContent>
                  {phases.map(phase => (
                    <SelectItem key={phase.id} value={phase.id}>
                      Fase {phase.phase_number}: {phase.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ritual_order">Orden en Fase</Label>
              <Input
                id="ritual_order"
                type="number"
                min="1"
                value={formData.ritual_order}
                onChange={(e) => setFormData({ ...formData, ritual_order: Number(e.target.value) })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="completion_count">Repeticiones</Label>
              <Input
                id="completion_count"
                type="number"
                min="1"
                value={formData.completion_count_required}
                onChange={(e) => setFormData({ ...formData, completion_count_required: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="unlock_condition">Condición de Desbloqueo</Label>
            <Input
              id="unlock_condition"
              value={formData.unlock_condition}
              onChange={(e) => setFormData({ ...formData, unlock_condition: e.target.value })}
              placeholder="previous_ritual_completed"
            />
            <p className="text-xs text-muted-foreground">
              Por defecto: "previous_ritual_completed" (completar ritual anterior)
            </p>
          </div>

          {formData.ritual_type === "confirmation" && (
            <div className="space-y-4 p-4 border border-accent/20 rounded-lg bg-card/30">
              <h4 className="font-semibold text-sm text-foreground">
                Configuración de Confirmación
              </h4>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="requires_input"
                  checked={ritualConfig.requires_input}
                  onCheckedChange={(checked) => 
                    setRitualConfig({ ...ritualConfig, requires_input: checked === true })
                  }
                />
                <Label htmlFor="requires_input" className="text-sm">
                  Requiere entrada de texto del usuario
                </Label>
              </div>

              {ritualConfig.requires_input && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="input_type">Tipo de Entrada</Label>
                    <Select
                      value={ritualConfig.input_type}
                      onValueChange={(value) => setRitualConfig({ ...ritualConfig, input_type: value })}
                    >
                      <SelectTrigger id="input_type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">Texto corto</SelectItem>
                        <SelectItem value="textarea">Texto largo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="input_label">Etiqueta de Entrada</Label>
                    <Input
                      id="input_label"
                      value={ritualConfig.input_label}
                      onChange={(e) => setRitualConfig({ ...ritualConfig, input_label: e.target.value })}
                      placeholder="¿Qué aprendiste?"
                    />
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="button_text">Texto del Botón</Label>
                <Input
                  id="button_text"
                  value={ritualConfig.button_text}
                  onChange={(e) => setRitualConfig({ ...ritualConfig, button_text: e.target.value })}
                  placeholder="Confirmar"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving} className="bg-primary hover:bg-primary/90">
              {saving ? "Guardando..." : ritual ? "Actualizar" : "Crear Ritual"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}