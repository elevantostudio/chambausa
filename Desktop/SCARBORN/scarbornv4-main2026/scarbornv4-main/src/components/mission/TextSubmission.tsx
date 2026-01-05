import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface TextSubmissionProps {
  onSubmit: (file: undefined, text: string) => Promise<void>;
  isSubmitting: boolean;
}

export const TextSubmission = ({ onSubmit, isSubmitting }: TextSubmissionProps) => {
  const [text, setText] = useState("");

  const handleSubmit = async () => {
    if (!text.trim()) return;
    await onSubmit(undefined, text);
    setText("");
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="description">Descripción de Obediencia</Label>
        <Textarea
          id="description"
          placeholder="Describe cómo cumpliste la orden..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-[120px] mt-1"
          maxLength={1000}
        />
        <p className="text-xs text-muted-foreground mt-1">
          {text.length}/1000 caracteres
        </p>
      </div>
      <Button
        onClick={handleSubmit}
        disabled={!text.trim() || isSubmitting}
        className="w-full"
      >
        {isSubmitting ? "ENVIANDO..." : "ENVIAR EVIDENCIA"}
      </Button>
    </div>
  );
};
