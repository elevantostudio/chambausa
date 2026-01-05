import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Clock, Zap } from "lucide-react";
import { useSubmitCommand } from "@/hooks/useSubmitCommand";
import { PhotoSubmission } from "./PhotoSubmission";
import { AudioSubmission } from "./AudioSubmission";
import { TextSubmission } from "./TextSubmission";

interface CommandCardProps {
  assignment: any;
  userId: string;
}

export const CommandCard = ({ assignment, userId }: CommandCardProps) => {
  const [timeLeft, setTimeLeft] = useState<string>("");
  const [timePercentage, setTimePercentage] = useState<number>(100);
  const [isCompleted, setIsCompleted] = useState(false);
  const submitCommand = useSubmitCommand();

  const command = assignment.command;

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date().getTime();
      const assigned = new Date(assignment.assigned_at).getTime();
      const expires = new Date(assignment.expires_at).getTime();
      const totalTime = expires - assigned;
      const remaining = expires - now;

      if (remaining <= 0) {
        setTimeLeft("EXPIRADA");
        setTimePercentage(0);
        return;
      }

      const hours = Math.floor(remaining / (1000 * 60 * 60));
      const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((remaining % (1000 * 60)) / 1000);

      setTimeLeft(`${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`);
      setTimePercentage((remaining / totalTime) * 100);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [assignment]);

  const handleSubmit = async (file?: Blob, text?: string) => {
    await submitCommand.mutateAsync({
      assignmentId: assignment.id,
      userId,
      commandId: command.id,
      submissionType: command.proof_type,
      submissionFile: file,
      submissionText: text,
      assignedAt: assignment.assigned_at,
      expiresAt: assignment.expires_at,
      obediencePoints: command.obedience_points,
      quickCompletionBonus: command.quick_completion_bonus,
    });
  };

  const getCountdownColor = () => {
    if (timePercentage > 50) return "text-green-500";
    if (timePercentage > 25) return "text-yellow-500";
    return "text-red-500 animate-pulse";
  };

  return (
    <Card className="border-ritual bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="flex items-center gap-2 text-ritual">
              <Zap className="h-5 w-5" />
              ORDEN DE INFILTRACIÓN
            </CardTitle>
            <CardDescription className="mt-2">
              {command.command_text}
            </CardDescription>
          </div>
          <Badge variant="outline" className="ml-2">
            {command.proof_type}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className={`flex items-center gap-2 text-2xl font-mono font-bold ${getCountdownColor()}`}>
          <Clock className="h-6 w-6" />
          {timeLeft}
        </div>

        {command.proof_type === "photo" && (
          <PhotoSubmission onSubmit={handleSubmit} isSubmitting={submitCommand.isPending} />
        )}

        {command.proof_type === "audio" && (
          <AudioSubmission onSubmit={handleSubmit} isSubmitting={submitCommand.isPending} />
        )}

        {command.proof_type === "text" && (
          <TextSubmission onSubmit={handleSubmit} isSubmitting={submitCommand.isPending} />
        )}

        {command.proof_type === "mark_complete" && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="complete"
                checked={isCompleted}
                onCheckedChange={(checked) => setIsCompleted(checked as boolean)}
              />
              <Label htmlFor="complete" className="text-sm cursor-pointer">
                He cumplido esta orden
              </Label>
            </div>
            <Button
              onClick={() => handleSubmit()}
              disabled={!isCompleted || submitCommand.isPending}
              className="w-full"
            >
              {submitCommand.isPending ? "CONFIRMANDO..." : "CONFIRMAR OBEDIENCIA"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
