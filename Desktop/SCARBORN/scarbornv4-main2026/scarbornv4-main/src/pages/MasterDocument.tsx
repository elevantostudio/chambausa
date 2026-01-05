import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

const MasterDocument = () => {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Master Document - Scarborn Protocol</h1>
          <p className="text-muted-foreground">Documentación técnica completa del sistema</p>
        </div>

        <ScrollArea className="h-[calc(100vh-200px)]">
          <div className="space-y-8 pr-4">
            
            {/* DATABASE ARCHITECTURE */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">1. Arquitectura de Base de Datos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                
                <div>
                  <h3 className="text-xl font-semibold mb-3">1.1 Tabla: profiles</h3>
                  <p className="text-sm text-muted-foreground mb-3">Almacena información de usuarios y su progreso</p>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                    <div className="space-y-1">
                      <div><Badge variant="outline">id</Badge> uuid (PK) - ID del usuario</div>
                      <div><Badge variant="outline">email</Badge> text - Email del usuario</div>
                      <div><Badge variant="outline">civil_name</Badge> text - Nombre civil</div>
                      <div><Badge variant="outline">submissive_name</Badge> text - Nombre sumiso</div>
                      <div><Badge variant="outline">current_phase_id</Badge> uuid (FK) - Fase actual</div>
                      <div><Badge variant="outline">obedience_score</Badge> numeric - Puntuación de obediencia</div>
                      <div><Badge variant="outline">obedience_streak</Badge> integer - Racha de obediencia</div>
                      <div><Badge variant="outline">terms_accepted_at</Badge> timestamp - Fecha aceptación términos</div>
                      <div><Badge variant="outline">diagnostic_completed_at</Badge> timestamp - Fecha diagnóstico</div>
                      <div><Badge variant="outline">created_at</Badge> timestamp</div>
                      <div><Badge variant="outline">updated_at</Badge> timestamp</div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold">RLS Policies:</p>
                    <ul className="text-sm list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Users can view/update own profile</li>
                      <li>Admins can view/update all profiles</li>
                      <li>Users can insert own profile</li>
                      <li>Admins can delete profiles</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-xl font-semibold mb-3">1.2 Tabla: user_roles</h3>
                  <p className="text-sm text-muted-foreground mb-3">Sistema de roles de usuario (admin/submissive)</p>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                    <div className="space-y-1">
                      <div><Badge variant="outline">id</Badge> uuid (PK)</div>
                      <div><Badge variant="outline">user_id</Badge> uuid (FK) - Referencia a auth.users</div>
                      <div><Badge variant="outline">role</Badge> app_role ENUM ('admin', 'submissive')</div>
                      <div><Badge variant="outline">assigned_at</Badge> timestamp</div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold">RLS Policies:</p>
                    <ul className="text-sm list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Users can view own roles</li>
                      <li>Only admins can assign/delete roles</li>
                      <li>Admins can view all roles</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-xl font-semibold mb-3">1.3 Tabla: phases</h3>
                  <p className="text-sm text-muted-foreground mb-3">Fases del protocolo de entrenamiento</p>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                    <div className="space-y-1">
                      <div><Badge variant="outline">id</Badge> uuid (PK)</div>
                      <div><Badge variant="outline">phase_number</Badge> integer - Número de fase</div>
                      <div><Badge variant="outline">title</Badge> text - Título de la fase</div>
                      <div><Badge variant="outline">description</Badge> text - Descripción</div>
                      <div><Badge variant="outline">narrative_intro</Badge> text - Introducción narrativa</div>
                      <div><Badge variant="outline">is_active</Badge> boolean - Estado activo</div>
                      <div><Badge variant="outline">created_at</Badge> timestamp</div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold">RLS Policies:</p>
                    <ul className="text-sm list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Authenticated users can view phases</li>
                      <li>Only admins can manage phases</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-xl font-semibold mb-3">1.4 Tabla: rituals</h3>
                  <p className="text-sm text-muted-foreground mb-3">Rituales asociados a cada fase</p>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                    <div className="space-y-1">
                      <div><Badge variant="outline">id</Badge> uuid (PK)</div>
                      <div><Badge variant="outline">phase_id</Badge> uuid (FK) - Fase a la que pertenece</div>
                      <div><Badge variant="outline">title</Badge> text - Título del ritual</div>
                      <div><Badge variant="outline">description</Badge> text - Descripción</div>
                      <div><Badge variant="outline">ritual_type</Badge> text - Tipo (protocol/custom)</div>
                      <div><Badge variant="outline">ritual_order</Badge> integer - Orden de ejecución</div>
                      <div><Badge variant="outline">ritual_config</Badge> jsonb - Configuración JSON</div>
                      <div><Badge variant="outline">pillars</Badge> text[] - Pilares asociados</div>
                      <div><Badge variant="outline">unlock_condition</Badge> text - Condición de desbloqueo</div>
                      <div><Badge variant="outline">completion_count_required</Badge> integer - Completaciones requeridas</div>
                      <div><Badge variant="outline">created_at</Badge> timestamp</div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold">RLS Policies:</p>
                    <ul className="text-sm list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Authenticated users can view rituals</li>
                      <li>Only admins can manage rituals</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-xl font-semibold mb-3">1.5 Tabla: user_ritual_logs</h3>
                  <p className="text-sm text-muted-foreground mb-3">Registro de completación de rituales</p>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                    <div className="space-y-1">
                      <div><Badge variant="outline">id</Badge> uuid (PK)</div>
                      <div><Badge variant="outline">user_id</Badge> uuid (FK) - Usuario que completa</div>
                      <div><Badge variant="outline">ritual_id</Badge> uuid (FK) - Ritual completado</div>
                      <div><Badge variant="outline">completed_at</Badge> timestamp - Fecha de completación</div>
                      <div><Badge variant="outline">obedience_rating</Badge> numeric - Rating de obediencia</div>
                      <div><Badge variant="outline">completion_data</Badge> jsonb - Datos adicionales (audio_url, photo_url, etc.)</div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold">RLS Policies:</p>
                    <ul className="text-sm list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Users can create own ritual logs</li>
                      <li>Users can view own ritual logs</li>
                      <li>Admins can view all ritual logs</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-xl font-semibold mb-3">1.6 Tabla: ritual_overrides</h3>
                  <p className="text-sm text-muted-foreground mb-3">Sobreescrituras de acceso a rituales</p>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                    <div className="space-y-1">
                      <div><Badge variant="outline">id</Badge> uuid (PK)</div>
                      <div><Badge variant="outline">user_id</Badge> uuid (FK)</div>
                      <div><Badge variant="outline">ritual_id</Badge> uuid (FK)</div>
                      <div><Badge variant="outline">is_unlocked</Badge> boolean - Desbloqueado manualmente</div>
                      <div><Badge variant="outline">is_locked</Badge> boolean - Bloqueado manualmente</div>
                      <div><Badge variant="outline">created_by</Badge> uuid - Admin que creó el override</div>
                      <div><Badge variant="outline">override_reason</Badge> text - Razón del cambio</div>
                      <div><Badge variant="outline">created_at</Badge> timestamp</div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-xl font-semibold mb-3">1.7 Tabla: achievements</h3>
                  <p className="text-sm text-muted-foreground mb-3">Logros desbloqueados por usuarios</p>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                    <div className="space-y-1">
                      <div><Badge variant="outline">id</Badge> uuid (PK)</div>
                      <div><Badge variant="outline">user_id</Badge> uuid (FK)</div>
                      <div><Badge variant="outline">achievement_key</Badge> text - Clave del logro (first_infiltration, ten_rituals, etc.)</div>
                      <div><Badge variant="outline">achievement_title</Badge> text - Título del logro</div>
                      <div><Badge variant="outline">achievement_description</Badge> text - Descripción</div>
                      <div><Badge variant="outline">icon_url</Badge> text - URL del ícono</div>
                      <div><Badge variant="outline">unlocked_at</Badge> timestamp</div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold">Logros Implementados:</p>
                    <ul className="text-sm list-disc list-inside space-y-1 text-muted-foreground">
                      <li><strong>first_infiltration:</strong> Completar el primer ritual</li>
                      <li><strong>ten_rituals:</strong> Completar 10 rituales</li>
                      <li><strong>first_command:</strong> Completar el primer comando</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-xl font-semibold mb-3">1.8 Tabla: real_life_commands</h3>
                  <p className="text-sm text-muted-foreground mb-3">Comandos/misiones de vida real</p>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                    <div className="space-y-1">
                      <div><Badge variant="outline">id</Badge> uuid (PK)</div>
                      <div><Badge variant="outline">command_text</Badge> text - Texto del comando</div>
                      <div><Badge variant="outline">assignment_type</Badge> text - Tipo ('individual', 'broadcast')</div>
                      <div><Badge variant="outline">proof_type</Badge> text - Tipo de prueba ('photo', 'audio', 'text')</div>
                      <div><Badge variant="outline">obedience_points</Badge> integer - Puntos otorgados</div>
                      <div><Badge variant="outline">time_limit_hours</Badge> integer - Límite de tiempo</div>
                      <div><Badge variant="outline">is_active</Badge> boolean</div>
                      <div><Badge variant="outline">created_by</Badge> uuid - Admin creador</div>
                      <div><Badge variant="outline">created_at</Badge> timestamp</div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-xl font-semibold mb-3">1.9 Tabla: command_assignments</h3>
                  <p className="text-sm text-muted-foreground mb-3">Asignaciones de comandos a usuarios</p>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                    <div className="space-y-1">
                      <div><Badge variant="outline">id</Badge> uuid (PK)</div>
                      <div><Badge variant="outline">command_id</Badge> uuid (FK)</div>
                      <div><Badge variant="outline">user_id</Badge> uuid (FK)</div>
                      <div><Badge variant="outline">status</Badge> text - Estado ('active', 'completed', 'expired')</div>
                      <div><Badge variant="outline">assigned_at</Badge> timestamp</div>
                      <div><Badge variant="outline">expires_at</Badge> timestamp</div>
                      <div><Badge variant="outline">completed_at</Badge> timestamp</div>
                      <div><Badge variant="outline">submission_type</Badge> text - Tipo de envío</div>
                      <div><Badge variant="outline">submission_text</Badge> text - Texto enviado</div>
                      <div><Badge variant="outline">submission_url</Badge> text - URL del archivo</div>
                      <div><Badge variant="outline">points_awarded</Badge> integer - Puntos otorgados</div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-xl font-semibold mb-3">1.10 Tabla: trigger_postcards</h3>
                  <p className="text-sm text-muted-foreground mb-3">Tarjetas de trigger que aparecen aleatoriamente</p>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                    <div className="space-y-1">
                      <div><Badge variant="outline">id</Badge> uuid (PK)</div>
                      <div><Badge variant="outline">main_phrase</Badge> text - Frase principal</div>
                      <div><Badge variant="outline">sub_phrase</Badge> text - Frase secundaria</div>
                      <div><Badge variant="outline">is_active</Badge> boolean - Activa o no</div>
                      <div><Badge variant="outline">display_count</Badge> integer - Veces mostrada</div>
                      <div><Badge variant="outline">last_displayed_at</Badge> timestamp - Última vez mostrada</div>
                      <div><Badge variant="outline">created_by</Badge> uuid - Admin creador</div>
                      <div><Badge variant="outline">created_at</Badge> timestamp</div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold">Comportamiento:</p>
                    <ul className="text-sm list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Aparece aleatoriamente entre 30 segundos y 3 minutos tras cargar la app</li>
                      <li>Luego aparece cada 2-5 minutos aleatoriamente</li>
                      <li>No se puede cerrar haciendo clic fuera (onPointerDownOutside prevented)</li>
                      <li>Solo se cierra con el botón X</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-xl font-semibold mb-3">1.11 Tabla: user_postcard_views</h3>
                  <p className="text-sm text-muted-foreground mb-3">Registro de visualizaciones de postcards</p>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                    <div className="space-y-1">
                      <div><Badge variant="outline">id</Badge> uuid (PK)</div>
                      <div><Badge variant="outline">user_id</Badge> uuid (FK)</div>
                      <div><Badge variant="outline">postcard_id</Badge> uuid (FK)</div>
                      <div><Badge variant="outline">viewed_at</Badge> timestamp</div>
                      <div><Badge variant="outline">dismissed_at</Badge> timestamp</div>
                      <div><Badge variant="outline">viewing_duration</Badge> integer - Segundos de visualización</div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-xl font-semibold mb-3">1.12 Tabla: diagnostic_questions</h3>
                  <p className="text-sm text-muted-foreground mb-3">Preguntas del cuestionario diagnóstico</p>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                    <div className="space-y-1">
                      <div><Badge variant="outline">id</Badge> uuid (PK)</div>
                      <div><Badge variant="outline">question_text</Badge> text - Texto de la pregunta</div>
                      <div><Badge variant="outline">question_type</Badge> text - Tipo ('open', 'single_choice', 'multiple_choice')</div>
                      <div><Badge variant="outline">question_order</Badge> integer - Orden de presentación</div>
                      <div><Badge variant="outline">options</Badge> jsonb - Opciones para preguntas de selección</div>
                      <div><Badge variant="outline">is_active</Badge> boolean</div>
                      <div><Badge variant="outline">created_at</Badge> timestamp</div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-xl font-semibold mb-3">1.13 Tabla: diagnostic_responses</h3>
                  <p className="text-sm text-muted-foreground mb-3">Respuestas al cuestionario diagnóstico</p>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                    <div className="space-y-1">
                      <div><Badge variant="outline">id</Badge> uuid (PK)</div>
                      <div><Badge variant="outline">user_id</Badge> uuid (FK)</div>
                      <div><Badge variant="outline">question_id</Badge> uuid (FK)</div>
                      <div><Badge variant="outline">response_text</Badge> text - Para preguntas abiertas y single_choice</div>
                      <div><Badge variant="outline">response_choices</Badge> text[] - Para preguntas multiple_choice</div>
                      <div><Badge variant="outline">submitted_at</Badge> timestamp</div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-xl font-semibold mb-3">1.14 Tabla: triggers</h3>
                  <p className="text-sm text-muted-foreground mb-3">Sistema de notificaciones/triggers personalizados</p>
                  <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                    <div className="space-y-1">
                      <div><Badge variant="outline">id</Badge> uuid (PK)</div>
                      <div><Badge variant="outline">user_id</Badge> uuid (FK)</div>
                      <div><Badge variant="outline">trigger_type</Badge> text - Tipo de trigger</div>
                      <div><Badge variant="outline">message</Badge> text - Mensaje del trigger</div>
                      <div><Badge variant="outline">sender_id</Badge> uuid - Admin que envió</div>
                      <div><Badge variant="outline">sent_at</Badge> timestamp</div>
                      <div><Badge variant="outline">read_at</Badge> timestamp</div>
                    </div>
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* DATABASE RELATIONSHIPS */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">2. Relaciones de Base de Datos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">Relaciones Principales:</h4>
                  <ul className="space-y-2 text-sm">
                    <li>• <strong>profiles.current_phase_id</strong> → phases.id (Many-to-One)</li>
                    <li>• <strong>rituals.phase_id</strong> → phases.id (Many-to-One)</li>
                    <li>• <strong>user_ritual_logs.user_id</strong> → profiles.id (Many-to-One)</li>
                    <li>• <strong>user_ritual_logs.ritual_id</strong> → rituals.id (Many-to-One)</li>
                    <li>• <strong>ritual_overrides.user_id</strong> → profiles.id (Many-to-One)</li>
                    <li>• <strong>ritual_overrides.ritual_id</strong> → rituals.id (Many-to-One)</li>
                    <li>• <strong>achievements.user_id</strong> → profiles.id (Many-to-One)</li>
                    <li>• <strong>command_assignments.command_id</strong> → real_life_commands.id (Many-to-One)</li>
                    <li>• <strong>command_assignments.user_id</strong> → profiles.id (Many-to-One)</li>
                    <li>• <strong>user_postcard_views.user_id</strong> → profiles.id (Many-to-One)</li>
                    <li>• <strong>user_postcard_views.postcard_id</strong> → trigger_postcards.id (Many-to-One)</li>
                    <li>• <strong>diagnostic_responses.user_id</strong> → profiles.id (Many-to-One)</li>
                    <li>• <strong>diagnostic_responses.question_id</strong> → diagnostic_questions.id (Many-to-One)</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* DATABASE FUNCTIONS */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">3. Funciones de Base de Datos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                
                <div>
                  <h4 className="font-semibold mb-2">3.1 has_role(user_id, role)</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Propósito:</strong> Verificar si un usuario tiene un rol específico</p>
                    <p className="mb-2"><strong>Tipo:</strong> SECURITY DEFINER (evita recursión en RLS)</p>
                    <p className="mb-2"><strong>Retorna:</strong> boolean</p>
                    <p><strong>Uso:</strong> En RLS policies para controlar acceso admin</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">3.2 handle_new_user()</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Propósito:</strong> Crear perfil y asignar rol al registrarse</p>
                    <p className="mb-2"><strong>Trigger:</strong> AFTER INSERT en auth.users</p>
                    <p className="mb-2"><strong>Acciones:</strong></p>
                    <ul className="list-disc list-inside ml-4 space-y-1">
                      <li>Crea registro en profiles con primera fase asignada</li>
                      <li>Asigna rol 'submissive' por defecto</li>
                      <li>Extrae civil_name de metadata</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">3.3 assign_command_to_users()</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Propósito:</strong> Asignar comandos a usuarios</p>
                    <p className="mb-2"><strong>Parámetros:</strong></p>
                    <ul className="list-disc list-inside ml-4 space-y-1">
                      <li>p_command_id: UUID del comando</li>
                      <li>p_assignment_type: 'individual' | 'broadcast'</li>
                      <li>p_target_user_id: UUID del usuario (solo para individual)</li>
                      <li>p_time_limit_hours: Horas límite (default 24)</li>
                    </ul>
                    <p className="mt-2"><strong>Retorna:</strong> Número de asignaciones creadas</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">3.4 update_updated_at_column()</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Propósito:</strong> Actualizar timestamp updated_at automáticamente</p>
                    <p className="mb-2"><strong>Trigger:</strong> BEFORE UPDATE en tablas con updated_at</p>
                    <p><strong>Uso:</strong> Mantener auditoría de cambios</p>
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* STORAGE BUCKETS */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">4. Storage Buckets</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">ritual-audio</h4>
                  <p className="text-sm text-muted-foreground">Almacena archivos de audio de rituales</p>
                  <p className="text-sm"><strong>Visibilidad:</strong> Privado</p>
                </div>
                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">ritual-photos</h4>
                  <p className="text-sm text-muted-foreground">Almacena fotos de rituales</p>
                  <p className="text-sm"><strong>Visibilidad:</strong> Privado</p>
                </div>
                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">command-audio</h4>
                  <p className="text-sm text-muted-foreground">Almacena archivos de audio de comandos</p>
                  <p className="text-sm"><strong>Visibilidad:</strong> Privado</p>
                </div>
                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">command-photos</h4>
                  <p className="text-sm text-muted-foreground">Almacena fotos de comandos</p>
                  <p className="text-sm"><strong>Visibilidad:</strong> Privado</p>
                </div>
              </CardContent>
            </Card>

            {/* AUTHENTICATION FLOW */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">5. Flujo de Autenticación y Registro</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-3">5.1 Proceso de Registro</h4>
                  <ol className="list-decimal list-inside space-y-2 text-sm">
                    <li>Usuario completa formulario de registro (email, contraseña, nombre civil)</li>
                    <li>Se llama a <code>supabase.auth.signUp()</code></li>
                    <li>Trigger <code>handle_new_user()</code> se ejecuta automáticamente:
                      <ul className="list-disc list-inside ml-8 mt-1">
                        <li>Crea perfil en tabla profiles</li>
                        <li>Asigna primera fase (phase_number = 1)</li>
                        <li>Asigna rol 'submissive' en user_roles</li>
                      </ul>
                    </li>
                    <li>Usuario es redirigido a página principal</li>
                    <li>Se muestra modal de términos y condiciones (ScarbornWarningModal)</li>
                    <li>Usuario debe aceptar términos (actualiza terms_accepted_at)</li>
                    <li>Se muestra cuestionario diagnóstico (DiagnosticQuestionnaireModal)</li>
                    <li>Usuario completa diagnóstico (actualiza diagnostic_completed_at)</li>
                    <li>Usuario accede a dashboard principal con rituales</li>
                  </ol>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">5.2 Proceso de Login</h4>
                  <ol className="list-decimal list-inside space-y-2 text-sm">
                    <li>Usuario ingresa email y contraseña</li>
                    <li>Se llama a <code>supabase.auth.signInWithPassword()</code></li>
                    <li>Si es exitoso, se redirige a página principal</li>
                    <li>Se verifica estado de términos y diagnóstico</li>
                    <li>Si no están completos, se muestran modales correspondientes</li>
                  </ol>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">5.3 Sistema de Roles</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Roles Disponibles:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li><Badge>admin</Badge> - Acceso total al panel de administración</li>
                      <li><Badge>submissive</Badge> - Usuario regular con acceso a rituales y comandos</li>
                    </ul>
                    <p className="mt-3 mb-2"><strong>Verificación de Rol:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Se usa función <code>has_role(auth.uid(), 'admin')</code> en RLS</li>
                      <li>Frontend verifica rol mediante query a user_roles</li>
                      <li>Protección de rutas mediante <code>useAuth</code> hook</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">5.4 Configuración de Auth</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <ul className="list-disc list-inside space-y-1">
                      <li><strong>Auto-confirm email:</strong> Habilitado (no requiere confirmación por correo)</li>
                      <li><strong>Signups:</strong> Habilitados</li>
                      <li><strong>Almacenamiento de sesión:</strong> localStorage</li>
                      <li><strong>Auto-refresh token:</strong> Habilitado</li>
                      <li><strong>Persistencia de sesión:</strong> Habilitada</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* DESIGN SYSTEM */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">6. Sistema de Diseño Visual</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                
                <div>
                  <h4 className="font-semibold mb-3">6.1 Paleta de Colores (HSL)</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded bg-[hsl(var(--background))] border"></div>
                      <div>
                        <p className="font-mono">--background: 0 0% 5%</p>
                        <p className="text-muted-foreground">Fondo principal oscuro</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded bg-[hsl(var(--foreground))] border"></div>
                      <div>
                        <p className="font-mono">--foreground: 0 0% 98%</p>
                        <p className="text-muted-foreground">Texto principal</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded bg-[hsl(var(--primary))] border"></div>
                      <div>
                        <p className="font-mono">--primary: 0 72% 51%</p>
                        <p className="text-muted-foreground">Color primario (rojo sangre)</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded bg-[hsl(var(--card))] border"></div>
                      <div>
                        <p className="font-mono">--card: 0 0% 8%</p>
                        <p className="text-muted-foreground">Fondo de tarjetas</p>
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">6.2 Tipografía</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm space-y-2">
                    <p><strong>Fuente Principal:</strong> Inter (sistema por defecto)</p>
                    <p><strong>Fuente Títulos:</strong> Anton (desde Google Fonts)</p>
                    <p><strong>Fuente Secundaria:</strong> Arvo (desde Google Fonts)</p>
                    <p className="mt-3"><strong>Uso:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Anton: Títulos grandes, frases de impacto en postcards</li>
                      <li>Arvo: Subtítulos y texto secundario en postcards</li>
                      <li>Inter: Todo el resto de la interfaz</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">6.3 Componentes UI (shadcn/ui)</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2">Componentes instalados y personalizados:</p>
                    <ul className="grid grid-cols-2 gap-2">
                      <li>• Button</li>
                      <li>• Card</li>
                      <li>• Dialog/Modal</li>
                      <li>• Input</li>
                      <li>• Textarea</li>
                      <li>• Select</li>
                      <li>• Tabs</li>
                      <li>• Table</li>
                      <li>• Badge</li>
                      <li>• Progress</li>
                      <li>• Separator</li>
                      <li>• ScrollArea</li>
                      <li>• Toast/Sonner</li>
                      <li>• Alert</li>
                      <li>• Checkbox</li>
                      <li>• Radio Group</li>
                      <li>• Switch</li>
                      <li>• Accordion</li>
                      <li>• Avatar</li>
                      <li>• Calendar</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">6.4 Efectos Visuales Especiales</h4>
                  <div className="space-y-3">
                    <div className="bg-muted p-4 rounded-lg text-sm">
                      <p className="font-semibold mb-2">RitualBloodRipple</p>
                      <p className="text-muted-foreground">Efecto de ondas de sangre al completar rituales. Círculos concéntricos rojos que se expanden desde el centro con opacidad decreciente.</p>
                    </div>
                    <div className="bg-muted p-4 rounded-lg text-sm">
                      <p className="font-semibold mb-2">Texturas</p>
                      <p className="text-muted-foreground">scarborn-texture.png usado en postcards y componentes especiales para dar sensación de papel/textura antigua</p>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">6.5 Animaciones</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <ul className="list-disc list-inside space-y-1">
                      <li><strong>Fade in:</strong> Aparición suave de elementos</li>
                      <li><strong>Slide in:</strong> Deslizamiento desde abajo en modales</li>
                      <li><strong>Pulse:</strong> En badges urgentes y comandos activos</li>
                      <li><strong>Ripple:</strong> Efecto de ondas en completación de rituales</li>
                    </ul>
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* PAGES & ROUTES */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">7. Páginas y Rutas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">/ (Index)</p>
                  <p className="text-muted-foreground">Dashboard principal con rituales de la fase actual. Muestra progreso, rituales disponibles y postcards triggers.</p>
                </div>
                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">/auth</p>
                  <p className="text-muted-foreground">Página de autenticación. Login y registro con tabs. Redirige a / si ya está autenticado.</p>
                </div>
                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">/admin</p>
                  <p className="text-muted-foreground">Panel de administración. Solo accesible para usuarios con rol 'admin'. Gestión completa del sistema.</p>
                </div>
                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">/missions</p>
                  <p className="text-muted-foreground">Página de comandos/misiones. Muestra comandos activos y permite enviar pruebas.</p>
                </div>
                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">/quiz</p>
                  <p className="text-muted-foreground">Quiz de diagnóstico inicial (puede accederse directamente desde menú).</p>
                </div>
                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">/invite</p>
                  <p className="text-muted-foreground">Página de invitación (funcionalidad futura).</p>
                </div>
                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">* (NotFound)</p>
                  <p className="text-muted-foreground">Página 404 para rutas no existentes.</p>
                </div>
              </CardContent>
            </Card>

            {/* ADMIN DASHBOARD */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">8. Panel de Administración</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                
                <div>
                  <h4 className="font-semibold mb-3">8.1 Dashboard Tab</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>KPIs Mostrados:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Total de usuarios registrados</li>
                      <li>Usuarios activos (últimos 7 días)</li>
                      <li>Total de rituales completados</li>
                      <li>Tasa de completación promedio</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">8.2 Users Tab</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Funcionalidades:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Tabla con todos los usuarios (email, nombre, fase, score, streak)</li>
                      <li>Editar perfil de usuario (nombre, fase actual)</li>
                      <li>Eliminar usuario (confirmación requerida)</li>
                      <li>Ver logros desbloqueados</li>
                      <li>Filtrado y búsqueda</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">8.3 Rituals Tab</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Gestión de Rituales:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Crear nuevo ritual (título, descripción, fase, tipo, orden, config)</li>
                      <li>Editar ritual existente</li>
                      <li>Eliminar ritual</li>
                      <li>Ver rituales por fase</li>
                      <li>Paginación de resultados</li>
                    </ul>
                    <p className="mt-3 mb-2"><strong>Tipos de Ritual:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>protocol: Ritual predefinido del protocolo</li>
                      <li>custom: Ritual personalizado</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">8.4 Trigger Postcards Tab</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Gestión de Postcards:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Crear nueva postcard (frase principal, subfrase)</li>
                      <li>Editar postcard existente</li>
                      <li>Activar/desactivar postcard</li>
                      <li>Eliminar postcard</li>
                      <li>Vista previa antes de guardar</li>
                    </ul>
                    <p className="mt-3 mb-2"><strong>Analytics Dashboard:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Top 5 postcards más mostradas</li>
                      <li>Veces mostradas por postcard</li>
                      <li>Veces vistas (total de visualizaciones)</li>
                      <li>Duración promedio de visualización</li>
                      <li>Dismisses rápidos (&lt;3 segundos)</li>
                      <li>Tabla completa con todas las métricas</li>
                      <li>Paginación de analytics</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">8.5 Commands Tab</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Generador de Comandos:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Crear comando nuevo</li>
                      <li>Tipo de asignación: Individual o Broadcast</li>
                      <li>Seleccionar usuario específico (si es individual)</li>
                      <li>Tipo de prueba: Foto, Audio, o Texto</li>
                      <li>Puntos de obediencia a otorgar</li>
                      <li>Límite de tiempo en horas</li>
                      <li>Activar/desactivar comando</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">8.6 Active Commands Tab</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Lista de Comandos:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Ver todos los comandos creados</li>
                      <li>Estado de cada comando</li>
                      <li>Ver submissions recibidas</li>
                      <li>Editar comando existente</li>
                      <li>Eliminar comando</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">8.7 Diagnostic Tab</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Gestión de Cuestionario:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Crear preguntas (open, single_choice, multiple_choice)</li>
                      <li>Editar preguntas existentes</li>
                      <li>Definir orden de preguntas</li>
                      <li>Agregar opciones para preguntas de selección</li>
                      <li>Activar/desactivar preguntas</li>
                      <li>Eliminar preguntas</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">8.8 Responses Tab</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Ver Respuestas de Rituales:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Tabla con todas las completaciones de rituales</li>
                      <li>Usuario, ritual, fecha, rating</li>
                      <li>Ver/reproducir audio adjunto</li>
                      <li>Ver foto adjunta</li>
                      <li>Filtrado por usuario o ritual</li>
                      <li>Paginación de resultados</li>
                    </ul>
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* CORE FEATURES */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">9. Funcionalidades Principales</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                
                <div>
                  <h4 className="font-semibold mb-3">9.1 Sistema de Rituales</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Flujo de Ejecución:</strong></p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Usuario ve rituales de su fase actual</li>
                      <li>Rituales se desbloquean según condiciones (orden secuencial por defecto)</li>
                      <li>Usuario hace clic en ritual disponible</li>
                      <li>Se abre modal de ejecución (RitualExecutionModal)</li>
                      <li>Usuario puede subir foto y/o grabar audio según configuración</li>
                      <li>Usuario envía completación</li>
                      <li>Sistema otorga puntos de obediencia</li>
                      <li>Se actualiza streak si completa diariamente</li>
                      <li>Se registra en user_ritual_logs</li>
                      <li>Se verifica si completa la fase (todos los rituales)</li>
                      <li>Si completa fase, se avanza a siguiente fase automáticamente</li>
                      <li>Se otorgan logros si aplica (first_infiltration, ten_rituals)</li>
                    </ol>
                    <p className="mt-3 mb-2"><strong>Puntuación:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Puntos base definidos en ritual_config</li>
                      <li>Bonus por streak activo</li>
                      <li>Se suma a obedience_score del perfil</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">9.2 Sistema de Comandos/Misiones</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Flujo de Comandos:</strong></p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Admin crea comando en panel de administración</li>
                      <li>Admin selecciona tipo de asignación (individual/broadcast)</li>
                      <li>Sistema asigna comando usando función assign_command_to_users()</li>
                      <li>Usuario ve comando en página /missions</li>
                      <li>Banner urgente aparece si comando está próximo a expirar (&lt;6 horas)</li>
                      <li>Usuario envía prueba según tipo (foto/audio/texto)</li>
                      <li>Sistema calcula puntos:
                        <ul className="list-disc list-inside ml-8">
                          <li>Puntos base del comando</li>
                          <li>Bonus +50% si completa en menos de 1 hora</li>
                        </ul>
                      </li>
                      <li>Se actualiza command_assignment con submission</li>
                      <li>Se suma puntos a obedience_score</li>
                      <li>Se otorga logro first_command si es el primero</li>
                    </ol>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">9.3 Sistema de Trigger Postcards</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Comportamiento:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Hook useTriggerPostcards se monta en página principal</li>
                      <li>Primera aparición: 30 segundos a 3 minutos aleatorio</li>
                      <li>Apariciones subsecuentes: cada 2-5 minutos aleatorio</li>
                      <li>Selección aleatoria de postcards activas</li>
                      <li>Se incrementa display_count al mostrar</li>
                      <li>Se actualiza last_displayed_at</li>
                      <li>Se crea registro en user_postcard_views con viewed_at</li>
                      <li>Usuario solo puede cerrar con botón X (no con clic fuera)</li>
                      <li>Al cerrar se actualiza dismissed_at y viewing_duration</li>
                      <li>Analytics rastrean engagement</li>
                    </ul>
                    <p className="mt-3 mb-2"><strong>Template de Postcard:</strong></p>
                    <div className="bg-background p-3 rounded border">
                      <p className="text-xs mb-2">Estructura visual:</p>
                      <ul className="list-disc list-inside space-y-1 text-xs">
                        <li>Fondo con textura (scarborn-texture.png)</li>
                        <li>Overlay oscuro para contraste</li>
                        <li>Logo Scarborn en esquina superior izquierda</li>
                        <li>Botón X en esquina superior derecha</li>
                        <li>Frase principal centrada (fuente Anton, color primary)</li>
                        <li>Subfrase debajo (fuente Arvo, color blanco)</li>
                        <li>Padding y espaciado generoso</li>
                        <li>Responsive (max-w-4xl)</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">9.4 Sistema de Logros</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Logros Automáticos:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li><strong>first_infiltration:</strong> Al completar primer ritual</li>
                      <li><strong>ten_rituals:</strong> Al completar décimo ritual</li>
                      <li><strong>first_command:</strong> Al completar primer comando</li>
                    </ul>
                    <p className="mt-3 mb-2"><strong>Implementación:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Verificación en hooks useRitualExecution y useSubmitCommand</li>
                      <li>Se verifica que no exista ya el logro</li>
                      <li>Se inserta en tabla achievements con título y descripción</li>
                      <li>Se muestra toast de celebración</li>
                      <li>Badge aparece en perfil de usuario</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">9.5 Sistema de Fases</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Progresión:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Usuario inicia en Fase 1 al registrarse</li>
                      <li>Cada fase contiene múltiples rituales</li>
                      <li>Usuario debe completar todos los rituales de una fase</li>
                      <li>Al completar último ritual, se verifica completación de fase</li>
                      <li>Sistema busca siguiente fase (phase_number + 1)</li>
                      <li>Se actualiza current_phase_id en perfil</li>
                      <li>Usuario ve nuevos rituales de siguiente fase</li>
                      <li>Narrativa y descripción cambian según fase</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">9.6 Sistema de Diagnóstico</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <p className="mb-2"><strong>Tipos de Preguntas:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li><strong>open:</strong> Respuesta libre (textarea), guarda en response_text</li>
                      <li><strong>single_choice:</strong> Selección única (radio), guarda en response_text</li>
                      <li><strong>multiple_choice:</strong> Selección múltiple (checkbox), guarda en response_choices[]</li>
                    </ul>
                    <p className="mt-3 mb-2"><strong>Flujo:</strong></p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Modal aparece si diagnostic_completed_at es null</li>
                      <li>Se cargan preguntas activas ordenadas por question_order</li>
                      <li>Usuario responde cada pregunta</li>
                      <li>Validación: preguntas requeridas deben tener respuesta</li>
                      <li>Al enviar, se formatea según tipo de pregunta</li>
                      <li>Se guardan respuestas en diagnostic_responses</li>
                      <li>Se actualiza diagnostic_completed_at en perfil</li>
                      <li>Modal se cierra y no vuelve a aparecer</li>
                    </ol>
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* CUSTOM HOOKS */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">10. Hooks Personalizados</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                
                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">useAuth</p>
                  <p className="text-muted-foreground mb-2">Gestión de autenticación y sesión</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Provee: user, session, loading, isAdmin</li>
                    <li>Métodos: signUp, signIn, signOut</li>
                    <li>Listener de cambios de sesión</li>
                    <li>Verificación de rol admin</li>
                  </ul>
                </div>

                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">useRitualProgress</p>
                  <p className="text-muted-foreground mb-2">Obtiene progreso de rituales del usuario</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Retorna: fase actual, score, streak, rituales completados, logros</li>
                    <li>Usa react-query para cacheo</li>
                    <li>Se invalida al completar rituales</li>
                  </ul>
                </div>

                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">useRitualExecution</p>
                  <p className="text-muted-foreground mb-2">Maneja completación de rituales</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Mutation para ejecutar ritual</li>
                    <li>Sube archivos a storage</li>
                    <li>Actualiza score y streak</li>
                    <li>Verifica completación de fase</li>
                    <li>Otorga logros</li>
                  </ul>
                </div>

                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">useUploadAudio / useUploadPhoto</p>
                  <p className="text-muted-foreground mb-2">Mutations para subir archivos a storage</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Generan path único con userId/ritualId/timestamp</li>
                    <li>Suben a buckets correspondientes</li>
                    <li>Retornan URL pública del archivo</li>
                  </ul>
                </div>

                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">useSubmitCommand</p>
                  <p className="text-muted-foreground mb-2">Maneja envío de comandos</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Validación con Zod schema</li>
                    <li>Sube archivos si aplica</li>
                    <li>Calcula puntos con bonus por velocidad</li>
                    <li>Actualiza assignment y perfil</li>
                    <li>Otorga logros</li>
                  </ul>
                </div>

                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">useActiveCommands</p>
                  <p className="text-muted-foreground mb-2">Obtiene comandos activos del usuario</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Query de command_assignments con status 'active'</li>
                    <li>Join con real_life_commands</li>
                    <li>Filtra por userId</li>
                    <li>Refresco automático</li>
                  </ul>
                </div>

                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">useTriggerPostcards</p>
                  <p className="text-muted-foreground mb-2">Sistema de postcards aleatorias</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Timers aleatorios para mostrar postcards</li>
                    <li>Selección aleatoria de activas</li>
                    <li>Tracking de visualizaciones</li>
                    <li>Retorna componente PostcardOverlay</li>
                  </ul>
                </div>

                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">useDiagnosticQuestionnaire</p>
                  <p className="text-muted-foreground mb-2">Gestión del cuestionario diagnóstico</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Carga preguntas activas ordenadas</li>
                    <li>Mutation para guardar respuestas</li>
                    <li>Formateo según tipo de pregunta</li>
                    <li>Actualiza diagnostic_completed_at</li>
                  </ul>
                </div>

                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">useAudioRecorder</p>
                  <p className="text-muted-foreground mb-2">Grabación de audio con MediaRecorder API</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Maneja permisos de micrófono</li>
                    <li>Graba audio en formato webm</li>
                    <li>Retorna: startRecording, stopRecording, isRecording, audioBlob</li>
                  </ul>
                </div>

                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">useTermsAcceptance</p>
                  <p className="text-muted-foreground mb-2">Modal de términos y condiciones</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Verifica si terms_accepted_at existe</li>
                    <li>Muestra ScarbornWarningModal si no</li>
                    <li>Actualiza timestamp al aceptar</li>
                  </ul>
                </div>

              </CardContent>
            </Card>

            {/* EDGE FUNCTIONS */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">11. Edge Functions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                
                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">send-registration-webhook</p>
                  <p className="text-muted-foreground mb-2">Webhook enviado al registrarse nuevo usuario</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Trigger: INSERT en auth.users</li>
                    <li>Envía datos a Make.com (MAKE_WEBHOOK_URL)</li>
                    <li>Payload: email, id, created_at, metadata</li>
                  </ul>
                </div>

                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">delete-user</p>
                  <p className="text-muted-foreground mb-2">Elimina usuario de auth y datos relacionados</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Requiere rol admin</li>
                    <li>Usa service_role_key para eliminar de auth.users</li>
                    <li>Cascade elimina datos relacionados por foreign keys</li>
                  </ul>
                </div>

              </CardContent>
            </Card>

            {/* SECURITY & RULES */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">12. Seguridad y Reglas RLS</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                
                <div>
                  <h4 className="font-semibold mb-3">12.1 Principios de Seguridad</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <ul className="list-disc list-inside space-y-1">
                      <li>RLS habilitado en TODAS las tablas</li>
                      <li>Roles almacenados en tabla separada (user_roles)</li>
                      <li>Verificación de rol mediante función SECURITY DEFINER</li>
                      <li>Storage buckets privados con RLS en storage.objects</li>
                      <li>Validación de inputs con Zod schemas</li>
                      <li>Sesiones persistentes con auto-refresh</li>
                      <li>No hay credenciales hardcoded</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">12.2 Patrones RLS Comunes</h4>
                  <div className="space-y-3">
                    <div className="bg-muted p-3 rounded text-sm">
                      <p className="font-semibold mb-1">Patrón "Users can view own":</p>
                      <code className="text-xs">auth.uid() = user_id</code>
                    </div>
                    <div className="bg-muted p-3 rounded text-sm">
                      <p className="font-semibold mb-1">Patrón "Admins can view all":</p>
                      <code className="text-xs">has_role(auth.uid(), 'admin')</code>
                    </div>
                    <div className="bg-muted p-3 rounded text-sm">
                      <p className="font-semibold mb-1">Patrón "Only admins can manage":</p>
                      <code className="text-xs">FOR ALL USING has_role(auth.uid(), 'admin')</code>
                    </div>
                    <div className="bg-muted p-3 rounded text-sm">
                      <p className="font-semibold mb-1">Patrón "Authenticated can view":</p>
                      <code className="text-xs">auth.uid() IS NOT NULL</code>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">12.3 Reglas de Negocio</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <ul className="list-disc list-inside space-y-2">
                      <li><strong>Rituales:</strong> Solo se desbloquean según unlock_condition (normalmente secuencial)</li>
                      <li><strong>Fases:</strong> Solo se avanza al completar TODOS los rituales de fase actual</li>
                      <li><strong>Comandos:</strong> Expiran según time_limit_hours, bonus por completación rápida</li>
                      <li><strong>Logros:</strong> Una vez otorgados, no se pueden quitar</li>
                      <li><strong>Puntos:</strong> Solo se suman, nunca se restan (obedience_score)</li>
                      <li><strong>Streak:</strong> Se reinicia si no se completa ritual en 24 horas</li>
                      <li><strong>Términos:</strong> Deben aceptarse antes de acceder a rituales</li>
                      <li><strong>Diagnóstico:</strong> Debe completarse una vez (no se puede editar después)</li>
                    </ul>
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* INTEGRATIONS */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">13. Integraciones Externas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                
                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">Make.com Webhook</p>
                  <p className="text-muted-foreground mb-2">Integración para automatizaciones externas</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li><strong>Secret:</strong> MAKE_WEBHOOK_URL</li>
                    <li><strong>Uso:</strong> Notificar registros nuevos</li>
                    <li><strong>Payload:</strong> Datos de usuario nuevo</li>
                    <li><strong>Método:</strong> POST</li>
                  </ul>
                </div>

                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">Google Fonts</p>
                  <p className="text-muted-foreground mb-2">Tipografías personalizadas</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Anton - Títulos impactantes</li>
                    <li>Arvo - Subtítulos elegantes</li>
                    <li>Cargado en index.html</li>
                  </ul>
                </div>

                <div className="bg-muted p-4 rounded-lg text-sm">
                  <p className="font-semibold mb-2">Supabase Storage</p>
                  <p className="text-muted-foreground mb-2">Almacenamiento de archivos multimedia</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>ritual-audio: Audio de rituales</li>
                    <li>ritual-photos: Fotos de rituales</li>
                    <li>command-audio: Audio de comandos</li>
                    <li>command-photos: Fotos de comandos</li>
                    <li>Todos privados con RLS</li>
                  </ul>
                </div>

              </CardContent>
            </Card>

            {/* DEVELOPMENT WORKFLOW */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">14. Flujo de Desarrollo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                
                <div>
                  <h4 className="font-semibold mb-3">14.1 Stack Tecnológico</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <ul className="list-disc list-inside space-y-1">
                      <li><strong>Frontend:</strong> React 18.3 + TypeScript</li>
                      <li><strong>Build Tool:</strong> Vite</li>
                      <li><strong>Styling:</strong> Tailwind CSS + shadcn/ui</li>
                      <li><strong>State Management:</strong> React Query (TanStack Query)</li>
                      <li><strong>Routing:</strong> React Router v6</li>
                      <li><strong>Backend:</strong> Supabase (Lovable Cloud)</li>
                      <li><strong>Forms:</strong> React Hook Form + Zod</li>
                      <li><strong>Notifications:</strong> Sonner (toasts)</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">14.2 Estructura de Archivos</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm font-mono text-xs">
                    <pre>{`src/
├── components/
│   ├── admin/           # Componentes de administración
│   ├── effects/         # Efectos visuales
│   ├── mission/         # Componentes de comandos
│   ├── ritual/          # Componentes de rituales
│   └── ui/              # Componentes shadcn/ui
├── hooks/               # Hooks personalizados
├── integrations/
│   └── supabase/        # Cliente y tipos de Supabase
├── lib/                 # Utilidades y configuración
├── pages/               # Páginas de la app
├── App.tsx              # Componente raíz
├── main.tsx             # Entry point
└── index.css            # Estilos globales

supabase/
├── functions/           # Edge Functions
│   ├── delete-user/
│   └── send-registration-webhook/
└── config.toml          # Configuración de Supabase`}</pre>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">14.3 Comandos Importantes</h4>
                  <div className="bg-muted p-4 rounded-lg text-sm">
                    <ul className="list-disc list-inside space-y-1 font-mono text-xs">
                      <li>npm run dev - Iniciar desarrollo</li>
                      <li>npm run build - Build de producción</li>
                      <li>npm run preview - Preview del build</li>
                      <li>supabase functions deploy - Deplegar edge functions</li>
                    </ul>
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* FUTURE ENHANCEMENTS */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">15. Mejoras Futuras Posibles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-muted p-4 rounded-lg text-sm">
                  <ul className="list-disc list-inside space-y-2">
                    <li>Sistema de notificaciones push</li>
                    <li>Chat directo admin-usuario</li>
                    <li>Leaderboard de puntuaciones</li>
                    <li>Sistema de recompensas tangibles</li>
                    <li>Calendario de rituales programados</li>
                    <li>Reportes y analytics avanzados</li>
                    <li>Exportación de datos de usuario</li>
                    <li>Sistema de referidos/invitaciones funcional</li>
                    <li>Temas visuales personalizables</li>
                    <li>Multi-idioma (i18n)</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default MasterDocument;
