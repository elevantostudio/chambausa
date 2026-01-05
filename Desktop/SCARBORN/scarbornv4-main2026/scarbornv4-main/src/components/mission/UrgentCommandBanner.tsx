import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useActiveCommands } from "@/hooks/useActiveCommands";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

interface UrgentCommandBannerProps {
  userId: string;
}

export const UrgentCommandBanner = ({ userId }: UrgentCommandBannerProps) => {
  const navigate = useNavigate();
  const { data: activeCommands, isLoading, error } = useActiveCommands(userId);
  const [timeLeft, setTimeLeft] = useState<string>("");

  // Debug logging
  useEffect(() => {
    console.log("UrgentCommandBanner - userId:", userId);
    console.log("UrgentCommandBanner - activeCommands:", activeCommands);
    console.log("UrgentCommandBanner - isLoading:", isLoading);
    console.log("UrgentCommandBanner - error:", error);
  }, [userId, activeCommands, isLoading, error]);

  useEffect(() => {
    if (!activeCommands || activeCommands.length === 0) return;

    const updateCountdown = () => {
      const mostUrgent = activeCommands[0];
      const now = new Date().getTime();
      const expires = new Date(mostUrgent.expires_at).getTime();
      const diff = expires - now;

      if (diff <= 0) {
        setTimeLeft("EXPIRADA");
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(`${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [activeCommands]);

  if (!activeCommands || activeCommands.length === 0) return null;

  return (
    <div className="bg-destructive text-destructive-foreground py-3 px-4 shadow-lg border-b-2 border-destructive/50 animate-pulse">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AlertCircle className="h-5 w-5 animate-pulse" />
          <div>
            <div className="font-bold text-sm">🚨 ORDEN DE INFILTRACIÓN ACTIVA</div>
            <div className="text-xs opacity-90">{activeCommands.length} orden{activeCommands.length > 1 ? "es" : ""} pendiente{activeCommands.length > 1 ? "s" : ""}</div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs opacity-75">TIEMPO RESTANTE</div>
            <div className="text-xl font-mono font-bold">{timeLeft}</div>
          </div>
          <Button
            onClick={() => navigate("/missions")}
            variant="secondary"
            className="bg-background text-foreground hover:bg-background/90"
          >
            VER ORDEN
          </Button>
        </div>
      </div>
    </div>
  );
};
