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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string
          admin_email: string | null
          admin_user_id: string | null
          created_at: string
          details: NonNullable<Json>
          entity: string | null
          entity_id: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_email?: string | null
          admin_user_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity?: string | null
          entity_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          admin_email?: string | null
          admin_user_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity?: string | null
          entity_id?: string | null
          id?: string
        }
        Relationships: []
      }
      advertising_choices: {
        Row: {
          choice: string
          country: string | null
          id: string
          notice_version: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          choice: string
          country?: string | null
          id?: string
          notice_version?: string
          updated_at?: string
        }
        Update: {
          choice?: string
          country?: string | null
          id?: string
          notice_version?: string
          updated_at?: string
        }
        Relationships: []
      }
      billing_templates: {
        Row: {
          body: string
          regua: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          regua: string
          updated_at?: string
        }
        Update: {
          body?: string
          regua?: string
          updated_at?: string
        }
        Relationships: []
      }
      campaign_links: {
        Row: {
          campaign_id: string
          code: string
          created_at: string
          created_by: string | null
          id: string
          label: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          code: string
          created_at?: string
          created_by?: string | null
          id?: string
          label: string
        }
        Update: {
          campaign_id?: string
          code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          label?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_links_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          active: boolean
          created_at: string
          destination_whatsapp: string | null
          id: string
          meta_pixel_id: string | null
          name: string
          prefilled_message: string | null
          seller_id: string | null
          slug: string
          tiktok_pixel_id: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          destination_whatsapp?: string | null
          id?: string
          meta_pixel_id?: string | null
          name: string
          prefilled_message?: string | null
          seller_id?: string | null
          slug: string
          tiktok_pixel_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          destination_whatsapp?: string | null
          id?: string
          meta_pixel_id?: string | null
          name?: string
          prefilled_message?: string | null
          seller_id?: string | null
          slug?: string
          tiktok_pixel_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "sellers"
            referencedColumns: ["id"]
          },
        ]
      }
      clicks: {
        Row: {
          advertising_allowed: boolean
          advertising_choice_id: string | null
          campaign_id: string | null
          created_at: string
          fbc: string | null
          fbclid: string | null
          fbp: string | null
          id: string
          ip_hash: string | null
          landing_page_id: string | null
          lead_at: string | null
          link_id: string | null
          meta_lead_error: string | null
          meta_lead_status: string | null
          ref_code: string
          session_id: string | null
          source: string
          state: string | null
          ttclid: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          advertising_allowed?: boolean
          advertising_choice_id?: string | null
          campaign_id?: string | null
          created_at?: string
          fbc?: string | null
          fbclid?: string | null
          fbp?: string | null
          id?: string
          ip_hash?: string | null
          landing_page_id?: string | null
          lead_at?: string | null
          link_id?: string | null
          meta_lead_error?: string | null
          meta_lead_status?: string | null
          ref_code: string
          session_id?: string | null
          source?: string
          state?: string | null
          ttclid?: string | null
          user_agent?: string | null
        }
        Update: {
          advertising_allowed?: boolean
          advertising_choice_id?: string | null
          campaign_id?: string | null
          created_at?: string
          fbc?: string | null
          fbclid?: string | null
          fbp?: string | null
          id?: string
          ip_hash?: string | null
          landing_page_id?: string | null
          lead_at?: string | null
          link_id?: string | null
          meta_lead_error?: string | null
          meta_lead_status?: string | null
          ref_code?: string
          session_id?: string | null
          source?: string
          state?: string | null
          ttclid?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clicks_advertising_choice_id_fkey"
            columns: ["advertising_choice_id"]
            isOneToOne: false
            referencedRelation: "advertising_choices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clicks_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clicks_landing_page_id_fkey"
            columns: ["landing_page_id"]
            isOneToOne: false
            referencedRelation: "landing_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clicks_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "campaign_links"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_schedules: {
        Row: {
          alerted_at: string | null
          created_at: string
          id: string
          last_error: string | null
          last_exp_date: string | null
          months_applied: number
          next_run_at: string | null
          order_id: string
          panel_username: string
          status: string
          total_months: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alerted_at?: string | null
          created_at?: string
          id?: string
          last_error?: string | null
          last_exp_date?: string | null
          months_applied?: number
          next_run_at?: string | null
          order_id: string
          panel_username: string
          status?: string
          total_months: number
          updated_at?: string
        }
        Update: {
          alerted_at?: string | null
          created_at?: string
          id?: string
          last_error?: string | null
          last_exp_date?: string | null
          months_applied?: number
          next_run_at?: string | null
          order_id?: string
          panel_username?: string
          status?: string
          total_months?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_schedules_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_ad_spend: {
        Row: {
          campaign_id: string | null
          created_at: string
          date: string
          id: string
          notes: string | null
          spend_cents: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          created_at?: string
          date: string
          id?: string
          notes?: string | null
          spend_cents?: number
          updated_at?: string
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          date?: string
          id?: string
          notes?: string | null
          spend_cents?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_ad_spend_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          created_at: string
          id: string
          metadata: NonNullable<Json>
          order_id: string | null
          ref_code: string | null
          session_id: string | null
          type: Database["public"]["Enums"]["event_type"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          order_id?: string | null
          ref_code?: string | null
          session_id?: string | null
          type: Database["public"]["Enums"]["event_type"]
        }
        Update: {
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          order_id?: string | null
          ref_code?: string | null
          session_id?: string | null
          type?: Database["public"]["Enums"]["event_type"]
        }
        Relationships: [
          {
            foreignKeyName: "events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      integration_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: string
        }
        Relationships: []
      }
      landing_pages: {
        Row: {
          active: boolean
          badge_top: string | null
          benefits: NonNullable<Json>
          campaign_id: string | null
          created_at: string
          cta_subtext: string | null
          cta_text: string
          faq: NonNullable<Json>
          headline: string
          id: string
          leads_count: number
          meta_pixel_id: string | null
          slug: string
          subheadline: string | null
          title: string
          updated_at: string
          views_count: number
          whatsapp_message: string | null
          whatsapp_number: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          badge_top?: string | null
          benefits?: NonNullable<Json>
          campaign_id?: string | null
          created_at?: string
          cta_subtext?: string | null
          cta_text?: string
          faq?: NonNullable<Json>
          headline: string
          id?: string
          leads_count?: number
          meta_pixel_id?: string | null
          slug: string
          subheadline?: string | null
          title: string
          updated_at?: string
          views_count?: number
          whatsapp_message?: string | null
          whatsapp_number?: string | null
        }
        Update: {
          active?: boolean
          badge_top?: string | null
          benefits?: NonNullable<Json>
          campaign_id?: string | null
          created_at?: string
          cta_subtext?: string | null
          cta_text?: string
          faq?: NonNullable<Json>
          headline?: string
          id?: string
          leads_count?: number
          meta_pixel_id?: string | null
          slug?: string
          subheadline?: string | null
          title?: string
          updated_at?: string
          views_count?: number
          whatsapp_message?: string | null
          whatsapp_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "landing_pages_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications_log: {
        Row: {
          channel: string
          created_at: string
          id: string
          order_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          id?: string
          order_id?: string | null
          status: string
        }
        Update: {
          channel?: string
          created_at?: string
          id?: string
          order_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_log_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          abacate_id: string | null
          amount_cents: number
          campaign_id: string | null
          created_at: string
          customer_email: string | null
          customer_name: string
          customer_phone: string
          event_id: string | null
          id: string
          paid_at: string | null
          panel_username: string
          pix_brcode: string | null
          pix_qr_base64: string | null
          plan_id: string
          ref_code: string | null
          renewal_error: string | null
          renewed_at: string | null
          seller_id: string | null
          status: Database["public"]["Enums"]["order_status"]
        }
        ComputedFields: never
        Insert: {
          abacate_id?: string | null
          amount_cents: number
          campaign_id?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name: string
          customer_phone: string
          event_id?: string | null
          id?: string
          paid_at?: string | null
          panel_username: string
          pix_brcode?: string | null
          pix_qr_base64?: string | null
          plan_id: string
          ref_code?: string | null
          renewal_error?: string | null
          renewed_at?: string | null
          seller_id?: string | null
          status?: Database["public"]["Enums"]["order_status"]
        }
        Update: {
          abacate_id?: string | null
          amount_cents?: number
          campaign_id?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string
          event_id?: string | null
          id?: string
          paid_at?: string | null
          panel_username?: string
          pix_brcode?: string | null
          pix_qr_base64?: string | null
          plan_id?: string
          ref_code?: string | null
          renewal_error?: string | null
          renewed_at?: string | null
          seller_id?: string | null
          status?: Database["public"]["Enums"]["order_status"]
        }
        Relationships: [
          {
            foreignKeyName: "orders_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "sellers"
            referencedColumns: ["id"]
          },
        ]
      }
      panel_clients: {
        Row: {
          blocked: boolean
          connections: number | null
          expires_at: string | null
          last_seen_at: string | null
          notes: string | null
          panel_id: string
          password: string | null
          phone: string | null
          registered_at: string | null
          status: string | null
          synced_at: string
          username: string
        }
        ComputedFields: never
        Insert: {
          blocked?: boolean
          connections?: number | null
          expires_at?: string | null
          last_seen_at?: string | null
          notes?: string | null
          panel_id: string
          password?: string | null
          phone?: string | null
          registered_at?: string | null
          status?: string | null
          synced_at?: string
          username: string
        }
        Update: {
          blocked?: boolean
          connections?: number | null
          expires_at?: string | null
          last_seen_at?: string | null
          notes?: string | null
          panel_id?: string
          password?: string | null
          phone?: string | null
          registered_at?: string | null
          status?: string | null
          synced_at?: string
          username?: string
        }
        Relationships: []
      }
      plans: {
        Row: {
          active: boolean
          id: string
          months: number
          name: string
          price_cents: number
          slug: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          id?: string
          months: number
          name: string
          price_cents: number
          slug: string
        }
        Update: {
          active?: boolean
          id?: string
          months?: number
          name?: string
          price_cents?: number
          slug?: string
        }
        Relationships: []
      }
      renewal_retries: {
        Row: {
          attempt: number
          created_at: string
          id: string
          last_error: string | null
          order_id: string
          run_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          attempt: number
          created_at?: string
          id?: string
          last_error?: string | null
          order_id: string
          run_at: string
          status?: string
        }
        Update: {
          attempt?: number
          created_at?: string
          id?: string
          last_error?: string | null
          order_id?: string
          run_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "renewal_retries_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      sellers: {
        Row: {
          active: boolean
          commission_bps: number
          id: string
          login_email: string | null
          name: string
          telegram_chat_id: string | null
          telegram_tested_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          commission_bps?: number
          id?: string
          login_email?: string | null
          name: string
          telegram_chat_id?: string | null
          telegram_tested_at?: string | null
          user_id?: string | null
        }
        Update: {
          active?: boolean
          commission_bps?: number
          id?: string
          login_email?: string | null
          name?: string
          telegram_chat_id?: string | null
          telegram_tested_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      test_accounts: {
        Row: {
          created_at: string
          created_by: string | null
          customer_name: string | null
          customer_phone: string | null
          domain: string | null
          duration_minutes: number
          expires_at: string
          id: string
          notes: string | null
          panel_id: string | null
          password: string
          username: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          domain?: string | null
          duration_minutes?: number
          expires_at: string
          id?: string
          notes?: string | null
          panel_id?: string | null
          password: string
          username: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          domain?: string | null
          duration_minutes?: number
          expires_at?: string
          id?: string
          notes?: string | null
          panel_id?: string | null
          password?: string
          username?: string
        }
        Relationships: []
      }
      tv_apps: {
        Row: {
          category: string
          created_at: string
          downloader_code: string | null
          id: string
          image_path: string | null
          is_active: boolean
          is_paid: boolean
          is_recommended: boolean
          name: string
          sort_order: number
          store_url: string | null
          tutorial_steps: string
          updated_at: string
          whatsapp_template: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          downloader_code?: string | null
          id?: string
          image_path?: string | null
          is_active?: boolean
          is_paid?: boolean
          is_recommended?: boolean
          name: string
          sort_order?: number
          store_url?: string | null
          tutorial_steps: string
          updated_at?: string
          whatsapp_template?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          downloader_code?: string | null
          id?: string
          image_path?: string | null
          is_active?: boolean
          is_paid?: boolean
          is_recommended?: boolean
          name?: string
          sort_order?: number
          store_url?: string | null
          tutorial_steps?: string
          updated_at?: string
          whatsapp_template?: string | null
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
      webhook_logs: {
        Row: {
          created_at: string
          error: string | null
          event: string | null
          id: string
          payload: Json | null
          processed: boolean
          provider: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          event?: string | null
          id?: string
          payload?: Json | null
          processed?: boolean
          provider: string
        }
        Update: {
          created_at?: string
          error?: string | null
          event?: string | null
          id?: string
          payload?: Json | null
          processed?: boolean
          provider?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _adm_clicks: {
        Args: {
          p_campaign: string
          p_from: string
          p_seller: string
          p_to: string
        }
        Returns: {
          advertising_allowed: boolean
          advertising_choice_id: string | null
          campaign_id: string | null
          created_at: string
          fbc: string | null
          fbclid: string | null
          fbp: string | null
          id: string
          ip_hash: string | null
          landing_page_id: string | null
          lead_at: string | null
          link_id: string | null
          meta_lead_error: string | null
          meta_lead_status: string | null
          ref_code: string
          session_id: string | null
          source: string
          state: string | null
          ttclid: string | null
          user_agent: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "clicks"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      _adm_events: {
        Args: {
          p_campaign: string
          p_from: string
          p_seller: string
          p_to: string
        }
        Returns: {
          created_at: string
          id: string
          metadata: NonNullable<Json>
          order_id: string | null
          ref_code: string | null
          session_id: string | null
          type: Database["public"]["Enums"]["event_type"]
        }[]
        SetofOptions: {
          from: "*"
          to: "events"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      _adm_orders: {
        Args: { p_campaign: string; p_seller: string }
        Returns: {
          abacate_id: string | null
          amount_cents: number
          campaign_id: string | null
          created_at: string
          customer_email: string | null
          customer_name: string
          customer_phone: string
          event_id: string | null
          id: string
          paid_at: string | null
          panel_username: string
          pix_brcode: string | null
          pix_qr_base64: string | null
          plan_id: string
          ref_code: string | null
          renewal_error: string | null
          renewed_at: string | null
          seller_id: string | null
          status: Database["public"]["Enums"]["order_status"]
        }[]
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      admin_breakdown: {
        Args: {
          p_campaign?: string
          p_dim?: string
          p_from: string
          p_seller?: string
          p_to: string
        }
        Returns: {
          clicks: number
          key: string
          label: string
          paid: number
          pix: number
          revenue_cents: number
        }[]
      }
      admin_list_admins: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          email: string
          last_sign_in_at: string
          user_id: string
        }[]
      }
      admin_overview: {
        Args: {
          p_campaign?: string
          p_from: string
          p_seller?: string
          p_to: string
        }
        Returns: Json
      }
      admin_sessions: {
        Args: {
          p_campaign?: string
          p_from: string
          p_limit?: number
          p_offset?: number
          p_search?: string
          p_seller?: string
          p_stage?: string
          p_to: string
        }
        Returns: Json
      }
      admin_timeseries: {
        Args: {
          p_bucket?: string
          p_campaign?: string
          p_from: string
          p_seller?: string
          p_to: string
        }
        Returns: {
          bucket: string
          clicks: number
          paid: number
          pix: number
          revenue_cents: number
        }[]
      }
      arm_renewal_retries: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      disarm_renewal_retries: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      lp_bump: { Args: { p_id: string; p_lead: boolean }; Returns: undefined }
      my_seller_id: { Args: Record<PropertyKey, never>; Returns: string }
      record_landing_lead: {
        Args: { p_ref: string; p_slug: string }
        Returns: Json
      }
      record_landing_view: {
        Args: {
          p_allowed: boolean
          p_choice: string
          p_country: string
          p_fbc: string
          p_fbclid: string
          p_fbp: string
          p_ip_hash: string
          p_ref: string
          p_session: string
          p_slug: string
          p_ua: string
        }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "seller"
      event_type:
        | "page_view"
        | "checkout_started"
        | "pix_generated"
        | "paid"
        | "renewed"
        | "whatsapp_clicked"
      order_status:
        | "pending"
        | "paid"
        | "renewed"
        | "renewal_failed"
        | "expired"
        | "cancelled"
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
      app_role: ["admin", "seller"],
      event_type: [
        "page_view",
        "checkout_started",
        "pix_generated",
        "paid",
        "renewed",
        "whatsapp_clicked",
      ],
      order_status: [
        "pending",
        "paid",
        "renewed",
        "renewal_failed",
        "expired",
        "cancelled",
      ],
    },
  },
} as const
