export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          achievement_description: string | null
          achievement_key: string
          achievement_title: string
          icon_url: string | null
          id: string
          unlocked_at: string
          user_id: string
        }
        Insert: {
          achievement_description?: string | null
          achievement_key: string
          achievement_title: string
          icon_url?: string | null
          id?: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_description?: string | null
          achievement_key?: string
          achievement_title?: string
          icon_url?: string | null
          id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      command_assignments: {
        Row: {
          assigned_at: string
          command_id: string
          completed_at: string | null
          expires_at: string
          id: string
          points_awarded: number | null
          status: string
          submission_text: string | null
          submission_type: string | null
          submission_url: string | null
          user_id: string
        }
        Insert: {
          assigned_at?: string
          command_id: string
          completed_at?: string | null
          expires_at: string
          id?: string
          points_awarded?: number | null
          status?: string
          submission_text?: string | null
          submission_type?: string | null
          submission_url?: string | null
          user_id: string
        }
        Update: {
          assigned_at?: string
          command_id?: string
          completed_at?: string | null
          expires_at?: string
          id?: string
          points_awarded?: number | null
          status?: string
          submission_text?: string | null
          submission_type?: string | null
          submission_url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "command_assignments_command_id_fkey"
            columns: ["command_id"]
            isOneToOne: false
            referencedRelation: "real_life_commands"
            referencedColumns: ["id"]
          },
        ]
      }
      diagnostic_questions: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          options: Json | null
          question_order: number
          question_text: string
          question_type: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          options?: Json | null
          question_order: number
          question_text: string
          question_type: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          options?: Json | null
          question_order?: number
          question_text?: string
          question_type?: string
        }
        Relationships: []
      }
      diagnostic_responses: {
        Row: {
          id: string
          question_id: string
          response_choices: string[] | null
          response_text: string | null
          submitted_at: string | null
          user_id: string
        }
        Insert: {
          id?: string
          question_id: string
          response_choices?: string[] | null
          response_text?: string | null
          submitted_at?: string | null
          user_id: string
        }
        Update: {
          id?: string
          question_id?: string
          response_choices?: string[] | null
          response_text?: string | null
          submitted_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diagnostic_responses_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "diagnostic_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      phases: {
        Row: {
          created_at: string
          description: string
          id: string
          is_active: boolean | null
          narrative_intro: string | null
          phase_number: number
          title: string
        }
        Insert: {
          created_at?: string
          description: string
          id?: string
          is_active?: boolean | null
          narrative_intro?: string | null
          phase_number: number
          title: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean | null
          narrative_intro?: string | null
          phase_number?: number
          title?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          civil_name: string | null
          created_at: string
          current_phase_id: string | null
          diagnostic_completed_at: string | null
          email: string
          id: string
          obedience_score: number | null
          obedience_streak: number | null
          submissive_name: string | null
          terms_accepted_at: string | null
          updated_at: string
        }
        Insert: {
          civil_name?: string | null
          created_at?: string
          current_phase_id?: string | null
          diagnostic_completed_at?: string | null
          email: string
          id: string
          obedience_score?: number | null
          obedience_streak?: number | null
          submissive_name?: string | null
          terms_accepted_at?: string | null
          updated_at?: string
        }
        Update: {
          civil_name?: string | null
          created_at?: string
          current_phase_id?: string | null
          diagnostic_completed_at?: string | null
          email?: string
          id?: string
          obedience_score?: number | null
          obedience_streak?: number | null
          submissive_name?: string | null
          terms_accepted_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      real_life_commands: {
        Row: {
          assignment_type: string
          command_text: string
          created_at: string
          created_by: string
          id: string
          is_active: boolean | null
          obedience_points: number
          proof_type: string
          time_limit_hours: number
        }
        Insert: {
          assignment_type?: string
          command_text: string
          created_at?: string
          created_by: string
          id?: string
          is_active?: boolean | null
          obedience_points?: number
          proof_type: string
          time_limit_hours?: number
        }
        Update: {
          assignment_type?: string
          command_text?: string
          created_at?: string
          created_by?: string
          id?: string
          is_active?: boolean | null
          obedience_points?: number
          proof_type?: string
          time_limit_hours?: number
        }
        Relationships: []
      }
      ritual_overrides: {
        Row: {
          created_at: string | null
          created_by: string
          id: string
          is_locked: boolean | null
          is_unlocked: boolean | null
          override_reason: string | null
          ritual_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          created_by: string
          id?: string
          is_locked?: boolean | null
          is_unlocked?: boolean | null
          override_reason?: string | null
          ritual_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          created_by?: string
          id?: string
          is_locked?: boolean | null
          is_unlocked?: boolean | null
          override_reason?: string | null
          ritual_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ritual_overrides_ritual_id_fkey"
            columns: ["ritual_id"]
            isOneToOne: false
            referencedRelation: "rituals"
            referencedColumns: ["id"]
          },
        ]
      }
      rituals: {
        Row: {
          completion_count_required: number | null
          created_at: string
          description: string
          id: string
          phase_id: string
          pillars: string[] | null
          ritual_config: Json | null
          ritual_order: number
          ritual_type: string
          title: string
          unlock_condition: string | null
        }
        Insert: {
          completion_count_required?: number | null
          created_at?: string
          description: string
          id?: string
          phase_id: string
          pillars?: string[] | null
          ritual_config?: Json | null
          ritual_order: number
          ritual_type: string
          title: string
          unlock_condition?: string | null
        }
        Update: {
          completion_count_required?: number | null
          created_at?: string
          description?: string
          id?: string
          phase_id?: string
          pillars?: string[] | null
          ritual_config?: Json | null
          ritual_order?: number
          ritual_type?: string
          title?: string
          unlock_condition?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "rituals_phase_id_fkey"
            columns: ["phase_id"]
            isOneToOne: false
            referencedRelation: "phases"
            referencedColumns: ["id"]
          },
        ]
      }
      trigger_postcards: {
        Row: {
          created_at: string
          created_by: string | null
          display_count: number | null
          id: string
          is_active: boolean | null
          last_displayed_at: string | null
          main_phrase: string
          sub_phrase: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          display_count?: number | null
          id?: string
          is_active?: boolean | null
          last_displayed_at?: string | null
          main_phrase: string
          sub_phrase?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          display_count?: number | null
          id?: string
          is_active?: boolean | null
          last_displayed_at?: string | null
          main_phrase?: string
          sub_phrase?: string | null
        }
        Relationships: []
      }
      triggers: {
        Row: {
          id: string
          message: string
          read_at: string | null
          sender_id: string | null
          sent_at: string
          trigger_type: string | null
          user_id: string
        }
        Insert: {
          id?: string
          message: string
          read_at?: string | null
          sender_id?: string | null
          sent_at?: string
          trigger_type?: string | null
          user_id: string
        }
        Update: {
          id?: string
          message?: string
          read_at?: string | null
          sender_id?: string | null
          sent_at?: string
          trigger_type?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_postcard_views: {
        Row: {
          dismissed_at: string | null
          id: string
          postcard_id: string
          user_id: string
          viewed_at: string | null
          viewing_duration: number | null
        }
        Insert: {
          dismissed_at?: string | null
          id?: string
          postcard_id: string
          user_id: string
          viewed_at?: string | null
          viewing_duration?: number | null
        }
        Update: {
          dismissed_at?: string | null
          id?: string
          postcard_id?: string
          user_id?: string
          viewed_at?: string | null
          viewing_duration?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "user_postcard_views_postcard_id_fkey"
            columns: ["postcard_id"]
            isOneToOne: false
            referencedRelation: "trigger_postcards"
            referencedColumns: ["id"]
          },
        ]
      }
      user_ritual_logs: {
        Row: {
          completed_at: string
          completion_data: Json | null
          id: string
          obedience_rating: number | null
          ritual_id: string
          user_id: string
        }
        Insert: {
          completed_at?: string
          completion_data?: Json | null
          id?: string
          obedience_rating?: number | null
          ritual_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          completion_data?: Json | null
          id?: string
          obedience_rating?: number | null
          ritual_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_ritual_logs_ritual_id_fkey"
            columns: ["ritual_id"]
            isOneToOne: false
            referencedRelation: "rituals"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          assigned_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          assigned_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          assigned_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      assign_command_to_users: {
        Args: {
          p_assignment_type: string
          p_command_id: string
          p_target_user_id?: string
          p_time_limit_hours?: number
        }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "submissive"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "submissive"],
    },
  },
} as const
