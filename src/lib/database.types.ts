export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '17.2';
  };
  public: {
    Tables: {
      affirmations: {
        Row: {
          created_at: string;
          id: string;
          library_key: string | null;
          text: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          library_key?: string | null;
          text?: string | null;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          library_key?: string | null;
          text?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      habit_checks: {
        Row: {
          checked_on: string;
          created_at: string;
          habit_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          checked_on: string;
          created_at?: string;
          habit_id: string;
          user_id?: string;
        };
        Update: {
          checked_on?: string;
          created_at?: string;
          habit_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'habit_checks_habit_id_fkey';
            columns: ['habit_id'];
            isOneToOne: false;
            referencedRelation: 'habits';
            referencedColumns: ['id'];
          },
        ];
      };
      habits: {
        Row: {
          adopt: string;
          created_at: string;
          id: string;
          leave: string | null;
          user_id: string;
          wish_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          adopt: string;
          created_at?: string;
          id?: string;
          leave?: string | null;
          user_id?: string;
          wish_id?: string | null;
        };
        Update: {
          adopt?: string;
          created_at?: string;
          id?: string;
          leave?: string | null;
          user_id?: string;
          wish_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'habits_wish_id_fkey';
            columns: ['wish_id'];
            isOneToOne: false;
            referencedRelation: 'wishes';
            referencedColumns: ['id'];
          },
        ];
      };
      journal_entries: {
        Row: {
          created_at: string;
          entry_on: string;
          id: string;
          kind: Database['public']['Enums']['journal_kind'];
          text: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          entry_on: string;
          id?: string;
          kind: Database['public']['Enums']['journal_kind'];
          text: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          entry_on?: string;
          id?: string;
          kind?: Database['public']['Enums']['journal_kind'];
          text?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      meditations: {
        Row: {
          audio_path: string | null;
          created_at: string;
          duration_sec: number | null;
          id: string;
          language: string;
          script_json: Json | null;
          status: Database['public']['Enums']['meditation_status'];
          wish_id: string;
        };
        ComputedFields: never;
        Insert: {
          audio_path?: string | null;
          created_at?: string;
          duration_sec?: number | null;
          id?: string;
          language: string;
          script_json?: Json | null;
          status?: Database['public']['Enums']['meditation_status'];
          wish_id: string;
        };
        Update: {
          audio_path?: string | null;
          created_at?: string;
          duration_sec?: number | null;
          id?: string;
          language?: string;
          script_json?: Json | null;
          status?: Database['public']['Enums']['meditation_status'];
          wish_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'meditations_wish_id_fkey';
            columns: ['wish_id'];
            isOneToOne: false;
            referencedRelation: 'wishes';
            referencedColumns: ['id'];
          },
        ];
      };
      phrases: {
        Row: {
          id: string;
          language: string;
          text: string;
          used_at: string | null;
          wish_id: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          language: string;
          text: string;
          used_at?: string | null;
          wish_id: string;
        };
        Update: {
          id?: string;
          language?: string;
          text?: string;
          used_at?: string | null;
          wish_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'phrases_wish_id_fkey';
            columns: ['wish_id'];
            isOneToOne: false;
            referencedRelation: 'wishes';
            referencedColumns: ['id'];
          },
        ];
      };
      practice_sessions: {
        Row: {
          created_at: string;
          entries: string[];
          id: string;
          method: Database['public']['Enums']['practice_method'];
          on_paper: boolean;
          practiced_on: string;
          user_id: string;
          wish_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          entries?: string[];
          id?: string;
          method: Database['public']['Enums']['practice_method'];
          on_paper?: boolean;
          practiced_on: string;
          user_id?: string;
          wish_id?: string | null;
        };
        Update: {
          created_at?: string;
          entries?: string[];
          id?: string;
          method?: Database['public']['Enums']['practice_method'];
          on_paper?: boolean;
          practiced_on?: string;
          user_id?: string;
          wish_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'practice_sessions_wish_id_fkey';
            columns: ['wish_id'];
            isOneToOne: false;
            referencedRelation: 'wishes';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          commitment_days: number | null;
          commitment_started_on: string | null;
          created_at: string;
          id: string;
          language: string;
          name: string | null;
          phrases_per_day: number;
          plan: Database['public']['Enums']['plan_type'];
          routine: NonNullable<Json>;
          time_windows: NonNullable<Json>;
          timezone: string;
        };
        ComputedFields: never;
        Insert: {
          commitment_days?: number | null;
          commitment_started_on?: string | null;
          created_at?: string;
          id: string;
          language?: string;
          name?: string | null;
          phrases_per_day?: number;
          plan?: Database['public']['Enums']['plan_type'];
          routine?: NonNullable<Json>;
          time_windows?: NonNullable<Json>;
          timezone?: string;
        };
        Update: {
          commitment_days?: number | null;
          commitment_started_on?: string | null;
          created_at?: string;
          id?: string;
          language?: string;
          name?: string | null;
          phrases_per_day?: number;
          plan?: Database['public']['Enums']['plan_type'];
          routine?: NonNullable<Json>;
          time_windows?: NonNullable<Json>;
          timezone?: string;
        };
        Relationships: [];
      };
      vision_board_items: {
        Row: {
          caption: string | null;
          created_at: string;
          id: string;
          image_path: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          caption?: string | null;
          created_at?: string;
          id?: string;
          image_path: string;
          user_id?: string;
        };
        Update: {
          caption?: string | null;
          created_at?: string;
          id?: string;
          image_path?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      wishes: {
        Row: {
          area: Database['public']['Enums']['life_area'] | null;
          created_at: string;
          id: string;
          identity: string | null;
          manifested_at: string | null;
          obstacle: string | null;
          plan: string | null;
          reflection: string | null;
          status: Database['public']['Enums']['wish_status'];
          text: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          area?: Database['public']['Enums']['life_area'] | null;
          created_at?: string;
          id?: string;
          identity?: string | null;
          manifested_at?: string | null;
          obstacle?: string | null;
          plan?: string | null;
          reflection?: string | null;
          status?: Database['public']['Enums']['wish_status'];
          text: string;
          user_id?: string;
        };
        Update: {
          area?: Database['public']['Enums']['life_area'] | null;
          created_at?: string;
          id?: string;
          identity?: string | null;
          manifested_at?: string | null;
          obstacle?: string | null;
          plan?: string | null;
          reflection?: string | null;
          status?: Database['public']['Enums']['wish_status'];
          text?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      delete_my_account: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
    };
    Enums: {
      journal_kind: 'note' | 'win';
      life_area:
        | 'love'
        | 'career'
        | 'money'
        | 'health'
        | 'peace'
        | 'self_love'
        | 'creativity'
        | 'relationships';
      meditation_status: 'generating' | 'ready' | 'error';
      plan_type: 'free' | 'premium';
      practice_method:
        'method369' | 'scripting' | 'gratitude' | 'visualization' | 'mirror' | 'review';
      wish_status: 'active' | 'manifested';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      journal_kind: ['note', 'win'],
      life_area: [
        'love',
        'career',
        'money',
        'health',
        'peace',
        'self_love',
        'creativity',
        'relationships',
      ],
      meditation_status: ['generating', 'ready', 'error'],
      plan_type: ['free', 'premium'],
      practice_method: ['method369', 'scripting', 'gratitude', 'visualization', 'mirror', 'review'],
      wish_status: ['active', 'manifested'],
    },
  },
} as const;
