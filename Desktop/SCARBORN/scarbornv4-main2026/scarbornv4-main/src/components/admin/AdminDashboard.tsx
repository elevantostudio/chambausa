import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { KpiCard } from "./KpiCard";
import { Users, BookCheck, Trophy, TrendingUp, Activity, Calendar, CheckCircle, ClipboardCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, LineChart, Line, Legend } from "recharts";

export function AdminDashboard() {
  // General stats
  const { data: generalStats, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-general-stats'],
    queryFn: async () => {
      const { data: submissives, error: subError } = await supabase
        .from('user_roles')
        .select('user_id', { count: 'exact' })
        .eq('role', 'submissive');

      const { data: ritualLogs, error: ritualError } = await supabase
        .from('user_ritual_logs')
        .select('id', { count: 'exact' });

      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('obedience_score, obedience_streak, updated_at')
        .gt('updated_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

      if (subError || ritualError || profilesError) throw subError || ritualError || profilesError;

      const avgObedience = profiles?.reduce((acc, p) => acc + (Number(p.obedience_score) || 0), 0) / (profiles?.length || 1);

      return {
        totalSubmissives: submissives?.length || 0,
        ritualsCompleted: ritualLogs?.length || 0,
        avgObedience: avgObedience.toFixed(1),
        activeSubmissives: profiles?.length || 0,
      };
    },
  });

  // Onboarding stats
  const { data: onboardingStats, isLoading: onboardingLoading } = useQuery({
    queryKey: ['admin-onboarding-stats'],
    queryFn: async () => {
      // Usuarios que aceptaron términos
      const { count: termsAccepted } = await supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .not('terms_accepted_at', 'is', null);
      
      // Usuarios que completaron diagnóstico
      const { count: diagnosticCompleted } = await supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .not('diagnostic_completed_at', 'is', null);
      
      // Usuarios pendientes de diagnóstico (aceptaron términos pero no diagnóstico)
      const { count: diagnosticPending } = await supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .not('terms_accepted_at', 'is', null)
        .is('diagnostic_completed_at', null);

      return {
        termsAccepted: termsAccepted || 0,
        diagnosticCompleted: diagnosticCompleted || 0,
        diagnosticPending: diagnosticPending || 0
      };
    },
  });

  // Phase distribution
  const { data: phaseDistribution, isLoading: phaseLoading } = useQuery({
    queryKey: ['admin-phase-distribution'],
    queryFn: async () => {
      // Fetch all profiles with their phases
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('current_phase_id')
        .not('current_phase_id', 'is', null);

      if (profilesError) {
        console.error('Phase distribution profiles error:', profilesError);
        throw profilesError;
      }

      // Fetch all phases
      const { data: phases, error: phasesError } = await supabase
        .from('phases')
        .select('id, phase_number, title');

      if (phasesError) {
        console.error('Phase distribution phases error:', phasesError);
        throw phasesError;
      }

      if (!profiles || profiles.length === 0 || !phases || phases.length === 0) {
        console.log('No phase distribution data');
        return [];
      }

      // Create phase lookup
      const phaseLookup = phases.reduce((acc: any, phase: any) => {
        acc[phase.id] = phase;
        return acc;
      }, {});

      // Count profiles per phase
      const distribution = profiles.reduce((acc: any, profile: any) => {
        const phase = phaseLookup[profile.current_phase_id];
        if (phase) {
          const phaseName = `Fase ${phase.phase_number}`;
          acc[phaseName] = (acc[phaseName] || 0) + 1;
        }
        return acc;
      }, {});

      return Object.entries(distribution).map(([name, value]) => ({ name, value }));
    },
  });

  // Top obedience
  const { data: topObedience, isLoading: topLoading } = useQuery({
    queryKey: ['admin-top-obedience'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('civil_name, submissive_name, obedience_score, obedience_streak')
        .order('obedience_score', { ascending: false })
        .limit(5);

      if (error) throw error;

      return data.map(p => ({
        name: p.submissive_name || p.civil_name || 'Anónima',
        obedience: Number(p.obedience_score) || 0,
        streak: p.obedience_streak || 0,
      }));
    },
  });

  // Daily activity (last 30 days)
  const { data: dailyActivity, isLoading: activityLoading } = useQuery({
    queryKey: ['admin-daily-activity'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_ritual_logs')
        .select('completed_at')
        .gte('completed_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      if (error) throw error;

      const activityMap = data.reduce((acc: any, log: any) => {
        const date = new Date(log.completed_at).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      }, {});

      return Object.entries(activityMap)
        .map(([date, count]) => ({ date, count }))
        .slice(-14); // Last 14 days for better visualization
    },
  });

  // Recent completions
  const { data: recentCompletions, isLoading: recentLoading } = useQuery({
    queryKey: ['admin-recent-completions'],
    queryFn: async () => {
      // Fetch recent ritual logs
      const { data: logs, error: logsError } = await supabase
        .from('user_ritual_logs')
        .select('id, completed_at, obedience_rating, user_id, ritual_id')
        .order('completed_at', { ascending: false })
        .limit(10);

      if (logsError) {
        console.error('Recent completions logs error:', logsError);
        throw logsError;
      }

      if (!logs || logs.length === 0) {
        console.log('No recent completions data');
        return [];
      }

      // Fetch related profiles
      const userIds = [...new Set(logs.map(log => log.user_id))];
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, civil_name, submissive_name')
        .in('id', userIds);

      if (profilesError) {
        console.error('Recent completions profiles error:', profilesError);
      }

      // Fetch related rituals
      const ritualIds = [...new Set(logs.map(log => log.ritual_id))];
      const { data: rituals, error: ritualsError } = await supabase
        .from('rituals')
        .select('id, title')
        .in('id', ritualIds);

      if (ritualsError) {
        console.error('Recent completions rituals error:', ritualsError);
      }

      // Create lookups
      const profileLookup = (profiles || []).reduce((acc: any, p: any) => {
        acc[p.id] = p;
        return acc;
      }, {});

      const ritualLookup = (rituals || []).reduce((acc: any, r: any) => {
        acc[r.id] = r;
        return acc;
      }, {});

      // Combine data
      return logs.map(log => ({
        completed_at: log.completed_at,
        obedience_rating: log.obedience_rating,
        profiles: profileLookup[log.user_id] || null,
        rituals: ritualLookup[log.ritual_id] || null,
      }));
    },
  });

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', '#8b5cf6', '#ec4899'];

  if (statsLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard
          title="Total Sumisas"
          value={generalStats?.totalSubmissives || 0}
          icon={Users}
          gradient="from-primary/20 to-primary/5"
        />
        <KpiCard
          title="Rituales Completados"
          value={generalStats?.ritualsCompleted || 0}
          icon={BookCheck}
          gradient="from-secondary/20 to-secondary/5"
        />
        <KpiCard
          title="Obediencia Promedio"
          value={generalStats?.avgObedience || '0.0'}
          icon={Trophy}
          gradient="from-accent/20 to-accent/5"
        />
        <KpiCard
          title="Activas (7 días)"
          value={generalStats?.activeSubmissives || 0}
          icon={Activity}
          gradient="from-purple-500/20 to-purple-500/5"
        />
        <KpiCard
          title="Términos Aceptados"
          value={onboardingStats?.termsAccepted || 0}
          icon={CheckCircle}
          gradient="from-green-500/20 to-green-500/5"
        />
        <KpiCard
          title="Diagnóstico Completo"
          value={onboardingStats?.diagnosticCompleted || 0}
          icon={ClipboardCheck}
          gradient="from-blue-500/20 to-blue-500/5"
        />
      </div>

      {/* Onboarding Funnel */}
      <Card className="p-6 bg-card border-primary/30">
        <h3 className="text-lg font-semibold mb-4 text-foreground">
          Embudo de Onboarding
        </h3>
        {onboardingLoading ? (
          <Skeleton className="h-32" />
        ) : (
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-foreground">Total Registradas</span>
                <span className="font-semibold text-foreground">{generalStats?.totalSubmissives || 0}</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{width: '100%'}}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-foreground">Términos Aceptados</span>
                <span className="font-semibold text-green-500">{onboardingStats?.termsAccepted || 0}</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-500 transition-all" 
                  style={{width: `${((onboardingStats?.termsAccepted || 0) / (generalStats?.totalSubmissives || 1) * 100)}%`}}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-foreground">Diagnóstico Completo</span>
                <span className="font-semibold text-blue-500">{onboardingStats?.diagnosticCompleted || 0}</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all" 
                  style={{width: `${((onboardingStats?.diagnosticCompleted || 0) / (generalStats?.totalSubmissives || 1) * 100)}%`}}
                ></div>
              </div>
            </div>
            
            <div className="pt-2 border-t border-border">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Pendientes de Diagnóstico</span>
                <span className="font-semibold text-yellow-500">{onboardingStats?.diagnosticPending || 0}</span>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Phase Distribution */}
        <Card className="p-6 bg-card border-primary/30">
          <h3 className="text-lg font-semibold mb-4 text-foreground">Distribución por Fases</h3>
          {phaseLoading ? (
            <Skeleton className="h-64" />
          ) : phaseDistribution && phaseDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={phaseDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {phaseDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              No hay datos disponibles
            </div>
          )}
        </Card>

        {/* Top Obedience */}
        <Card className="p-6 bg-card border-primary/30">
          <h3 className="text-lg font-semibold mb-4 text-foreground">Top 5 Obediencia</h3>
          {topLoading ? (
            <Skeleton className="h-64" />
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={topObedience}>
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))' 
                  }}
                />
                <Bar dataKey="obedience" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Daily Activity */}
        <Card className="p-6 bg-card border-primary/30 lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4 text-foreground">Actividad Reciente (14 días)</h3>
          {activityLoading ? (
            <Skeleton className="h-64" />
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={dailyActivity}>
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))' 
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  name="Rituales Completados"
                  dot={{ fill: 'hsl(var(--primary))' }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* Recent Activity Table */}
      <Card className="p-6 bg-card border-primary/30">
        <h3 className="text-lg font-semibold mb-4 text-foreground flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Últimos Rituales Completados
        </h3>
        {recentLoading ? (
          <Skeleton className="h-64" />
        ) : recentCompletions && recentCompletions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">Fecha</th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">Sumisa</th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">Ritual</th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">Calificación</th>
                </tr>
              </thead>
              <tbody>
                {recentCompletions.map((completion, index) => (
                  <tr key={index} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                    <td className="py-3 px-4 text-sm">
                      {new Date(completion.completed_at).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      {(completion.profiles as any)?.submissive_name || (completion.profiles as any)?.civil_name || 'Anónima'}
                    </td>
                    <td className="py-3 px-4 text-sm">{(completion.rituals as any)?.title}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/20 text-primary">
                        {completion.obedience_rating ? `${Number(completion.obedience_rating).toFixed(1)}%` : 'N/A'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="h-32 flex items-center justify-center text-muted-foreground">
            No hay rituales completados recientes
          </div>
        )}
      </Card>
    </div>
  );
}
