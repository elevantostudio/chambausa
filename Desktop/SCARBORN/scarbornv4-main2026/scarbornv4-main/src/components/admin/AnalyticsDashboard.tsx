import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { KpiCard } from "./KpiCard";
import { 
  Users, 
  Eye, 
  Clock, 
  TrendingUp, 
  Activity,
  Globe,
  Monitor,
  Smartphone,
  Tablet
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from "recharts";

const COLORS = ['#ff4444', '#b8860b', '#8b0000', '#1a1a1a', '#666666'];

export function AnalyticsDashboard() {
  // Active users (last 5 minutes)
  const { data: activeUsers, isLoading: activeLoading } = useQuery({
    queryKey: ['analytics-active-users'],
    queryFn: async () => {
      const { data, error } = await supabase
        .rpc('get_active_users_count');
      
      if (error) throw error;
      return data || 0;
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Today's stats
  const { data: todayStats, isLoading: todayLoading } = useQuery({
    queryKey: ['analytics-today'],
    queryFn: async () => {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);

      const { data, error } = await supabase
        .rpc('get_visits_stats', {
          start_date: startOfDay.toISOString(),
          end_date: endOfDay.toISOString(),
        });

      if (error) throw error;
      return data?.[0] || {
        total_visits: 0,
        unique_visitors: 0,
        total_page_views: 0,
        avg_session_duration: 0,
        avg_pages_per_session: 0,
      };
    },
  });

  // Last 7 days visits trend
  const { data: visitsTrend, isLoading: trendLoading } = useQuery({
    queryKey: ['analytics-visits-trend'],
    queryFn: async () => {
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        const nextDay = new Date(date);
        nextDay.setDate(nextDay.getDate() + 1);

        const { data, error } = await supabase
          .rpc('get_visits_stats', {
            start_date: date.toISOString(),
            end_date: nextDay.toISOString(),
          });

        if (!error && data?.[0]) {
          days.push({
            date: date.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' }),
            visits: Number(data[0].total_visits) || 0,
            visitors: Number(data[0].unique_visitors) || 0,
            pageViews: Number(data[0].total_page_views) || 0,
          });
        }
      }
      return days;
    },
  });

  // Top pages
  const { data: topPages, isLoading: topPagesLoading } = useQuery({
    queryKey: ['analytics-top-pages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('analytics_page_views')
        .select('page_path, page_title')
        .gte('viewed_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

      if (error) throw error;

      const pageMap = new Map<string, { path: string; title: string; views: number }>();
      
      data?.forEach(view => {
        const path = view.page_path;
        const current = pageMap.get(path) || { 
          path, 
          title: view.page_title || path, 
          views: 0 
        };
        current.views++;
        pageMap.set(path, current);
      });

      return Array.from(pageMap.values())
        .sort((a, b) => b.views - a.views)
        .slice(0, 10);
    },
  });

  // Device types
  const { data: deviceTypes, isLoading: deviceLoading } = useQuery({
    queryKey: ['analytics-device-types'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('analytics_sessions')
        .select('device_type')
        .gte('started_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

      if (error) throw error;

      const deviceMap = new Map<string, number>();
      data?.forEach(session => {
        const device = session.device_type || 'unknown';
        deviceMap.set(device, (deviceMap.get(device) || 0) + 1);
      });

      return Array.from(deviceMap.entries()).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
      }));
    },
  });

  // Recent events
  const { data: recentEvents, isLoading: eventsLoading } = useQuery({
    queryKey: ['analytics-recent-events'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('analytics_events')
        .select('event_name, event_category, created_at')
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      return data || [];
    },
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  if (todayLoading || activeLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          title="Usuarios Activos"
          value={activeUsers?.toString() || '0'}
          icon={Activity}
          description="Últimos 5 min"
          trend={null}
        />
        <KpiCard
          title="Visitas Hoy"
          value={todayStats?.total_visits?.toString() || '0'}
          icon={Eye}
          description="Sesiones iniciadas"
          trend={null}
        />
        <KpiCard
          title="Visitantes Únicos"
          value={todayStats?.unique_visitors?.toString() || '0'}
          icon={Users}
          description="Usuarios únicos"
          trend={null}
        />
        <KpiCard
          title="Páginas Vistas"
          value={todayStats?.total_page_views?.toString() || '0'}
          icon={Globe}
          description="Total hoy"
          trend={null}
        />
        <KpiCard
          title="Duración Promedio"
          value={`${Math.floor((todayStats?.avg_session_duration || 0) / 60)}m ${Math.floor((todayStats?.avg_session_duration || 0) % 60)}s`}
          icon={Clock}
          description="Por sesión"
          trend={null}
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Visits Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Visitas - Últimos 7 Días</CardTitle>
            <CardDescription>Tendencia de visitas y visitantes únicos</CardDescription>
          </CardHeader>
          <CardContent>
            {trendLoading ? (
              <Skeleton className="h-64" />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={visitsTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="visits" 
                    stroke="#ff4444" 
                    name="Visitas"
                    strokeWidth={2}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="visitors" 
                    stroke="#b8860b" 
                    name="Visitantes"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Device Types */}
        <Card>
          <CardHeader>
            <CardTitle>Tipos de Dispositivo</CardTitle>
            <CardDescription>Distribución en últimos 7 días</CardDescription>
          </CardHeader>
          <CardContent>
            {deviceLoading ? (
              <Skeleton className="h-64" />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={deviceTypes}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {deviceTypes?.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Pages */}
      <Card>
        <CardHeader>
          <CardTitle>Páginas Más Visitadas</CardTitle>
          <CardDescription>Últimos 7 días</CardDescription>
        </CardHeader>
        <CardContent>
          {topPagesLoading ? (
            <Skeleton className="h-64" />
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={topPages} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="title" type="category" width={150} />
                <Tooltip />
                <Bar dataKey="views" fill="#ff4444" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Recent Events */}
      <Card>
        <CardHeader>
          <CardTitle>Eventos Recientes</CardTitle>
          <CardDescription>Últimos eventos registrados</CardDescription>
        </CardHeader>
        <CardContent>
          {eventsLoading ? (
            <Skeleton className="h-32" />
          ) : (
            <div className="space-y-2">
              {recentEvents?.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  No hay eventos recientes
                </p>
              ) : (
                recentEvents?.slice(0, 10).map((event, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 border rounded"
                  >
                    <div>
                      <p className="font-medium">{event.event_name}</p>
                      {event.event_category && (
                        <p className="text-sm text-muted-foreground">
                          {event.event_category}
                        </p>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {new Date(event.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

