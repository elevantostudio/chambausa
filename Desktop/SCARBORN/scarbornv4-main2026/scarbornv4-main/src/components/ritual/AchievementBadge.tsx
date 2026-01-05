import { Award } from "lucide-react";
import { Card } from "@/components/ui/card";

interface AchievementBadgeProps {
  achievement: {
    achievement_title: string;
    achievement_description: string | null;
    icon_url: string | null;
    unlocked_at: string;
  };
}

export const AchievementBadge = ({ achievement }: AchievementBadgeProps) => {
  return (
    <Card className="border-amber-700/50 bg-amber-950/20 p-4 hover:scale-105 transition-transform">
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-full bg-amber-900/30 flex items-center justify-center flex-shrink-0">
          {achievement.icon_url ? (
            <img
              src={achievement.icon_url}
              alt={achievement.achievement_title}
              className="w-8 h-8 object-contain"
            />
          ) : (
            <Award className="w-6 h-6 text-amber-500" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-amber-400 text-sm mb-1">
            {achievement.achievement_title}
          </h4>
          {achievement.achievement_description && (
            <p className="text-xs text-amber-200/70 mb-2">
              {achievement.achievement_description}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Desbloqueado:{" "}
            {new Date(achievement.unlocked_at).toLocaleDateString("es-ES", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>
      </div>
    </Card>
  );
};
