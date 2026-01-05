import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useActiveCommands } from "@/hooks/useActiveCommands";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { CommandCard } from "@/components/mission/CommandCard";

export default function Missions() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: activeCommands, isLoading } = useActiveCommands(user?.id);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Cargando órdenes...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src="/logo_Scarborn_Oct_2025.png" 
              alt="Scarborn Protocol"
              className="h-10 md:h-12 w-auto"
            />
            <div>
              <h1 className="text-2xl font-cinzel text-ritual">ÓRDENES DE INFILTRACIÓN</h1>
              <p className="text-sm text-muted-foreground">El protocolo espera tu obediencia</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => navigate("/")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {!activeCommands || activeCommands.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-xl text-muted-foreground">
              No hay órdenes de infiltración activas
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              El protocolo te contactará cuando sea necesario
            </p>
          </div>
        ) : (
          <div className="grid gap-6 max-w-2xl mx-auto">
            {activeCommands.map((assignment) => (
              <CommandCard
                key={assignment.id}
                assignment={assignment}
                userId={user!.id}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
