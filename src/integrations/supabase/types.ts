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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      dog_photos: {
        Row: {
          created_at: string
          dog_id: string
          id: string
          is_primary: boolean
          order_index: number
          photo_url: string
        }
        Insert: {
          created_at?: string
          dog_id: string
          id?: string
          is_primary?: boolean
          order_index?: number
          photo_url: string
        }
        Update: {
          created_at?: string
          dog_id?: string
          id?: string
          is_primary?: boolean
          order_index?: number
          photo_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "dog_photos_dog_id_fkey"
            columns: ["dog_id"]
            isOneToOne: false
            referencedRelation: "dogs"
            referencedColumns: ["id"]
          },
        ]
      }
      dogs: {
        Row: {
          age: number
          bio: string | null
          breed: string
          created_at: string
          energy_level: Database["public"]["Enums"]["energy_level"]
          favorite_treats: string | null
          id: string
          is_active: boolean
          is_verified: boolean
          latitude: number | null
          longitude: number | null
          name: string
          owner_id: string
          size: Database["public"]["Enums"]["dog_size"]
          traits: string[] | null
          updated_at: string
        }
        Insert: {
          age: number
          bio?: string | null
          breed: string
          created_at?: string
          energy_level?: Database["public"]["Enums"]["energy_level"]
          favorite_treats?: string | null
          id?: string
          is_active?: boolean
          is_verified?: boolean
          latitude?: number | null
          longitude?: number | null
          name: string
          owner_id: string
          size: Database["public"]["Enums"]["dog_size"]
          traits?: string[] | null
          updated_at?: string
        }
        Update: {
          age?: number
          bio?: string | null
          breed?: string
          created_at?: string
          energy_level?: Database["public"]["Enums"]["energy_level"]
          favorite_treats?: string | null
          id?: string
          is_active?: boolean
          is_verified?: boolean
          latitude?: number | null
          longitude?: number | null
          name?: string
          owner_id?: string
          size?: Database["public"]["Enums"]["dog_size"]
          traits?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dogs_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      health_records: {
        Row: {
          created_at: string
          document_url: string | null
          dog_id: string
          expiry_date: string | null
          id: string
          is_verified: boolean
          vaccination_date: string
          vaccination_type: string
          veterinarian_name: string | null
        }
        Insert: {
          created_at?: string
          document_url?: string | null
          dog_id: string
          expiry_date?: string | null
          id?: string
          is_verified?: boolean
          vaccination_date: string
          vaccination_type: string
          veterinarian_name?: string | null
        }
        Update: {
          created_at?: string
          document_url?: string | null
          dog_id?: string
          expiry_date?: string | null
          id?: string
          is_verified?: boolean
          vaccination_date?: string
          vaccination_type?: string
          veterinarian_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "health_records_dog_id_fkey"
            columns: ["dog_id"]
            isOneToOne: false
            referencedRelation: "dogs"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          created_at: string
          dog_1_id: string
          dog_2_id: string
          id: string
          is_super_match: boolean
        }
        Insert: {
          created_at?: string
          dog_1_id: string
          dog_2_id: string
          id?: string
          is_super_match?: boolean
        }
        Update: {
          created_at?: string
          dog_1_id?: string
          dog_2_id?: string
          id?: string
          is_super_match?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "matches_dog_1_id_fkey"
            columns: ["dog_1_id"]
            isOneToOne: false
            referencedRelation: "dogs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_dog_2_id_fkey"
            columns: ["dog_2_id"]
            isOneToOne: false
            referencedRelation: "dogs"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string | null
          created_at: string
          id: string
          image_url: string | null
          is_read: boolean
          latitude: number | null
          longitude: number | null
          match_id: string
          message_type: Database["public"]["Enums"]["message_type"]
          sender_dog_id: string
        }
        Insert: {
          content?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_read?: boolean
          latitude?: number | null
          longitude?: number | null
          match_id: string
          message_type?: Database["public"]["Enums"]["message_type"]
          sender_dog_id: string
        }
        Update: {
          content?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_read?: boolean
          latitude?: number | null
          longitude?: number | null
          match_id?: string
          message_type?: Database["public"]["Enums"]["message_type"]
          sender_dog_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_dog_id_fkey"
            columns: ["sender_dog_id"]
            isOneToOne: false
            referencedRelation: "dogs"
            referencedColumns: ["id"]
          },
        ]
      }
      playdates: {
        Row: {
          created_at: string
          created_by_dog_id: string
          id: string
          latitude: number | null
          location_name: string
          longitude: number | null
          match_id: string
          notes: string | null
          scheduled_for: string
          status: Database["public"]["Enums"]["playdate_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by_dog_id: string
          id?: string
          latitude?: number | null
          location_name: string
          longitude?: number | null
          match_id: string
          notes?: string | null
          scheduled_for: string
          status?: Database["public"]["Enums"]["playdate_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by_dog_id?: string
          id?: string
          latitude?: number | null
          location_name?: string
          longitude?: number | null
          match_id?: string
          notes?: string | null
          scheduled_for?: string
          status?: Database["public"]["Enums"]["playdate_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "playdates_created_by_dog_id_fkey"
            columns: ["created_by_dog_id"]
            isOneToOne: false
            referencedRelation: "dogs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "playdates_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          bio: string | null
          created_at: string
          email: string
          first_name: string
          id: string
          is_verified: boolean
          last_name: string
          location: string | null
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          bio?: string | null
          created_at?: string
          email: string
          first_name: string
          id?: string
          is_verified?: boolean
          last_name: string
          location?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          is_verified?: boolean
          last_name?: string
          location?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      subscribers: {
        Row: {
          boosts_remaining: number
          created_at: string
          email: string
          id: string
          last_boost_reset: string | null
          stripe_customer_id: string | null
          subscribed: boolean
          subscription_end: string | null
          subscription_tier: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          boosts_remaining?: number
          created_at?: string
          email: string
          id?: string
          last_boost_reset?: string | null
          stripe_customer_id?: string | null
          subscribed?: boolean
          subscription_end?: string | null
          subscription_tier?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          boosts_remaining?: number
          created_at?: string
          email?: string
          id?: string
          last_boost_reset?: string | null
          stripe_customer_id?: string | null
          subscribed?: boolean
          subscription_end?: string | null
          subscription_tier?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      swipe_actions: {
        Row: {
          created_at: string
          id: string
          swipe_type: Database["public"]["Enums"]["swipe_type"]
          swiped_dog_id: string
          swiper_dog_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          swipe_type: Database["public"]["Enums"]["swipe_type"]
          swiped_dog_id: string
          swiper_dog_id: string
        }
        Update: {
          created_at?: string
          id?: string
          swipe_type?: Database["public"]["Enums"]["swipe_type"]
          swiped_dog_id?: string
          swiper_dog_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "swipe_actions_swiped_dog_id_fkey"
            columns: ["swiped_dog_id"]
            isOneToOne: false
            referencedRelation: "dogs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "swipe_actions_swiper_dog_id_fkey"
            columns: ["swiper_dog_id"]
            isOneToOne: false
            referencedRelation: "dogs"
            referencedColumns: ["id"]
          },
        ]
      }
      third_party_offers: {
        Row: {
          category: string
          created_at: string
          description: string
          discount_amount: string | null
          expires_at: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          partner_name: string
          partner_url: string | null
          promo_code: string | null
          terms: string | null
          title: string
          updated_at: string
        }
        Insert: {
          category: string
          created_at?: string
          description: string
          discount_amount?: string | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          partner_name: string
          partner_url?: string | null
          promo_code?: string | null
          terms?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          discount_amount?: string | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          partner_name?: string
          partner_url?: string | null
          promo_code?: string | null
          terms?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_perk_redemptions: {
        Row: {
          created_at: string
          id: string
          metadata: Json | null
          offer_id: string | null
          perk_type: string
          redeemed_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          metadata?: Json | null
          offer_id?: string | null
          perk_type: string
          redeemed_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          metadata?: Json | null
          offer_id?: string | null
          perk_type?: string
          redeemed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_perk_redemptions_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "third_party_offers"
            referencedColumns: ["id"]
          },
        ]
      }
      user_reports: {
        Row: {
          created_at: string
          description: string
          id: string
          is_resolved: boolean
          report_type: Database["public"]["Enums"]["report_type"]
          reported_dog_id: string | null
          reported_user_id: string | null
          reporter_id: string
        }
        Insert: {
          created_at?: string
          description: string
          id?: string
          is_resolved?: boolean
          report_type: Database["public"]["Enums"]["report_type"]
          reported_dog_id?: string | null
          reported_user_id?: string | null
          reporter_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          is_resolved?: boolean
          report_type?: Database["public"]["Enums"]["report_type"]
          reported_dog_id?: string | null
          reported_user_id?: string | null
          reporter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_reports_reported_dog_id_fkey"
            columns: ["reported_dog_id"]
            isOneToOne: false
            referencedRelation: "dogs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_reports_reported_user_id_fkey"
            columns: ["reported_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      send_push_notification: {
        Args: {
          data_param?: Json
          message_param: string
          title_param: string
          type_param?: string
          user_id_param: string
        }
        Returns: undefined
      }
    }
    Enums: {
      dog_size: "small" | "medium" | "large"
      energy_level: "low" | "medium" | "high"
      message_type: "text" | "image" | "location" | "playdate"
      playdate_status: "pending" | "confirmed" | "completed" | "cancelled"
      report_type:
        | "inappropriate_content"
        | "harassment"
        | "fake_profile"
        | "safety_concern"
        | "other"
      swipe_type: "like" | "dislike" | "super_like"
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
      dog_size: ["small", "medium", "large"],
      energy_level: ["low", "medium", "high"],
      message_type: ["text", "image", "location", "playdate"],
      playdate_status: ["pending", "confirmed", "completed", "cancelled"],
      report_type: [
        "inappropriate_content",
        "harassment",
        "fake_profile",
        "safety_concern",
        "other",
      ],
      swipe_type: ["like", "dislike", "super_like"],
    },
  },
} as const
