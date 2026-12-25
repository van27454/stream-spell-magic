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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      coin_packs: {
        Row: {
          active: boolean
          coins: number
          created_at: string
          currency: string
          id: string
          name: string
          price: number
          sort: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          coins: number
          created_at?: string
          currency?: string
          id?: string
          name: string
          price: number
          sort?: number
        }
        Update: {
          active?: boolean
          coins?: number
          created_at?: string
          currency?: string
          id?: string
          name?: string
          price?: number
          sort?: number
        }
        Relationships: []
      }
      coin_purchases: {
        Row: {
          address: string
          asset: string
          coins: number
          created_at: string
          currency: string
          id: string
          network: string
          note: string | null
          pack_id: string | null
          pack_name: string
          price: number
          reviewed_at: string | null
          status: string
          tx_hash: string
          user_id: string
          wallet_id: string | null
        }
        ComputedFields: never
        Insert: {
          address: string
          asset: string
          coins: number
          created_at?: string
          currency: string
          id?: string
          network: string
          note?: string | null
          pack_id?: string | null
          pack_name: string
          price: number
          reviewed_at?: string | null
          status?: string
          tx_hash: string
          user_id: string
          wallet_id?: string | null
        }
        Update: {
          address?: string
          asset?: string
          coins?: number
          created_at?: string
          currency?: string
          id?: string
          network?: string
          note?: string | null
          pack_id?: string | null
          pack_name?: string
          price?: number
          reviewed_at?: string | null
          status?: string
          tx_hash?: string
          user_id?: string
          wallet_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coin_purchases_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "coin_packs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coin_purchases_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "crypto_wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      coin_transactions: {
        Row: {
          amount: number
          created_at: string
          id: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          reason: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      crypto_wallets: {
        Row: {
          active: boolean
          address: string
          asset: string
          created_at: string
          id: string
          network: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address: string
          asset: string
          created_at?: string
          id?: string
          network: string
        }
        Update: {
          active?: boolean
          address?: string
          asset?: string
          created_at?: string
          id?: string
          network?: string
        }
        Relationships: []
      }
      oracle_readings: {
        Row: {
          cards: Json | null
          created_at: string
          id: string
          kind: string
          question: string
          reading: string
          sign: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cards?: Json | null
          created_at?: string
          id?: string
          kind?: string
          question: string
          reading: string
          sign?: string | null
          user_id?: string | null
        }
        Update: {
          cards?: Json | null
          created_at?: string
          id?: string
          kind?: string
          question?: string
          reading?: string
          sign?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          coins: number
          created_at: string
          display_name: string | null
          id: string
          sign: string | null
        }
        ComputedFields: never
        Insert: {
          coins?: number
          created_at?: string
          display_name?: string | null
          id: string
          sign?: string | null
        }
        Update: {
          coins?: number
          created_at?: string
          display_name?: string | null
          id?: string
          sign?: string | null
        }
        Relationships: []
      }
      spall_ai_access: {
        Row: {
          blocked: boolean
          id: boolean
          message: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blocked?: boolean
          id?: boolean
          message?: string
          updated_at?: string
        }
        Update: {
          blocked?: boolean
          id?: boolean
          message?: string
          updated_at?: string
        }
        Relationships: []
      }
      spall_readings: {
        Row: {
          cost: number
          created_at: string
          defect_id: string
          error: string | null
          filename: string
          id: string
          image_data: string
          note: string
          reading: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cost?: number
          created_at?: string
          defect_id?: string
          error?: string | null
          filename: string
          id: string
          image_data: string
          note?: string
          reading?: string | null
          status?: string
          user_id: string
        }
        Update: {
          cost?: number
          created_at?: string
          defect_id?: string
          error?: string | null
          filename?: string
          id?: string
          image_data?: string
          note?: string
          reading?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      spall_workspaces: {
        Row: {
          data: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          data?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      add_coins: {
        Args: { _amount: number; _reason: string; _user_id: string }
        Returns: number
      }
      begin_spall_reading: {
        Args: {
          _defect_id: string
          _filename: string
          _id: string
          _image_data: string
          _note: string
          _user_id: string
        }
        Returns: Json
      }
      finish_spall_reading: {
        Args: {
          _error: string
          _id: string
          _reading: string
          _user_id: string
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
      is_trc20_network: { Args: { _network: string }; Returns: boolean }
      review_coin_purchase: {
        Args: { _approve: boolean; _note?: string; _purchase_id: string }
        Returns: string
      }
      spend_coins: {
        Args: { _amount: number; _reason: string; _user_id: string }
        Returns: number
      }
      submit_coin_purchase: {
        Args: { _pack_id: string; _tx_hash: string; _wallet_id: string }
        Returns: string
      }
      valid_crypto_transaction: {
        Args: { _network: string; _tx: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "user"],
    },
  },
} as const
