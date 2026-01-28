export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4";
  };
  public: {
    Tables: {
      curation: {
        Row: {
          active: boolean;
          created_at: string;
          deleted_at: string | null;
          end_date: string | null;
          id: string;
          priority: number;
          start_date: string | null;
          subtitle: string | null;
          title: string;
          updated_at: string;
          version: number;
          video_ids: Json;
        };
        Insert: {
          active?: boolean;
          created_at?: string;
          deleted_at?: string | null;
          end_date?: string | null;
          id?: string;
          priority?: number;
          start_date?: string | null;
          subtitle?: string | null;
          title: string;
          updated_at?: string;
          version?: number;
          video_ids?: Json;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          deleted_at?: string | null;
          end_date?: string | null;
          id?: string;
          priority?: number;
          start_date?: string | null;
          subtitle?: string | null;
          title?: string;
          updated_at?: string;
          version?: number;
          video_ids?: Json;
        };
        Relationships: [];
      };
      curation_snooze: {
        Row: {
          created_at: string;
          curation_id: string;
          curation_snapshot: Json;
          deleted_at: string | null;
          id: string;
          updated_at: string;
          user_id: string;
          version: number;
        };
        Insert: {
          created_at?: string;
          curation_id: string;
          curation_snapshot: Json;
          deleted_at?: string | null;
          id?: string;
          updated_at?: string;
          user_id: string;
          version?: number;
        };
        Update: {
          created_at?: string;
          curation_id?: string;
          curation_snapshot?: Json;
          deleted_at?: string | null;
          id?: string;
          updated_at?: string;
          user_id?: string;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "fk_curation_snooze_curation_id";
            columns: ["curation_id"];
            isOneToOne: false;
            referencedRelation: "curation";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fk_curation_snooze_user_id";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string | null;
          full_name: string | null;
          id: string;
          inflow_channels: Json | null;
          interests: Json | null;
          is_admin: boolean | null;
          job: Json | null;
          marketing_terms: Json | null;
          status: Database["public"]["Enums"]["profile_status"] | null;
          updated_at: string | null;
          username: string | null;
          website: string | null;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string | null;
          full_name?: string | null;
          id: string;
          inflow_channels?: Json | null;
          interests?: Json | null;
          is_admin?: boolean | null;
          job?: Json | null;
          marketing_terms?: Json | null;
          status?: Database["public"]["Enums"]["profile_status"] | null;
          updated_at?: string | null;
          username?: string | null;
          website?: string | null;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string | null;
          full_name?: string | null;
          id?: string;
          inflow_channels?: Json | null;
          interests?: Json | null;
          is_admin?: boolean | null;
          job?: Json | null;
          marketing_terms?: Json | null;
          status?: Database["public"]["Enums"]["profile_status"] | null;
          updated_at?: string | null;
          username?: string | null;
          website?: string | null;
        };
        Relationships: [];
      };
      summary_history: {
        Row: {
          created_at: string;
          deleted_at: string | null;
          id: string;
          title: string;
          updated_at: string;
          user_id: string;
          video_id: string;
          video_summary_id: Json;
        };
        Insert: {
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          title: string;
          updated_at?: string;
          user_id: string;
          video_id: string;
          video_summary_id?: Json;
        };
        Update: {
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          title?: string;
          updated_at?: string;
          user_id?: string;
          video_id?: string;
          video_summary_id?: Json;
        };
        Relationships: [
          {
            foreignKeyName: "fk_summary_history_user_id";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      vote: {
        Row: {
          created_at: string;
          deleted_at: string | null;
          feedback_down: Json | null;
          feedback_up: Json | null;
          id: string;
          summary_id: number | null;
          summary_type: string;
          updated_at: string;
          user_id: string;
          version: number;
          video_id: string;
          vote_type: string | null;
        };
        Insert: {
          created_at?: string;
          deleted_at?: string | null;
          feedback_down?: Json | null;
          feedback_up?: Json | null;
          id?: string;
          summary_id?: number | null;
          summary_type: string;
          updated_at?: string;
          user_id: string;
          version?: number;
          video_id: string;
          vote_type?: string | null;
        };
        Update: {
          created_at?: string;
          deleted_at?: string | null;
          feedback_down?: Json | null;
          feedback_up?: Json | null;
          id?: string;
          summary_id?: number | null;
          summary_type?: string;
          updated_at?: string;
          user_id?: string;
          version?: number;
          video_id?: string;
          vote_type?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fk_vote_user_id";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      vote_statistics: {
        Row: {
          down_votes: number | null;
          total_votes: number | null;
          up_vote_percentage: number | null;
          up_votes: number | null;
          video_id: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      profile_status: "deleted" | "suspended";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      profile_status: ["deleted", "suspended"],
    },
  },
} as const;
