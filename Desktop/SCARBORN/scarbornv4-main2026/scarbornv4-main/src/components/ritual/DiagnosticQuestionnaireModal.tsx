import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

interface Question {
  id: string;
  question_order: number;
  question_text: string;
  question_type: 'open' | 'single_choice' | 'multiple_choice';
  options: string[] | null;
}

interface DiagnosticQuestionnaireModalProps {
  isOpen: boolean;
  questions: Question[];
  onSubmit: (responses: Array<{
    question_id: string;
    response_text?: string;
    response_choices?: string[];
  }>) => Promise<void>;
}

export const DiagnosticQuestionnaireModal = ({
  isOpen,
  questions,
  onSubmit
}: DiagnosticQuestionnaireModalProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState<Record<string, {
    text?: string;
    choices?: string[];
  }>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  if (!questions || questions.length === 0) return null;

  const currentQuestion = questions[currentStep];
  const progress = ((currentStep + 1) / questions.length) * 100;
  const isLastQuestion = currentStep === questions.length - 1;
  const currentResponse = responses[currentQuestion.id];

  const isCurrentQuestionAnswered = () => {
    if (!currentResponse) return false;
    
    if (currentQuestion.question_type === 'open') {
      return !!currentResponse.text?.trim();
    } else if (currentQuestion.question_type === 'single_choice') {
      return !!currentResponse.text;
    } else {
      return !!currentResponse.choices && currentResponse.choices.length > 0;
    }
  };

  const handleTextChange = (text: string) => {
    setResponses(prev => ({
      ...prev,
      [currentQuestion.id]: { text }
    }));
  };

  const handleSingleChoice = (value: string) => {
    setResponses(prev => ({
      ...prev,
      [currentQuestion.id]: { text: value }
    }));
  };

  const handleMultipleChoice = (option: string, checked: boolean) => {
    setResponses(prev => {
      const current = prev[currentQuestion.id]?.choices || [];
      const updated = checked
        ? [...current, option]
        : current.filter(c => c !== option);
      
      return {
        ...prev,
        [currentQuestion.id]: { choices: updated }
      };
    });
  };

  const handleNext = () => {
    if (!isCurrentQuestionAnswered()) {
      toast({
        title: "Respuesta requerida",
        description: "Por favor responde la pregunta antes de continuar.",
        variant: "destructive"
      });
      return;
    }

    if (isLastQuestion) {
      handleSubmit();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const formattedResponses = questions.map(q => {
        const response = responses[q.id];
        const formatted: any = {
          question_id: q.id
        };
        
        // Enviar SOLO el campo relevante según el tipo de pregunta
        if (q.question_type === 'multiple_choice') {
          formatted.response_choices = response?.choices || [];
        } else {
          // Para 'open' y 'single_choice' usar response_text
          formatted.response_text = response?.text || '';
        }
        
        return formatted;
      });

      await onSubmit(formattedResponses);

      toast({
        title: "Diagnóstico completado",
        description: "Tus respuestas han sido registradas exitosamente.",
      });
    } catch (error) {
      console.error('Error submitting diagnostic:', error);
      toast({
        title: "Error",
        description: "Hubo un problema al enviar tus respuestas. Intenta nuevamente.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} modal>
      <DialogContent 
        className="max-w-2xl max-h-[90vh] overflow-y-auto [&>button]:hidden"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <div className="space-y-6 py-4">
          {/* Header con progreso */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-foreground">
                DIAGNÓSTICO INICIAL
              </h2>
              <span className="text-sm text-muted-foreground">
                {currentStep + 1} de {questions.length}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Pregunta actual */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">
              {currentQuestion.question_text}
            </h3>

            {/* Pregunta abierta */}
            {currentQuestion.question_type === 'open' && (
              <Textarea
                value={currentResponse?.text || ''}
                onChange={(e) => handleTextChange(e.target.value)}
                placeholder="Escribe tu respuesta aquí..."
                className="min-h-[150px] resize-none"
              />
            )}

            {/* Opción única */}
            {currentQuestion.question_type === 'single_choice' && currentQuestion.options && (
              <RadioGroup
                value={currentResponse?.text || ''}
                onValueChange={handleSingleChoice}
                className="space-y-3"
              >
                {currentQuestion.options.map((option) => (
                  <div key={option} className="flex items-center space-x-3">
                    <RadioGroupItem value={option} id={option} />
                    <Label htmlFor={option} className="cursor-pointer flex-1">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )}

            {/* Opción múltiple */}
            {currentQuestion.question_type === 'multiple_choice' && currentQuestion.options && (
              <div className="space-y-3">
                {currentQuestion.options.map((option) => (
                  <div key={option} className="flex items-center space-x-3">
                    <Checkbox
                      id={option}
                      checked={currentResponse?.choices?.includes(option) || false}
                      onCheckedChange={(checked) => 
                        handleMultipleChoice(option, checked as boolean)
                      }
                    />
                    <Label htmlFor={option} className="cursor-pointer flex-1">
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Botones de navegación */}
          <div className="flex justify-between pt-4 border-t border-border">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0 || isSubmitting}
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Anterior
            </Button>

            <Button
              onClick={handleNext}
              disabled={!isCurrentQuestionAnswered() || isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Enviando...
                </>
              ) : isLastQuestion ? (
                'Enviar'
              ) : (
                <>
                  Siguiente
                  <ChevronRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
