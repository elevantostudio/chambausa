/**
 * Script de Migración desde CSVs Exportados
 * 
 * Este script lee los archivos CSV en exports_tablas/ y migra los datos
 * a tu nuevo Supabase, usando email como puente para encontrar usuarios.
 * 
 * USO:
 * 1. Asegúrate de que los usuarios ya existen en tu nuevo Supabase (con mismo email)
 * 2. Configura NEW_SUPABASE_URL y NEW_SUPABASE_SERVICE_KEY
 * 3. Ejecuta: npx tsx scripts/migrate-from-csv.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// ⚠️ CONFIGURACIÓN - Reemplaza con tus credenciales del NUEVO Supabase
const NEW_SUPABASE_URL = process.env.VITE_SUPABASE_URL || '';
const NEW_SUPABASE_KEY = process.env.NEW_SUPABASE_SERVICE_KEY || '';

if (!NEW_SUPABASE_URL || !NEW_SUPABASE_KEY) {
  console.error('❌ Error: Configura NEW_SUPABASE_URL y NEW_SUPABASE_SERVICE_KEY');
  process.exit(1);
}

const supabase = createClient(NEW_SUPABASE_URL, NEW_SUPABASE_KEY);

interface MigrationStats {
  profiles: number;
  diagnosticResponses: number;
  ritualLogs: number;
  commandAssignments: number;
  achievements: number;
  phases: number;
  rituals: number;
  commands: number;
  questions: number;
  userRoles: number;
  errors: string[];
  warnings: string[];
}

// Función para leer CSV con delimitador ;
function parseCSV(filePath: string): Record<string, any>[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n').filter(line => line.trim());
  const headers = lines[0].split(';').map(h => h.trim());
  
  const data: Record<string, any>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(';');
    const row: Record<string, any> = {};
    headers.forEach((header, index) => {
      let value = values[index]?.trim() || '';
      // Parse JSON arrays/objects
      if (value.startsWith('[') || value.startsWith('{')) {
        try {
          value = JSON.parse(value);
        } catch {
          // Si falla, dejar como string
        }
      }
      // Parse empty strings to null
      if (value === '' || value === 'null' || value === 'NULL') {
        value = null;
      }
      row[header] = value;
    });
    data.push(row);
  }
  return data;
}

// Cache de usuarios por email
const userEmailCache = new Map<string, string>();

async function getUserByEmail(email: string): Promise<string | null> {
  if (userEmailCache.has(email.toLowerCase())) {
    return userEmailCache.get(email.toLowerCase()) || null;
  }

  const { data: users } = await supabase.auth.admin.listUsers();
  const user = users?.users.find(u => u.email?.toLowerCase() === email.toLowerCase());
  
  if (user) {
    userEmailCache.set(email.toLowerCase(), user.id);
    return user.id;
  }
  
  return null;
}

async function migrateData() {
  const stats: MigrationStats = {
    profiles: 0,
    diagnosticResponses: 0,
    ritualLogs: 0,
    commandAssignments: 0,
    achievements: 0,
    phases: 0,
    rituals: 0,
    commands: 0,
    questions: 0,
    userRoles: 0,
    errors: [],
    warnings: [],
  };

  const exportsDir = path.join(process.cwd(), 'exports_tablas');

  console.log('🚀 Iniciando migración desde CSVs...\n');

  // ============================================
  // 1. MIGRAR PHASES (Primero - necesarios para profiles)
  // ============================================
  console.log('📋 Migrando phases...');
  try {
    const phasesFile = path.join(exportsDir, 'phases-export-2025-10-27_17-09-53.csv');
    if (fs.existsSync(phasesFile)) {
      const phases = parseCSV(phasesFile);
      
      for (const phase of phases) {
        const { error } = await supabase
          .from('phases')
          .upsert({
            id: phase.id,
            phase_number: parseInt(phase.phase_number),
            title: phase.title,
            description: phase.description,
            narrative_intro: phase.narrative_intro,
            is_active: phase.is_active === 'true' || phase.is_active === true,
            created_at: phase.created_at,
          }, { onConflict: 'id' });

        if (error) {
          stats.errors.push(`Error insertando phase ${phase.id}: ${error.message}`);
        } else {
          stats.phases++;
        }
      }
      console.log(`✅ Phases migrados: ${stats.phases}\n`);
    }
  } catch (error: any) {
    stats.errors.push(`Error migrando phases: ${error.message}`);
    console.error('❌ Error:', error);
  }

  // ============================================
  // 2. MIGRAR RITUALS
  // ============================================
  console.log('📚 Migrando rituals...');
  try {
    const ritualsFile = path.join(exportsDir, 'rituals-export-2025-10-27_17-10-14.csv');
    if (fs.existsSync(ritualsFile)) {
      const rituals = parseCSV(ritualsFile);
      
      for (const ritual of rituals) {
        const { error } = await supabase
          .from('rituals')
          .upsert({
            id: ritual.id,
            phase_id: ritual.phase_id,
            ritual_order: parseInt(ritual.ritual_order),
            title: ritual.title,
            description: ritual.description,
            ritual_type: ritual.ritual_type,
            completion_count_required: parseInt(ritual.completion_count_required || '1'),
            created_at: ritual.created_at,
            unlock_condition: ritual.unlock_condition || null,
            ritual_config: typeof ritual.ritual_config === 'string' ? JSON.parse(ritual.ritual_config || '{}') : ritual.ritual_config,
            pillars: typeof ritual.pillars === 'string' ? JSON.parse(ritual.pillars || '[]') : ritual.pillars,
          }, { onConflict: 'id' });

        if (error) {
          stats.errors.push(`Error insertando ritual ${ritual.id}: ${error.message}`);
        } else {
          stats.rituals++;
        }
      }
      console.log(`✅ Rituals migrados: ${stats.rituals}\n`);
    }
  } catch (error: any) {
    stats.errors.push(`Error migrando rituals: ${error.message}`);
    console.error('❌ Error:', error);
  }

  // ============================================
  // 3. MIGRAR COMMANDS
  // ============================================
  console.log('⚡ Migrando commands...');
  try {
    // Intentar ambos archivos
    let commandsFile = path.join(exportsDir, 'real_life_commands-export-2025-10-27_17-10-01.csv');
    if (!fs.existsSync(commandsFile)) {
      commandsFile = path.join(exportsDir, 'reallifecorregido.csv');
    }
    
    if (fs.existsSync(commandsFile)) {
      const commands = parseCSV(commandsFile);
      
      for (const command of commands) {
        // El CSV tiene campos diferentes, mapeamos según lo que hay
        const commandData: any = {
          id: command.id,
          command_text: command.command_text,
          is_active: command.is_active === 'true' || command.is_active === true,
          created_at: command.created_at,
        };

        // Campos opcionales que pueden estar en el CSV
        if (command.command_type) commandData.command_type = command.command_type;
        if (command.urgency_level) commandData.urgency_level = command.urgency_level;
        if (command.proof_type) commandData.proof_type = command.proof_type;
        if (command.time_limit_hours) commandData.time_limit_hours = parseInt(command.time_limit_hours);
        if (command.obedience_points) commandData.obedience_points = parseInt(command.obedience_points);
        if (command.assignment_type) commandData.assignment_type = command.assignment_type;
        if (command.created_by) commandData.created_by = command.created_by;

        const { error } = await supabase
          .from('real_life_commands')
          .upsert(commandData, { onConflict: 'id' });

        if (error) {
          stats.errors.push(`Error insertando command ${command.id}: ${error.message}`);
        } else {
          stats.commands++;
        }
      }
      console.log(`✅ Commands migrados: ${stats.commands}\n`);
    }
  } catch (error: any) {
    stats.errors.push(`Error migrando commands: ${error.message}`);
    console.error('❌ Error:', error);
  }

  // ============================================
  // 4. MIGRAR DIAGNOSTIC QUESTIONS
  // ============================================
  console.log('❓ Migrando diagnostic questions...');
  try {
    const questionsFile = path.join(exportsDir, 'diagnostic_questions-export-2025-10-27_17-09-45.csv');
    if (fs.existsSync(questionsFile)) {
      const questions = parseCSV(questionsFile);
      
      for (const question of questions) {
        const { error } = await supabase
          .from('diagnostic_questions')
          .upsert({
            id: question.id,
            question_order: parseInt(question.question_order),
            question_text: question.question_text,
            question_type: question.question_type,
            options: typeof question.options === 'string' ? JSON.parse(question.options || 'null') : question.options,
            is_active: question.is_active === 'true' || question.is_active === true,
            created_at: question.created_at,
          }, { onConflict: 'id' });

        if (error) {
          stats.errors.push(`Error insertando question ${question.id}: ${error.message}`);
        } else {
          stats.questions++;
        }
      }
      console.log(`✅ Questions migrados: ${stats.questions}\n`);
    }
  } catch (error: any) {
    stats.errors.push(`Error migrando questions: ${error.message}`);
    console.error('❌ Error:', error);
  }

  // ============================================
  // 5. MIGRAR PROFILES (Ahora que phases existen)
  // ============================================
  console.log('👤 Migrando profiles...');
  try {
    const profilesFile = path.join(exportsDir, 'profiles-export-2025-10-27_17-10-56.csv');
    if (fs.existsSync(profilesFile)) {
      const profiles = parseCSV(profilesFile);
      
      for (const profile of profiles) {
        // Buscar usuario por email en nuevo Supabase
        const newUserId = await getUserByEmail(profile.email);
        
        if (!newUserId) {
          stats.warnings.push(`Usuario no encontrado en nuevo Supabase: ${profile.email}`);
          continue;
        }

        const { error } = await supabase
          .from('profiles')
          .upsert({
            id: newUserId, // Usar nuevo user_id
            email: profile.email,
            civil_name: profile.civil_name,
            submissive_name: profile.submissive_name,
            current_phase_id: profile.current_phase_id,
            obedience_streak: parseInt(profile.obedience_streak || '0'),
            obedience_score: parseFloat(profile.obedience_score || '0'),
            created_at: profile.created_at,
            updated_at: profile.updated_at,
            terms_accepted_at: profile.terms_accepted_at || null,
            diagnostic_completed_at: profile.diagnostic_completed_at || null,
          }, { onConflict: 'id' });

        if (error) {
          stats.errors.push(`Error insertando profile ${profile.email}: ${error.message}`);
        } else {
          stats.profiles++;
        }
      }
      console.log(`✅ Profiles migrados: ${stats.profiles}\n`);
    }
  } catch (error: any) {
    stats.errors.push(`Error migrando profiles: ${error.message}`);
    console.error('❌ Error:', error);
  }

  // ============================================
  // 6. MIGRAR DIAGNOSTIC RESPONSES
  // ============================================
  console.log('📝 Migrando diagnostic responses...');
  try {
    const responsesFile = path.join(exportsDir, 'diagnostic_responses-export-2025-10-27_17-10-46.csv');
    if (fs.existsSync(responsesFile)) {
      const responses = parseCSV(responsesFile);
      
      // Necesitamos el email, así que buscamos en profiles
      const profilesFile = path.join(exportsDir, 'profiles-export-2025-10-27_17-10-56.csv');
      const profiles = parseCSV(profilesFile);
      const userIdToEmail = new Map<string, string>();
      profiles.forEach(p => {
        userIdToEmail.set(p.id, p.email);
      });

      for (const response of responses) {
        const email = userIdToEmail.get(response.user_id);
        if (!email) continue;

        const newUserId = await getUserByEmail(email);
        if (!newUserId) continue;

        // Parse response_choices si es string
        let responseChoices = response.response_choices;
        if (typeof responseChoices === 'string') {
          try {
            responseChoices = JSON.parse(responseChoices || '[]');
          } catch {
            responseChoices = null;
          }
        }

        const { error } = await supabase
          .from('diagnostic_responses')
          .upsert({
            user_id: newUserId,
            question_id: response.question_id,
            response_text: response.response_text,
            response_choices: responseChoices,
            submitted_at: response.submitted_at,
          }, { onConflict: 'user_id,question_id' });

        if (error) {
          stats.errors.push(`Error insertando response para ${email}: ${error.message}`);
        } else {
          stats.diagnosticResponses++;
        }
      }
      console.log(`✅ Diagnostic responses migrados: ${stats.diagnosticResponses}\n`);
    }
  } catch (error: any) {
    stats.errors.push(`Error migrando diagnostic_responses: ${error.message}`);
    console.error('❌ Error:', error);
  }

  // ============================================
  // 7. MIGRAR RITUAL LOGS
  // ============================================
  console.log('📚 Migrando ritual logs...');
  try {
    const logsFile = path.join(exportsDir, 'user_ritual_logs-export-2025-10-27_17-10-28.csv');
    if (fs.existsSync(logsFile)) {
      const logs = parseCSV(logsFile);
      
      // Mapeo user_id -> email
      const profilesFile = path.join(exportsDir, 'profiles-export-2025-10-27_17-10-56.csv');
      const profiles = parseCSV(profilesFile);
      const userIdToEmail = new Map<string, string>();
      profiles.forEach(p => {
        userIdToEmail.set(p.id, p.email);
      });

      for (const log of logs) {
        const email = userIdToEmail.get(log.user_id);
        if (!email) continue;

        const newUserId = await getUserByEmail(email);
        if (!newUserId) continue;

        // Parse completion_data
        let completionData = log.completion_data;
        if (typeof completionData === 'string') {
          try {
            completionData = JSON.parse(completionData || '{}');
          } catch {
            completionData = {};
          }
        }

        const { error } = await supabase
          .from('user_ritual_logs')
          .insert({
            user_id: newUserId,
            ritual_id: log.ritual_id,
            completed_at: log.completed_at,
            completion_data: completionData,
            obedience_rating: log.obedience_rating || null,
          });

        if (error) {
          stats.errors.push(`Error insertando ritual log para ${email}: ${error.message}`);
        } else {
          stats.ritualLogs++;
        }
      }
      console.log(`✅ Ritual logs migrados: ${stats.ritualLogs}\n`);
    }
  } catch (error: any) {
    stats.errors.push(`Error migrando ritual_logs: ${error.message}`);
    console.error('❌ Error:', error);
  }

  // ============================================
  // 8. MIGRAR COMMAND ASSIGNMENTS
  // ============================================
  console.log('⚡ Migrando command assignments...');
  try {
    const assignmentsFile = path.join(exportsDir, 'command_assignments-export-2025-10-27_17-10-36.csv');
    if (fs.existsSync(assignmentsFile)) {
      const assignments = parseCSV(assignmentsFile);
      
      // Mapeo user_id -> email
      const profilesFile = path.join(exportsDir, 'profiles-export-2025-10-27_17-10-56.csv');
      const profiles = parseCSV(profilesFile);
      const userIdToEmail = new Map<string, string>();
      profiles.forEach(p => {
        userIdToEmail.set(p.id, p.email);
      });

      for (const assignment of assignments) {
        const email = userIdToEmail.get(assignment.user_id);
        if (!email) continue;

        const newUserId = await getUserByEmail(email);
        if (!newUserId) continue;

        const { error } = await supabase
          .from('command_assignments')
          .upsert({
            id: assignment.id,
            user_id: newUserId,
            command_id: assignment.command_id,
            assigned_at: assignment.assigned_at,
            completed_at: assignment.completed_at || null,
            expires_at: assignment.expires_at,
            status: assignment.status,
            submission_type: assignment.submission_type || null,
            submission_url: assignment.submission_url || null,
            submission_text: assignment.submission_text || null,
            points_awarded: parseInt(assignment.points_awarded || '0'),
          }, { onConflict: 'id' });

        if (error) {
          stats.errors.push(`Error insertando command assignment para ${email}: ${error.message}`);
        } else {
          stats.commandAssignments++;
        }
      }
      console.log(`✅ Command assignments migrados: ${stats.commandAssignments}\n`);
    }
  } catch (error: any) {
    stats.errors.push(`Error migrando command_assignments: ${error.message}`);
    console.error('❌ Error:', error);
  }

  // ============================================
  // 9. MIGRAR ACHIEVEMENTS
  // ============================================
  console.log('🏆 Migrando achievements...');
  try {
    const achievementsFile = path.join(exportsDir, 'achievements-export-2025-10-27_17-09-32.csv');
    if (fs.existsSync(achievementsFile)) {
      const achievements = parseCSV(achievementsFile);
      
      // Mapeo user_id -> email
      const profilesFile = path.join(exportsDir, 'profiles-export-2025-10-27_17-10-56.csv');
      const profiles = parseCSV(profilesFile);
      const userIdToEmail = new Map<string, string>();
      profiles.forEach(p => {
        userIdToEmail.set(p.id, p.email);
      });

      for (const achievement of achievements) {
        const email = userIdToEmail.get(achievement.user_id);
        if (!email) continue;

        const newUserId = await getUserByEmail(email);
        if (!newUserId) continue;

        const { error } = await supabase
          .from('achievements')
          .upsert({
            id: achievement.id,
            user_id: newUserId,
            achievement_key: achievement.achievement_key,
            achievement_title: achievement.achievement_title,
            achievement_description: achievement.achievement_description,
            icon_url: achievement.icon_url || null,
            unlocked_at: achievement.unlocked_at,
          }, { onConflict: 'id' });

        if (error) {
          stats.errors.push(`Error insertando achievement para ${email}: ${error.message}`);
        } else {
          stats.achievements++;
        }
      }
      console.log(`✅ Achievements migrados: ${stats.achievements}\n`);
    }
  } catch (error: any) {
    stats.errors.push(`Error migrando achievements: ${error.message}`);
    console.error('❌ Error:', error);
  }

  // ============================================
  // 10. MIGRAR USER ROLES
  // ============================================
  console.log('👑 Migrando user roles...');
  try {
    const rolesFile = path.join(exportsDir, 'user_roles-export-2025-10-27_17-11-42.csv');
    if (fs.existsSync(rolesFile)) {
      const roles = parseCSV(rolesFile);
      
      // Mapeo user_id -> email
      const profilesFile = path.join(exportsDir, 'profiles-export-2025-10-27_17-10-56.csv');
      const profiles = parseCSV(profilesFile);
      const userIdToEmail = new Map<string, string>();
      profiles.forEach(p => {
        userIdToEmail.set(p.id, p.email);
      });

      for (const role of roles) {
        const email = userIdToEmail.get(role.user_id);
        if (!email) continue;

        const newUserId = await getUserByEmail(email);
        if (!newUserId) continue;

        const { error } = await supabase
          .from('user_roles')
          .upsert({
            user_id: newUserId,
            role: role.role,
            assigned_at: role.assigned_at,
          }, { onConflict: 'user_id,role' });

        if (error) {
          stats.errors.push(`Error insertando role para ${email}: ${error.message}`);
        } else {
          stats.userRoles++;
        }
      }
      console.log(`✅ User roles migrados: ${stats.userRoles}\n`);
    }
  } catch (error: any) {
    stats.errors.push(`Error migrando user_roles: ${error.message}`);
    console.error('❌ Error:', error);
  }

  // ============================================
  // RESUMEN
  // ============================================
  console.log('\n📊 RESUMEN DE MIGRACIÓN:');
  console.log('========================');
  console.log(`✅ Phases: ${stats.phases}`);
  console.log(`✅ Rituals: ${stats.rituals}`);
  console.log(`✅ Commands: ${stats.commands}`);
  console.log(`✅ Questions: ${stats.questions}`);
  console.log(`✅ Profiles: ${stats.profiles}`);
  console.log(`✅ Diagnostic Responses: ${stats.diagnosticResponses}`);
  console.log(`✅ Ritual Logs: ${stats.ritualLogs}`);
  console.log(`✅ Command Assignments: ${stats.commandAssignments}`);
  console.log(`✅ Achievements: ${stats.achievements}`);
  console.log(`✅ User Roles: ${stats.userRoles}`);
  
  if (stats.warnings.length > 0) {
    console.log(`\n⚠️  Advertencias (${stats.warnings.length}):`);
    stats.warnings.forEach((warning, i) => {
      console.log(`  ${i + 1}. ${warning}`);
    });
  }
  
  if (stats.errors.length > 0) {
    console.log(`\n❌ Errores (${stats.errors.length}):`);
    stats.errors.forEach((error, i) => {
      console.log(`  ${i + 1}. ${error}`);
    });
  } else {
    console.log('\n🎉 ¡Migración completada sin errores!');
  }
}

// Ejecutar
if (require.main === module) {
  migrateData().catch(console.error);
}

export { migrateData };

