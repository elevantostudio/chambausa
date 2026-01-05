import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { RitualManagement } from "@/components/admin/RitualManagement";
import { UserTable } from "@/components/admin/UserTable";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AnalyticsDashboard } from "@/components/admin/AnalyticsDashboard";
import { TriggerPostcardManagement } from "@/components/admin/TriggerPostcardManagement";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Users, BookOpen, LogOut, BarChart3, MessageSquare, Zap, ClipboardList, FileText, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { CommandGenerator } from "@/components/admin/CommandGenerator";
import { CommandsList } from "@/components/admin/CommandsList";
import { DiagnosticManagement } from "@/components/admin/DiagnosticManagement";
import { RitualResponsesManagement } from "@/components/admin/RitualResponsesManagement";

export default function Admin() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signOut } = useAuth();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkAdminAccess();
  }, []);

  const checkAdminAccess = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Acceso denegado",
          description: "Debes iniciar sesión",
          variant: "destructive"
        });
        navigate("/auth");
        return;
      }

      const { data, error } = await supabase
        .rpc("has_role", { _user_id: user.id, _role: "admin" });

      if (error) throw error;

      if (!data) {
        toast({
          title: "Acceso denegado",
          description: "No tienes permisos de administrador",
          variant: "destructive"
        });
        navigate("/");
        return;
      }

      setIsAdmin(true);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Verificando acceso...</p>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src="/logo_Scarborn_Oct_2025.png" 
              alt="Scarborn Protocol"
              className="h-10 md:h-12 w-auto"
            />
            <div>
              <h1 className="text-3xl font-cinzel text-ritual">EL SANCTUM</h1>
              <p className="text-sm text-muted-foreground">Panel de Administración</p>
            </div>
          </div>
          <Button 
            variant="outline" 
            onClick={signOut}
            className="gap-2"
          >
            <LogOut className="h-4 w-4" />
            Cerrar Sesión
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="grid w-full max-w-6xl mx-auto mb-8 grid-cols-8">
            <TabsTrigger value="dashboard" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-2">
              <Users className="h-4 w-4" />
              Usuarias
            </TabsTrigger>
            <TabsTrigger value="rituals" className="gap-2">
              <BookOpen className="h-4 w-4" />
              Rituales
            </TabsTrigger>
            <TabsTrigger value="postcards" className="gap-2">
              <MessageSquare className="h-4 w-4" />
              Postcards
            </TabsTrigger>
            <TabsTrigger value="commands" className="gap-2">
              <Zap className="h-4 w-4" />
              Órdenes
            </TabsTrigger>
            <TabsTrigger value="diagnostic" className="gap-2">
              <ClipboardList className="h-4 w-4" />
              Diagnóstico
            </TabsTrigger>
            <TabsTrigger value="responses" className="gap-2">
              <FileText className="h-4 w-4" />
              Respuestas
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <AdminDashboard />
          </TabsContent>

          <TabsContent value="analytics">
            <AnalyticsDashboard />
          </TabsContent>

          <TabsContent value="users">
            <UserTable />
          </TabsContent>

          <TabsContent value="rituals">
            <RitualManagement />
          </TabsContent>

          <TabsContent value="postcards">
            <TriggerPostcardManagement />
          </TabsContent>

          <TabsContent value="commands">
            <div className="space-y-6">
              <CommandGenerator />
              <CommandsList />
            </div>
          </TabsContent>

          <TabsContent value="diagnostic">
            <DiagnosticManagement />
          </TabsContent>

          <TabsContent value="responses">
            <RitualResponsesManagement />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}