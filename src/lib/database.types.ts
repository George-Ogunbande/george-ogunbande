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
      academy_access: {
        Row: {
          amount_minor: number | null
          course: string | null
          created_at: string
          currency: string | null
          current_period_end: string | null
          id: string
          interval: string | null
          plan: string
          refunded_at: string | null
          status: string
          stripe_customer: string | null
          stripe_session: string | null
          stripe_subscription: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount_minor?: number | null
          course?: string | null
          created_at?: string
          currency?: string | null
          current_period_end?: string | null
          id?: string
          interval?: string | null
          plan: string
          refunded_at?: string | null
          status?: string
          stripe_customer?: string | null
          stripe_session?: string | null
          stripe_subscription?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_minor?: number | null
          course?: string | null
          created_at?: string
          currency?: string | null
          current_period_end?: string | null
          id?: string
          interval?: string | null
          plan?: string
          refunded_at?: string | null
          status?: string
          stripe_customer?: string | null
          stripe_session?: string | null
          stripe_subscription?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      academy_courses: {
        Row: {
          badge: string | null
          for_who: Json
          hours: number
          intro_video: string | null
          lesson_count: number
          no: number
          outcomes: Json
          pro_items: Json
          slug: string
          soon: boolean
          tagline: string
          title: string
          updated_at: string
        }
        Insert: {
          badge?: string | null
          for_who?: Json
          hours?: number
          intro_video?: string | null
          lesson_count?: number
          no?: number
          outcomes?: Json
          pro_items?: Json
          slug: string
          soon?: boolean
          tagline?: string
          title: string
          updated_at?: string
        }
        Update: {
          badge?: string | null
          for_who?: Json
          hours?: number
          intro_video?: string | null
          lesson_count?: number
          no?: number
          outcomes?: Json
          pro_items?: Json
          slug?: string
          soon?: boolean
          tagline?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      academy_feedback: {
        Row: {
          body: string
          course: string
          created_at: string
          id: string
          lesson: number | null
          replied_at: string | null
          user_id: string
        }
        Insert: {
          body: string
          course: string
          created_at?: string
          id?: string
          lesson?: number | null
          replied_at?: string | null
          user_id: string
        }
        Update: {
          body?: string
          course?: string
          created_at?: string
          id?: string
          lesson?: number | null
          replied_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      academy_lessons: {
        Row: {
          course_slug: string
          id: string
          minutes: number
          notes: Json
          position: number
          summary: string
          task_check: string | null
          task_quote: string | null
          task_text: string | null
          title: string
          tool: string | null
          updated_at: string
          video: string | null
          workbook_title: string
          workbook_url: string | null
        }
        Insert: {
          course_slug: string
          id?: string
          minutes?: number
          notes?: Json
          position: number
          summary?: string
          task_check?: string | null
          task_quote?: string | null
          task_text?: string | null
          title: string
          tool?: string | null
          updated_at?: string
          video?: string | null
          workbook_title?: string
          workbook_url?: string | null
        }
        Update: {
          course_slug?: string
          id?: string
          minutes?: number
          notes?: Json
          position?: number
          summary?: string
          task_check?: string | null
          task_quote?: string | null
          task_text?: string | null
          title?: string
          tool?: string | null
          updated_at?: string
          video?: string | null
          workbook_title?: string
          workbook_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "academy_lessons_course_slug_fkey"
            columns: ["course_slug"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["slug"]
          },
        ]
      }
      academy_progress: {
        Row: {
          completed_at: string
          course: string
          lesson: number
          user_id: string
        }
        Insert: {
          completed_at?: string
          course: string
          lesson: number
          user_id: string
        }
        Update: {
          completed_at?: string
          course?: string
          lesson?: number
          user_id?: string
        }
        Relationships: []
      }
      academy_settings: {
        Row: {
          id: boolean
          price_all_month: number
          price_all_year: number
          price_pro: number
          price_program: number
          program_title: string
          updated_at: string
          welcome_video: string | null
          why_video: string | null
        }
        Insert: {
          id?: boolean
          price_all_month?: number
          price_all_year?: number
          price_pro?: number
          price_program?: number
          program_title?: string
          updated_at?: string
          welcome_video?: string | null
          why_video?: string | null
        }
        Update: {
          id?: boolean
          price_all_month?: number
          price_all_year?: number
          price_pro?: number
          price_program?: number
          program_title?: string
          updated_at?: string
          welcome_video?: string | null
          why_video?: string | null
        }
        Relationships: []
      }
      activity_events: {
        Row: {
          course_id: string | null
          created_at: string
          id: number
          meta: Json
          path: string | null
          type: string
          user_id: string | null
        }
        Insert: {
          course_id?: string | null
          created_at?: string
          id?: never
          meta?: Json
          path?: string | null
          type: string
          user_id?: string | null
        }
        Update: {
          course_id?: string | null
          created_at?: string
          id?: never
          meta?: Json
          path?: string | null
          type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_events_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: number
          meta: Json
          target_id: string | null
          target_type: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: never
          meta?: Json
          target_id?: string | null
          target_type?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: never
          meta?: Json
          target_id?: string | null
          target_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_messages: {
        Row: {
          content: string
          course_id: string | null
          created_at: string
          feature: string
          id: number
          lesson_id: string | null
          role: string
          user_id: string
        }
        Insert: {
          content: string
          course_id?: string | null
          created_at?: string
          feature: string
          id?: never
          lesson_id?: string | null
          role: string
          user_id: string
        }
        Update: {
          content?: string
          course_id?: string | null
          created_at?: string
          feature?: string
          id?: never
          lesson_id?: string | null
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_messages_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_messages_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          author_id: string | null
          body: string
          course_id: string | null
          cover_image_url: string | null
          cover_video_url: string | null
          created_at: string
          emailed_at: string | null
          id: string
          pinned: boolean
          scheduled_at: string | null
          status: Database["public"]["Enums"]["announcement_status"]
          title: string
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          body?: string
          course_id?: string | null
          cover_image_url?: string | null
          cover_video_url?: string | null
          created_at?: string
          emailed_at?: string | null
          id?: string
          pinned?: boolean
          scheduled_at?: string | null
          status?: Database["public"]["Enums"]["announcement_status"]
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          body?: string
          course_id?: string | null
          cover_image_url?: string | null
          cover_video_url?: string | null
          created_at?: string
          emailed_at?: string | null
          id?: string
          pinned?: boolean
          scheduled_at?: string | null
          status?: Database["public"]["Enums"]["announcement_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcements_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          amount_minor: number
          cancelled_at: string | null
          cancelled_by: string | null
          created_at: string
          currency: string
          email: string
          ends_at: string
          hold_until: string | null
          id: string
          manage_token: string
          meeting_link: string | null
          name: string
          notes: string | null
          paid_at: string | null
          payment_reference: string | null
          phone: string | null
          refunded_at: string | null
          reminder_day_sent_at: string | null
          reminder_hour_sent_at: string | null
          session_type_id: string
          staff_notes: string | null
          starts_at: string
          status: string
          updated_at: string
          user_id: string | null
          visitor_timezone: string | null
        }
        Insert: {
          amount_minor?: number
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          currency?: string
          email: string
          ends_at: string
          hold_until?: string | null
          id?: string
          manage_token?: string
          meeting_link?: string | null
          name: string
          notes?: string | null
          paid_at?: string | null
          payment_reference?: string | null
          phone?: string | null
          refunded_at?: string | null
          reminder_day_sent_at?: string | null
          reminder_hour_sent_at?: string | null
          session_type_id: string
          staff_notes?: string | null
          starts_at: string
          status?: string
          updated_at?: string
          user_id?: string | null
          visitor_timezone?: string | null
        }
        Update: {
          amount_minor?: number
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          currency?: string
          email?: string
          ends_at?: string
          hold_until?: string | null
          id?: string
          manage_token?: string
          meeting_link?: string | null
          name?: string
          notes?: string | null
          paid_at?: string | null
          payment_reference?: string | null
          phone?: string | null
          refunded_at?: string | null
          reminder_day_sent_at?: string | null
          reminder_hour_sent_at?: string | null
          session_type_id?: string
          staff_notes?: string | null
          starts_at?: string
          status?: string
          updated_at?: string
          user_id?: string | null
          visitor_timezone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointments_session_type_id_fkey"
            columns: ["session_type_id"]
            isOneToOne: false
            referencedRelation: "session_types"
            referencedColumns: ["id"]
          },
        ]
      }
      availability_exceptions: {
        Row: {
          created_at: string
          ends_at: string
          id: string
          reason: string | null
          starts_at: string
        }
        Insert: {
          created_at?: string
          ends_at: string
          id?: string
          reason?: string | null
          starts_at: string
        }
        Update: {
          created_at?: string
          ends_at?: string
          id?: string
          reason?: string | null
          starts_at?: string
        }
        Relationships: []
      }
      availability_rules: {
        Row: {
          created_at: string
          end_minute: number
          id: string
          start_minute: number
          weekday: number
        }
        Insert: {
          created_at?: string
          end_minute: number
          id?: string
          start_minute: number
          weekday: number
        }
        Update: {
          created_at?: string
          end_minute?: number
          id?: string
          start_minute?: number
          weekday?: number
        }
        Relationships: []
      }
      billing_details: {
        Row: {
          address: string | null
          city: string | null
          company: string | null
          country: string | null
          name: string | null
          receipt_email: string | null
          tax_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          city?: string | null
          company?: string | null
          country?: string | null
          name?: string | null
          receipt_email?: string | null
          tax_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          city?: string | null
          company?: string | null
          country?: string | null
          name?: string | null
          receipt_email?: string | null
          tax_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "billing_details_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          parent_id: string | null
          slug: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          parent_id?: string | null
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          parent_id?: string | null
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "blog_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_comments: {
        Row: {
          admin_reply: string | null
          approved: boolean
          author_email: string | null
          author_name: string
          content: string
          created_at: string
          id: string
          post_id: string
          replied_at: string | null
          user_id: string | null
        }
        Insert: {
          admin_reply?: string | null
          approved?: boolean
          author_email?: string | null
          author_name: string
          content: string
          created_at?: string
          id?: string
          post_id: string
          replied_at?: string | null
          user_id?: string | null
        }
        Update: {
          admin_reply?: string | null
          approved?: boolean
          author_email?: string | null
          author_name?: string
          content?: string
          created_at?: string
          id?: string
          post_id?: string
          replied_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_curated: {
        Row: {
          cover_url: string | null
          created_at: string
          excerpt: string | null
          id: string
          published: boolean
          source_name: string
          title: string
          url: string
        }
        Insert: {
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published?: boolean
          source_name: string
          title: string
          url: string
        }
        Update: {
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published?: boolean
          source_name?: string
          title?: string
          url?: string
        }
        Relationships: []
      }
      blog_likes: {
        Row: {
          created_at: string
          fingerprint: string
          post_id: string
        }
        Insert: {
          created_at?: string
          fingerprint: string
          post_id: string
        }
        Update: {
          created_at?: string
          fingerprint?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_post_categories: {
        Row: {
          category_id: string
          post_id: string
        }
        Insert: {
          category_id: string
          post_id: string
        }
        Update: {
          category_id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_post_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "blog_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_post_categories_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_post_views: {
        Row: {
          country: string | null
          created_at: string
          id: number
          post_id: string
          read_seconds: number | null
        }
        Insert: {
          country?: string | null
          created_at?: string
          id?: never
          post_id: string
          read_seconds?: number | null
        }
        Update: {
          country?: string | null
          created_at?: string
          id?: never
          post_id?: string
          read_seconds?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_post_views_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          author_id: string | null
          content: string | null
          cover_url: string | null
          created_at: string
          excerpt: string | null
          featured: boolean
          focus_keyword: string | null
          id: string
          meta_description: string | null
          meta_title: string | null
          published_at: string | null
          slug: string
          status: Database["public"]["Enums"]["post_status"]
          tags: string[]
          title: string
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          content?: string | null
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          featured?: boolean
          focus_keyword?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug: string
          status?: Database["public"]["Enums"]["post_status"]
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          content?: string | null
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          featured?: boolean
          focus_keyword?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["post_status"]
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          audience: string | null
          created_at: string
          email: string
          engagement: string
          event_date: string | null
          format: string
          id: string
          location: string | null
          message: string
          name: string
          notes: string | null
          organisation: string | null
          status: string
          updated_at: string
        }
        Insert: {
          audience?: string | null
          created_at?: string
          email: string
          engagement: string
          event_date?: string | null
          format: string
          id?: string
          location?: string | null
          message: string
          name: string
          notes?: string | null
          organisation?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          audience?: string | null
          created_at?: string
          email?: string
          engagement?: string
          event_date?: string | null
          format?: string
          id?: string
          location?: string | null
          message?: string
          name?: string
          notes?: string | null
          organisation?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      books: {
        Row: {
          author: string | null
          cover_url: string | null
          created_at: string
          currency: string
          description: string | null
          digital_enabled: boolean
          digital_price_minor: number
          featured: boolean
          file_key: string | null
          file_name: string | null
          file_size: number | null
          id: string
          isbn: string | null
          language: string | null
          pages: number | null
          print_enabled: boolean
          print_price_minor: number
          published_on: string | null
          publisher: string | null
          signed_enabled: boolean
          signed_price_minor: number
          slug: string
          sort: number
          status: string
          stock: number | null
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          author?: string | null
          cover_url?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          digital_enabled?: boolean
          digital_price_minor?: number
          featured?: boolean
          file_key?: string | null
          file_name?: string | null
          file_size?: number | null
          id?: string
          isbn?: string | null
          language?: string | null
          pages?: number | null
          print_enabled?: boolean
          print_price_minor?: number
          published_on?: string | null
          publisher?: string | null
          signed_enabled?: boolean
          signed_price_minor?: number
          slug: string
          sort?: number
          status?: string
          stock?: number | null
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          author?: string | null
          cover_url?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          digital_enabled?: boolean
          digital_price_minor?: number
          featured?: boolean
          file_key?: string | null
          file_name?: string | null
          file_size?: number | null
          id?: string
          isbn?: string | null
          language?: string | null
          pages?: number | null
          print_enabled?: boolean
          print_price_minor?: number
          published_on?: string | null
          publisher?: string | null
          signed_enabled?: boolean
          signed_price_minor?: number
          slug?: string
          sort?: number
          status?: string
          stock?: number | null
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      brevo_outbox: {
        Row: {
          action: string
          contact: string
          created_at: string
          done_at: string | null
          due_at: string
          event: string
          event_id: string
          id: string
          key: string
          list: number | null
          locked_at: string | null
          note: string | null
          payload: Json
          provider_id: string | null
          requires: string | null
          retry_at: string | null
          seq: number
          status: string
          tries: number
          unsure: boolean
        }
        Insert: {
          action: string
          contact: string
          created_at?: string
          done_at?: string | null
          due_at?: string
          event: string
          event_id: string
          id?: string
          key: string
          list?: number | null
          locked_at?: string | null
          note?: string | null
          payload?: Json
          provider_id?: string | null
          requires?: string | null
          retry_at?: string | null
          seq?: never
          status?: string
          tries?: number
          unsure?: boolean
        }
        Update: {
          action?: string
          contact?: string
          created_at?: string
          done_at?: string | null
          due_at?: string
          event?: string
          event_id?: string
          id?: string
          key?: string
          list?: number | null
          locked_at?: string | null
          note?: string | null
          payload?: Json
          provider_id?: string | null
          requires?: string | null
          retry_at?: string | null
          seq?: never
          status?: string
          tries?: number
          unsure?: boolean
        }
        Relationships: []
      }
      ce_answers: {
        Row: {
          answered_at: string
          attempt: string
          question: number
          value: number
        }
        Insert: {
          answered_at?: string
          attempt: string
          question: number
          value: number
        }
        Update: {
          answered_at?: string
          attempt?: string
          question?: number
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "ce_answers_attempt_fkey"
            columns: ["attempt"]
            isOneToOne: false
            referencedRelation: "ce_attempts"
            referencedColumns: ["id"]
          },
        ]
      }
      ce_attempts: {
        Row: {
          answers: string
          created: number
          email: string
          enabled: boolean
          finished: number | null
          first_name: string | null
          id: string
          priority: string | null
          recovered: boolean
          remind: boolean
          request_key: string | null
          score: number | null
          stopped: number | null
          updated: number
        }
        Insert: {
          answers?: string
          created: number
          email: string
          enabled?: boolean
          finished?: number | null
          first_name?: string | null
          id: string
          priority?: string | null
          recovered?: boolean
          remind?: boolean
          request_key?: string | null
          score?: number | null
          stopped?: number | null
          updated: number
        }
        Update: {
          answers?: string
          created?: number
          email?: string
          enabled?: boolean
          finished?: number | null
          first_name?: string | null
          id?: string
          priority?: string | null
          recovered?: boolean
          remind?: boolean
          request_key?: string | null
          score?: number | null
          stopped?: number | null
          updated?: number
        }
        Relationships: []
      }
      ce_booking_events: {
        Row: {
          booking: string
          id: string
          received_at: string
          revision: number
          type: string
        }
        Insert: {
          booking: string
          id: string
          received_at?: string
          revision: number
          type: string
        }
        Update: {
          booking?: string
          id?: string
          received_at?: string
          revision?: number
          type?: string
        }
        Relationships: []
      }
      ce_bookings: {
        Row: {
          application: string
          created_at: string
          email: string
          id: string
          provider: string
          revision: number
          starts_at: string
          status: string
          updated_at: string
        }
        Insert: {
          application: string
          created_at?: string
          email: string
          id: string
          provider: string
          revision?: number
          starts_at: string
          status?: string
          updated_at?: string
        }
        Update: {
          application?: string
          created_at?: string
          email?: string
          id?: string
          provider?: string
          revision?: number
          starts_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ce_bookings_application_fkey"
            columns: ["application"]
            isOneToOne: false
            referencedRelation: "ce_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      ce_consents: {
        Row: {
          email: string
          granted_at: string
          id: number
          revoked_at: string | null
          revoked_source: string | null
          scope: string
          source: string
          wording_version: string
        }
        Insert: {
          email: string
          granted_at?: string
          id?: never
          revoked_at?: string | null
          revoked_source?: string | null
          scope: string
          source: string
          wording_version: string
        }
        Update: {
          email?: string
          granted_at?: string
          id?: never
          revoked_at?: string | null
          revoked_source?: string | null
          scope?: string
          source?: string
          wording_version?: string
        }
        Relationships: [
          {
            foreignKeyName: "ce_consents_email_fkey"
            columns: ["email"]
            isOneToOne: false
            referencedRelation: "ce_contacts"
            referencedColumns: ["email"]
          },
        ]
      }
      ce_contacts: {
        Row: {
          blocked_at: string | null
          blocked_reason: string | null
          created_at: string
          email: string
          first_name: string | null
          synced_at: string | null
          updated_at: string
        }
        Insert: {
          blocked_at?: string | null
          blocked_reason?: string | null
          created_at?: string
          email: string
          first_name?: string | null
          synced_at?: string | null
          updated_at?: string
        }
        Update: {
          blocked_at?: string | null
          blocked_reason?: string | null
          created_at?: string
          email?: string
          first_name?: string | null
          synced_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ce_dispatch: {
        Row: {
          event: string
          lead: string
          state: string
          updated_at: string
        }
        Insert: {
          event: string
          lead: string
          state: string
          updated_at?: string
        }
        Update: {
          event?: string
          lead?: string
          state?: string
          updated_at?: string
        }
        Relationships: []
      }
      ce_links: {
        Row: {
          attempt: string
          created_at: string
          expires_at: string
          hash: string
          purpose: string
        }
        Insert: {
          attempt: string
          created_at?: string
          expires_at: string
          hash: string
          purpose: string
        }
        Update: {
          attempt?: string
          created_at?: string
          expires_at?: string
          hash?: string
          purpose?: string
        }
        Relationships: [
          {
            foreignKeyName: "ce_links_attempt_fkey"
            columns: ["attempt"]
            isOneToOne: false
            referencedRelation: "ce_attempts"
            referencedColumns: ["id"]
          },
        ]
      }
      ce_payments: {
        Row: {
          amount_minor: number
          application: string
          currency: string
          email: string
          id: string
          verified_at: string
          verified_by: string | null
        }
        Insert: {
          amount_minor: number
          application: string
          currency: string
          email: string
          id: string
          verified_at?: string
          verified_by?: string | null
        }
        Update: {
          amount_minor?: number
          application?: string
          currency?: string
          email?: string
          id?: string
          verified_at?: string
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ce_payments_application_fkey"
            columns: ["application"]
            isOneToOne: false
            referencedRelation: "ce_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      ce_requests: {
        Row: {
          details: Json
          email: string | null
          id: string
          kind: string
          name: string | null
          received: string
          request_key: string | null
          source: string | null
          status: string
        }
        Insert: {
          details?: Json
          email?: string | null
          id: string
          kind: string
          name?: string | null
          received?: string
          request_key?: string | null
          source?: string | null
          status?: string
        }
        Update: {
          details?: Json
          email?: string | null
          id?: string
          kind?: string
          name?: string | null
          received?: string
          request_key?: string | null
          source?: string | null
          status?: string
        }
        Relationships: []
      }
      ce_slots: {
        Row: {
          lead: string | null
          time: number
        }
        Insert: {
          lead?: string | null
          time: number
        }
        Update: {
          lead?: string | null
          time?: number
        }
        Relationships: []
      }
      certificates: {
        Row: {
          code: string
          course_id: string | null
          course_title: string
          instructor_name: string | null
          issued_at: string
          recipient_name: string
          revoked_at: string | null
          revoked_reason: string | null
          user_id: string
        }
        Insert: {
          code: string
          course_id?: string | null
          course_title: string
          instructor_name?: string | null
          issued_at?: string
          recipient_name: string
          revoked_at?: string | null
          revoked_reason?: string | null
          user_id: string
        }
        Update: {
          code?: string
          course_id?: string | null
          course_title?: string
          instructor_name?: string | null
          issued_at?: string
          recipient_name?: string
          revoked_at?: string | null
          revoked_reason?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificates_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificates_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coupon_redemptions: {
        Row: {
          coupon_id: string
          created_at: string
          discount_minor: number
          email: string
          id: string
          order_id: string
          user_id: string | null
        }
        Insert: {
          coupon_id: string
          created_at?: string
          discount_minor: number
          email: string
          id?: string
          order_id: string
          user_id?: string | null
        }
        Update: {
          coupon_id?: string
          created_at?: string
          discount_minor?: number
          email?: string
          id?: string
          order_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coupon_redemptions_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_redemptions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_redemptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          active: boolean
          applies_to: string
          code: string
          course_ids: string[]
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          emails: string[]
          ends_at: string | null
          id: string
          kind: string
          max_uses: number | null
          min_order_minor: number
          per_person: number | null
          product_ids: string[]
          starts_at: string | null
          updated_at: string
          value: number
        }
        Insert: {
          active?: boolean
          applies_to?: string
          code: string
          course_ids?: string[]
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          emails?: string[]
          ends_at?: string | null
          id?: string
          kind: string
          max_uses?: number | null
          min_order_minor?: number
          per_person?: number | null
          product_ids?: string[]
          starts_at?: string | null
          updated_at?: string
          value: number
        }
        Update: {
          active?: boolean
          applies_to?: string
          code?: string
          course_ids?: string[]
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          emails?: string[]
          ends_at?: string | null
          id?: string
          kind?: string
          max_uses?: number | null
          min_order_minor?: number
          per_person?: number | null
          product_ids?: string[]
          starts_at?: string | null
          updated_at?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "coupons_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      course_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          parent_id: string | null
          slug: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          parent_id?: string | null
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          parent_id?: string | null
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "course_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      course_modules: {
        Row: {
          course_id: string
          created_at: string
          id: string
          position: number
          title: string
        }
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          position?: number
          title: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          position?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_quizzes: {
        Row: {
          course_id: string
          created_at: string
          id: string
          module_id: string
          pass_mark: number
          title: string
        }
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          module_id: string
          pass_mark?: number
          title: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          module_id?: string
          pass_mark?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_quizzes_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_quizzes_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      course_reviews: {
        Row: {
          admin_reply: string | null
          approved: boolean
          body: string | null
          course_id: string
          created_at: string
          id: string
          rating: number
          replied_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_reply?: string | null
          approved?: boolean
          body?: string | null
          course_id: string
          created_at?: string
          id?: string
          rating: number
          replied_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_reply?: string | null
          approved?: boolean
          body?: string | null
          course_id?: string
          created_at?: string
          id?: string
          rating?: number
          replied_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_reviews_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          access_days: number | null
          category: string | null
          category_id: string | null
          cover_url: string | null
          created_at: string
          currency: string
          description: string | null
          featured: boolean
          id: string
          instructor_id: string
          level: Database["public"]["Enums"]["course_level"]
          price_minor: number
          published_at: string | null
          skills: string[]
          slug: string
          status: Database["public"]["Enums"]["course_status"]
          summary: string | null
          title: string
          updated_at: string
        }
        Insert: {
          access_days?: number | null
          category?: string | null
          category_id?: string | null
          cover_url?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          featured?: boolean
          id?: string
          instructor_id: string
          level?: Database["public"]["Enums"]["course_level"]
          price_minor?: number
          published_at?: string | null
          skills?: string[]
          slug: string
          status?: Database["public"]["Enums"]["course_status"]
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          access_days?: number | null
          category?: string | null
          category_id?: string | null
          cover_url?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          featured?: boolean
          id?: string
          instructor_id?: string
          level?: Database["public"]["Enums"]["course_level"]
          price_minor?: number
          published_at?: string | null
          skills?: string[]
          slug?: string
          status?: Database["public"]["Enums"]["course_status"]
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "course_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courses_instructor_id_fkey"
            columns: ["instructor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          course_id: string | null
          created_at: string
          description: string | null
          download_count: number
          file_key: string | null
          file_name: string | null
          file_size: number | null
          file_url: string
          id: string
          lesson_id: string | null
          mime_type: string | null
          title: string
          updated_at: string
          uploaded_by: string | null
          visibility: Database["public"]["Enums"]["document_visibility"]
        }
        Insert: {
          course_id?: string | null
          created_at?: string
          description?: string | null
          download_count?: number
          file_key?: string | null
          file_name?: string | null
          file_size?: number | null
          file_url: string
          id?: string
          lesson_id?: string | null
          mime_type?: string | null
          title: string
          updated_at?: string
          uploaded_by?: string | null
          visibility?: Database["public"]["Enums"]["document_visibility"]
        }
        Update: {
          course_id?: string | null
          created_at?: string
          description?: string | null
          download_count?: number
          file_key?: string | null
          file_name?: string | null
          file_size?: number | null
          file_url?: string
          id?: string
          lesson_id?: string | null
          mime_type?: string | null
          title?: string
          updated_at?: string
          uploaded_by?: string | null
          visibility?: Database["public"]["Enums"]["document_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "documents_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      email_log: {
        Row: {
          clicked_at: string | null
          created_at: string
          delivery: string | null
          delivery_at: string | null
          error: string | null
          id: string
          kind: string
          opened_at: string | null
          provider_id: string | null
          ref: string | null
          status: string
          subject: string
          to_email: string
          user_id: string | null
        }
        Insert: {
          clicked_at?: string | null
          created_at?: string
          delivery?: string | null
          delivery_at?: string | null
          error?: string | null
          id?: string
          kind: string
          opened_at?: string | null
          provider_id?: string | null
          ref?: string | null
          status: string
          subject: string
          to_email: string
          user_id?: string | null
        }
        Update: {
          clicked_at?: string | null
          created_at?: string
          delivery?: string | null
          delivery_at?: string | null
          error?: string | null
          id?: string
          kind?: string
          opened_at?: string | null
          provider_id?: string | null
          ref?: string | null
          status?: string
          subject?: string
          to_email?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      email_templates: {
        Row: {
          design: Json
          html: string
          key: string
          subject: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          design: Json
          html: string
          key: string
          subject: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          design?: Json
          html?: string
          key?: string
          subject?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_templates_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      enrollments: {
        Row: {
          completed_at: string | null
          course_id: string
          enrolled_at: string
          expires_at: string | null
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          course_id: string
          enrolled_at?: string
          expires_at?: string | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          course_id?: string
          enrolled_at?: string
          expires_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          key: string
          status: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          key: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          key?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feature_flags_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      funnel_events: {
        Row: {
          created_at: string
          event: string
          id: number
          props: Json
        }
        Insert: {
          created_at?: string
          event: string
          id?: never
          props?: Json
        }
        Update: {
          created_at?: string
          event?: string
          id?: never
          props?: Json
        }
        Relationships: []
      }
      lesson_notes: {
        Row: {
          body: string
          bookmarked: boolean
          lesson_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          body?: string
          bookmarked?: boolean
          lesson_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          bookmarked?: boolean
          lesson_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_notes_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_notes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_progress: {
        Row: {
          completed_at: string
          lesson_id: string
          user_id: string
        }
        Insert: {
          completed_at?: string
          lesson_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          lesson_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_watch: {
        Row: {
          lesson_id: string
          qualified: boolean
          updated_at: string
          user_id: string
          watched_seconds: number
        }
        Insert: {
          lesson_id: string
          qualified?: boolean
          updated_at?: string
          user_id: string
          watched_seconds?: number
        }
        Update: {
          lesson_id?: string
          qualified?: boolean
          updated_at?: string
          user_id?: string
          watched_seconds?: number
        }
        Relationships: [
          {
            foreignKeyName: "lesson_watch_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          content: string | null
          course_id: string
          created_at: string
          duration_seconds: number | null
          id: string
          is_preview: boolean
          kind: string
          module_id: string
          position: number
          title: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          content?: string | null
          course_id: string
          created_at?: string
          duration_seconds?: number | null
          id?: string
          is_preview?: boolean
          kind?: string
          module_id: string
          position?: number
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          content?: string | null
          course_id?: string
          created_at?: string
          duration_seconds?: number | null
          id?: string
          is_preview?: boolean
          kind?: string
          module_id?: string
          position?: number
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          href: string | null
          id: string
          kind: string
          read_at: string | null
          title: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          href?: string | null
          id?: string
          kind: string
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          href?: string | null
          id?: string
          kind?: string
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          country: string | null
          coupon_id: string | null
          created_at: string
          currency: string
          delivery_method: string | null
          discount_minor: number
          email: string
          first_name: string
          fulfillment: string
          id: string
          last_name: string
          last_reminded_at: string | null
          note: string | null
          paid_at: string | null
          phone: string | null
          reference: string
          reminders_sent: number
          shipped_at: string | null
          shipping_address: string | null
          shipping_city: string | null
          shipping_minor: number
          shipping_postcode: string | null
          state: string | null
          status: Database["public"]["Enums"]["payment_status"]
          total_minor: number
          tracking: string | null
          user_id: string | null
        }
        Insert: {
          country?: string | null
          coupon_id?: string | null
          created_at?: string
          currency?: string
          delivery_method?: string | null
          discount_minor?: number
          email: string
          first_name: string
          fulfillment?: string
          id?: string
          last_name: string
          last_reminded_at?: string | null
          note?: string | null
          paid_at?: string | null
          phone?: string | null
          reference: string
          reminders_sent?: number
          shipped_at?: string | null
          shipping_address?: string | null
          shipping_city?: string | null
          shipping_minor?: number
          shipping_postcode?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          total_minor: number
          tracking?: string | null
          user_id?: string | null
        }
        Update: {
          country?: string | null
          coupon_id?: string | null
          created_at?: string
          currency?: string
          delivery_method?: string | null
          discount_minor?: number
          email?: string
          first_name?: string
          fulfillment?: string
          id?: string
          last_name?: string
          last_reminded_at?: string | null
          note?: string | null
          paid_at?: string | null
          phone?: string | null
          reference?: string
          reminders_sent?: number
          shipped_at?: string | null
          shipping_address?: string | null
          shipping_city?: string | null
          shipping_minor?: number
          shipping_postcode?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          total_minor?: number
          tracking?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_methods: {
        Row: {
          authorization_code: string
          bank: string | null
          brand: string | null
          created_at: string
          exp_month: number | null
          exp_year: number | null
          id: string
          is_default: boolean
          last4: string | null
          provider: string
          user_id: string
        }
        Insert: {
          authorization_code: string
          bank?: string | null
          brand?: string | null
          created_at?: string
          exp_month?: number | null
          exp_year?: number | null
          id?: string
          is_default?: boolean
          last4?: string | null
          provider?: string
          user_id: string
        }
        Update: {
          authorization_code?: string
          bank?: string | null
          brand?: string | null
          created_at?: string
          exp_month?: number | null
          exp_year?: number | null
          id?: string
          is_default?: boolean
          last4?: string | null
          provider?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_methods_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          academy_course: string | null
          academy_plan: string | null
          amount_minor: number
          book_format: string | null
          book_id: string | null
          course_id: string | null
          created_at: string
          currency: string
          discount_minor: number
          id: string
          instructor_id: string | null
          item_label: string | null
          note: string | null
          order_id: string | null
          paid_at: string | null
          provider: string
          quantity: number
          reference: string
          status: Database["public"]["Enums"]["payment_status"]
          user_id: string | null
        }
        Insert: {
          academy_course?: string | null
          academy_plan?: string | null
          amount_minor: number
          book_format?: string | null
          book_id?: string | null
          course_id?: string | null
          created_at?: string
          currency?: string
          discount_minor?: number
          id?: string
          instructor_id?: string | null
          item_label?: string | null
          note?: string | null
          order_id?: string | null
          paid_at?: string | null
          provider?: string
          quantity?: number
          reference: string
          status?: Database["public"]["Enums"]["payment_status"]
          user_id?: string | null
        }
        Update: {
          academy_course?: string | null
          academy_plan?: string | null
          amount_minor?: number
          book_format?: string | null
          book_id?: string | null
          course_id?: string | null
          created_at?: string
          currency?: string
          discount_minor?: number
          id?: string
          instructor_id?: string | null
          item_label?: string | null
          note?: string | null
          order_id?: string | null
          paid_at?: string | null
          provider?: string
          quantity?: number
          reference?: string
          status?: Database["public"]["Enums"]["payment_status"]
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_academy_course_fkey"
            columns: ["academy_course"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["slug"]
          },
          {
            foreignKeyName: "payments_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_instructor_id_fkey"
            columns: ["instructor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          accent_2: string
          accent_color: string
          accent_fg: string
          announcement_active: boolean
          announcement_link: string | null
          announcement_text: string | null
          certificate_signer_name: string | null
          certificate_signer_title: string | null
          email_from_name: string | null
          font: string
          hero_bg_url: string | null
          icon_url: string | null
          id: boolean
          logo_dark_url: string | null
          logo_url: string | null
          referral_friend_percent: number
          referral_reward_percent: number
          referrals_enabled: boolean
          site_name: string
          social_instagram: string | null
          social_linkedin: string | null
          social_tiktok: string | null
          social_x: string | null
          social_youtube: string | null
          support_email: string | null
          support_whatsapp: string | null
          surface_color: string
          tagline: string | null
          theme_default: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          accent_2?: string
          accent_color?: string
          accent_fg?: string
          announcement_active?: boolean
          announcement_link?: string | null
          announcement_text?: string | null
          certificate_signer_name?: string | null
          certificate_signer_title?: string | null
          email_from_name?: string | null
          font?: string
          hero_bg_url?: string | null
          icon_url?: string | null
          id?: boolean
          logo_dark_url?: string | null
          logo_url?: string | null
          referral_friend_percent?: number
          referral_reward_percent?: number
          referrals_enabled?: boolean
          site_name?: string
          social_instagram?: string | null
          social_linkedin?: string | null
          social_tiktok?: string | null
          social_x?: string | null
          social_youtube?: string | null
          support_email?: string | null
          support_whatsapp?: string | null
          surface_color?: string
          tagline?: string | null
          theme_default?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          accent_2?: string
          accent_color?: string
          accent_fg?: string
          announcement_active?: boolean
          announcement_link?: string | null
          announcement_text?: string | null
          certificate_signer_name?: string | null
          certificate_signer_title?: string | null
          email_from_name?: string | null
          font?: string
          hero_bg_url?: string | null
          icon_url?: string | null
          id?: boolean
          logo_dark_url?: string | null
          logo_url?: string | null
          referral_friend_percent?: number
          referral_reward_percent?: number
          referrals_enabled?: boolean
          site_name?: string
          social_instagram?: string | null
          social_linkedin?: string | null
          social_tiktok?: string | null
          social_x?: string | null
          social_youtube?: string | null
          support_email?: string | null
          support_whatsapp?: string | null
          surface_color?: string
          tagline?: string | null
          theme_default?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "platform_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          cover_url: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          full_name: string | null
          guide_state: Json
          headline: string | null
          id: string
          interests: string[]
          last_seen_at: string | null
          learning_goal: string | null
          linkedin_url: string | null
          location: string | null
          notification_prefs: Json
          onboarded_at: string | null
          profile_public: boolean
          referral_code: string | null
          referred_by: string | null
          show_current_learning: boolean
          skill_level: string | null
          status: Database["public"]["Enums"]["account_status"]
          updated_at: string
          username: string | null
          website_url: string | null
          weekly_goal: number | null
          weekly_hours: string | null
          x_url: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          cover_url?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          full_name?: string | null
          guide_state?: Json
          headline?: string | null
          id: string
          interests?: string[]
          last_seen_at?: string | null
          learning_goal?: string | null
          linkedin_url?: string | null
          location?: string | null
          notification_prefs?: Json
          onboarded_at?: string | null
          profile_public?: boolean
          referral_code?: string | null
          referred_by?: string | null
          show_current_learning?: boolean
          skill_level?: string | null
          status?: Database["public"]["Enums"]["account_status"]
          updated_at?: string
          username?: string | null
          website_url?: string | null
          weekly_goal?: number | null
          weekly_hours?: string | null
          x_url?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          cover_url?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          full_name?: string | null
          guide_state?: Json
          headline?: string | null
          id?: string
          interests?: string[]
          last_seen_at?: string | null
          learning_goal?: string | null
          linkedin_url?: string | null
          location?: string | null
          notification_prefs?: Json
          onboarded_at?: string | null
          profile_public?: boolean
          referral_code?: string | null
          referred_by?: string | null
          show_current_learning?: boolean
          skill_level?: string | null
          status?: Database["public"]["Enums"]["account_status"]
          updated_at?: string
          username?: string | null
          website_url?: string | null
          weekly_goal?: number | null
          weekly_hours?: string | null
          x_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_deleted_by_fkey"
            columns: ["deleted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_attempts: {
        Row: {
          answers: Json
          created_at: string
          id: string
          passed: boolean
          quiz_id: string
          score: number
          user_id: string
        }
        Insert: {
          answers?: Json
          created_at?: string
          id?: string
          passed: boolean
          quiz_id: string
          score: number
          user_id: string
        }
        Update: {
          answers?: Json
          created_at?: string
          id?: string
          passed?: boolean
          quiz_id?: string
          score?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "course_quizzes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_questions: {
        Row: {
          correct_index: number
          explanation: string | null
          id: string
          options: string[]
          position: number
          prompt: string
          quiz_id: string
        }
        Insert: {
          correct_index: number
          explanation?: string | null
          id?: string
          options: string[]
          position?: number
          prompt: string
          quiz_id: string
        }
        Update: {
          correct_index?: number
          explanation?: string | null
          id?: string
          options?: string[]
          position?: number
          prompt?: string
          quiz_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "course_quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          created_at: string
          id: string
          referred_id: string
          referrer_id: string
          reward_coupon_id: string | null
          rewarded_at: string | null
          status: string
          welcome_coupon_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          referred_id: string
          referrer_id: string
          reward_coupon_id?: string | null
          rewarded_at?: string | null
          status?: string
          welcome_coupon_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          referred_id?: string
          referrer_id?: string
          reward_coupon_id?: string | null
          rewarded_at?: string | null
          status?: string
          welcome_coupon_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "referrals_referred_id_fkey"
            columns: ["referred_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_reward_coupon_id_fkey"
            columns: ["reward_coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_welcome_coupon_id_fkey"
            columns: ["welcome_coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_courses: {
        Row: {
          course_id: string
          created_at: string
          user_id: string
        }
        Insert: {
          course_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_courses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduling_settings: {
        Row: {
          cancel_window_hours: number
          id: boolean
          max_days_ahead: number
          min_notice_hours: number
          slot_step_minutes: number
          timezone: string
          updated_at: string
        }
        Insert: {
          cancel_window_hours?: number
          id?: boolean
          max_days_ahead?: number
          min_notice_hours?: number
          slot_step_minutes?: number
          timezone?: string
          updated_at?: string
        }
        Update: {
          cancel_window_hours?: number
          id?: boolean
          max_days_ahead?: number
          min_notice_hours?: number
          slot_step_minutes?: number
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      scorecard_progress: {
        Row: {
          answers: Json
          completed_at: string | null
          created_at: string
          email: string
          expires_at: string
          first_name: string
          id: string
          last_reminder_at: string | null
          remind: boolean
          remind_consent_at: string | null
          reminders_sent: number
          step: number
          token: string
          unsubscribed_at: string | null
          updated_at: string
          utm: Json | null
        }
        Insert: {
          answers?: Json
          completed_at?: string | null
          created_at?: string
          email: string
          expires_at?: string
          first_name: string
          id?: string
          last_reminder_at?: string | null
          remind?: boolean
          remind_consent_at?: string | null
          reminders_sent?: number
          step?: number
          token: string
          unsubscribed_at?: string | null
          updated_at?: string
          utm?: Json | null
        }
        Update: {
          answers?: Json
          completed_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          first_name?: string
          id?: string
          last_reminder_at?: string | null
          remind?: boolean
          remind_consent_at?: string | null
          reminders_sent?: number
          step?: number
          token?: string
          unsubscribed_at?: string | null
          updated_at?: string
          utm?: Json | null
        }
        Relationships: []
      }
      scorecard_results: {
        Row: {
          answers: Json
          band: string
          business_type: string | null
          consent_at: string | null
          created_at: string
          email: string | null
          first_name: string | null
          id: string
          marketing_consent: boolean
          score: number
          score_follow: number | null
          score_get: number | null
          score_keep: number | null
          utm: Json | null
          weakest: string | null
        }
        Insert: {
          answers?: Json
          band: string
          business_type?: string | null
          consent_at?: string | null
          created_at?: string
          email?: string | null
          first_name?: string | null
          id?: string
          marketing_consent?: boolean
          score: number
          score_follow?: number | null
          score_get?: number | null
          score_keep?: number | null
          utm?: Json | null
          weakest?: string | null
        }
        Update: {
          answers?: Json
          band?: string
          business_type?: string | null
          consent_at?: string | null
          created_at?: string
          email?: string | null
          first_name?: string | null
          id?: string
          marketing_consent?: boolean
          score?: number
          score_follow?: number | null
          score_get?: number | null
          score_keep?: number | null
          utm?: Json | null
          weakest?: string | null
        }
        Relationships: []
      }
      session_types: {
        Row: {
          active: boolean
          buffer_minutes: number
          created_at: string
          currency: string
          description: string | null
          duration_minutes: number
          id: string
          location_note: string | null
          meeting_link: string | null
          position: number
          price_minor: number
          title: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          buffer_minutes?: number
          created_at?: string
          currency?: string
          description?: string | null
          duration_minutes: number
          id?: string
          location_note?: string | null
          meeting_link?: string | null
          position?: number
          price_minor?: number
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          buffer_minutes?: number
          created_at?: string
          currency?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          location_note?: string | null
          meeting_link?: string | null
          position?: number
          price_minor?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      shipping_rates: {
        Row: {
          country: string
          created_at: string
          currency: string
          fee_minor: number
          id: string
        }
        Insert: {
          country: string
          created_at?: string
          currency?: string
          fee_minor?: number
          id?: string
        }
        Update: {
          country?: string
          created_at?: string
          currency?: string
          fee_minor?: number
          id?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          data: Json
          page: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          data?: Json
          page: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          data?: Json
          page?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      subscribers: {
        Row: {
          created_at: string
          email: string
          first_name: string | null
          id: string
          source: string
          tags: string[]
          updated_at: string
          wants_updates: boolean
        }
        Insert: {
          created_at?: string
          email: string
          first_name?: string | null
          id?: string
          source?: string
          tags?: string[]
          updated_at?: string
          wants_updates?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string | null
          id?: string
          source?: string
          tags?: string[]
          updated_at?: string
          wants_updates?: boolean
        }
        Relationships: []
      }
      support_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          is_staff: boolean
          sender_id: string | null
          thread_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          is_staff?: boolean
          sender_id?: string | null
          thread_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_staff?: boolean
          sender_id?: string | null
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "support_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      support_threads: {
        Row: {
          assigned_to: string | null
          created_at: string
          id: string
          last_message_at: string
          staff_unread: boolean
          status: Database["public"]["Enums"]["thread_status"]
          subject: string
          user_id: string
          user_unread: boolean
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string
          id?: string
          last_message_at?: string
          staff_unread?: boolean
          status?: Database["public"]["Enums"]["thread_status"]
          subject: string
          user_id: string
          user_unread?: boolean
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          id?: string
          last_message_at?: string
          staff_unread?: boolean
          status?: Database["public"]["Enums"]["thread_status"]
          subject?: string
          user_id?: string
          user_unread?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "support_threads_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_threads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_badges: {
        Row: {
          badge_id: string
          earned_at: string
          seen_at: string | null
          user_id: string
        }
        Insert: {
          badge_id: string
          earned_at?: string
          seen_at?: string | null
          user_id: string
        }
        Update: {
          badge_id?: string
          earned_at?: string
          seen_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          granted_at: string
          granted_by: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          granted_at?: string
          granted_by?: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_by?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      visits: {
        Row: {
          browser: string | null
          channel: string
          city: string | null
          country: string | null
          created_at: string
          device: string | null
          id: string
          landing_path: string
          last_path: string | null
          last_seen_at: string
          os: string | null
          pages: number
          referrer: string | null
          referrer_host: string | null
          region: string | null
          user_id: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          visitor_id: string
        }
        Insert: {
          browser?: string | null
          channel?: string
          city?: string | null
          country?: string | null
          created_at?: string
          device?: string | null
          id?: string
          landing_path: string
          last_path?: string | null
          last_seen_at?: string
          os?: string | null
          pages?: number
          referrer?: string | null
          referrer_host?: string | null
          region?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          visitor_id: string
        }
        Update: {
          browser?: string | null
          channel?: string
          city?: string | null
          country?: string | null
          created_at?: string
          device?: string | null
          id?: string
          landing_path?: string
          last_path?: string | null
          last_seen_at?: string
          os?: string | null
          pages?: number
          referrer?: string | null
          referrer_host?: string | null
          region?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist: {
        Row: {
          created_at: string
          email: string
          first_name: string | null
          id: string
          list: string
          notified_at: string | null
          utm: Json | null
        }
        Insert: {
          created_at?: string
          email: string
          first_name?: string | null
          id?: string
          list: string
          notified_at?: string | null
          utm?: Json | null
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string | null
          id?: string
          list?: string
          notified_at?: string | null
          utm?: Json | null
        }
        Relationships: []
      }
      workshop_contacts: {
        Row: {
          attended: boolean
          coaching: boolean
          email: string
          first_name: string
          id: string
          nurture: boolean
          phone: string | null
          registered_at: string
          unsubscribed_at: string | null
          vip: boolean
          vip_at: string | null
          workshop_id: string
        }
        Insert: {
          attended?: boolean
          coaching?: boolean
          email: string
          first_name?: string
          id?: string
          nurture?: boolean
          phone?: string | null
          registered_at?: string
          unsubscribed_at?: string | null
          vip?: boolean
          vip_at?: string | null
          workshop_id: string
        }
        Update: {
          attended?: boolean
          coaching?: boolean
          email?: string
          first_name?: string
          id?: string
          nurture?: boolean
          phone?: string | null
          registered_at?: string
          unsubscribed_at?: string | null
          vip?: boolean
          vip_at?: string | null
          workshop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workshop_contacts_workshop_id_fkey"
            columns: ["workshop_id"]
            isOneToOne: false
            referencedRelation: "workshops"
            referencedColumns: ["id"]
          },
        ]
      }
      workshop_sends: {
        Row: {
          contact_id: string
          email_no: number
          sent_at: string
        }
        Insert: {
          contact_id: string
          email_no: number
          sent_at?: string
        }
        Update: {
          contact_id?: string
          email_no?: number
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "workshop_sends_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "workshop_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      workshops: {
        Row: {
          active: boolean
          attendance_final: boolean
          calendar_url: string | null
          client_result: string | null
          coaching_url: string | null
          created_at: string
          ebook_url: string | null
          ends_at: string | null
          guarantee_count: number
          id: string
          offer_deadline: string | null
          replay_ends_at: string | null
          replay_url: string | null
          script_kit_url: string | null
          starts_at: string | null
          strategy_call_url: string | null
          title: string
          updated_at: string
          vip_url: string | null
          vip_zoom_url: string | null
          zoom_url: string | null
        }
        Insert: {
          active?: boolean
          attendance_final?: boolean
          calendar_url?: string | null
          client_result?: string | null
          coaching_url?: string | null
          created_at?: string
          ebook_url?: string | null
          ends_at?: string | null
          guarantee_count?: number
          id?: string
          offer_deadline?: string | null
          replay_ends_at?: string | null
          replay_url?: string | null
          script_kit_url?: string | null
          starts_at?: string | null
          strategy_call_url?: string | null
          title?: string
          updated_at?: string
          vip_url?: string | null
          vip_zoom_url?: string | null
          zoom_url?: string | null
        }
        Update: {
          active?: boolean
          attendance_final?: boolean
          calendar_url?: string | null
          client_result?: string | null
          coaching_url?: string | null
          created_at?: string
          ebook_url?: string | null
          ends_at?: string | null
          guarantee_count?: number
          id?: string
          offer_deadline?: string | null
          replay_ends_at?: string | null
          replay_url?: string | null
          script_kit_url?: string | null
          starts_at?: string | null
          strategy_call_url?: string | null
          title?: string
          updated_at?: string
          vip_url?: string | null
          vip_zoom_url?: string | null
          zoom_url?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_active_users: {
        Args: { p_days?: number; p_end?: string }
        Returns: number
      }
      admin_daily_activity: {
        Args: { p_days?: number; p_end?: string }
        Returns: {
          day: string
          signups: number
          enrollments: number
          completions: number
          page_views: number
          active_users: number
        }[]
      }
      admin_list_customers: {
        Args: { p_search?: string; p_segment?: string; p_deleted?: boolean; p_limit?: number; p_after_spent?: number; p_after_id?: string }
        Returns: {
          id: string
          email: string
          full_name: string
          avatar_url: string
          roles: Database["public"]["Enums"]["app_role"][]
          status: Database["public"]["Enums"]["account_status"]
          created_at: string
          last_sign_in_at: string
          email_confirmed: boolean
          spent_minor: number
          orders: number
          books: number
          courses: number
          calls: number
          last_purchase: string
          total_count: number
        }[]
      }
      admin_list_users: {
        Args: { p_search?: string; p_role?: Database["public"]["Enums"]["app_role"]; p_deleted?: boolean; p_limit?: number; p_offset?: number }
        Returns: {
          id: string
          email: string
          full_name: string
          avatar_url: string
          roles: Database["public"]["Enums"]["app_role"][]
          status: Database["public"]["Enums"]["account_status"]
          created_at: string
          last_sign_in_at: string
          email_confirmed: boolean
          deleted_at: string
          enrollment_count: number
          course_count: number
          total_count: number
        }[]
      }
      admin_monthly_revenue: {
        Args: { p_months?: number }
        Returns: {
          month: string
          gross_minor: number
          discount_minor: number
          sales: number
        }[]
      }
      admin_top_courses: {
        Args: { p_days?: number; p_limit?: number; p_end?: string }
        Returns: {
          course_id: string
          title: string
          enrollments: number
          completions: number
          learners: number
        }[]
      }
      admin_top_pages: {
        Args: { p_days?: number; p_limit?: number; p_end?: string }
        Returns: {
          path: string
          views: number
          visitors: number
        }[]
      }
      admin_traffic_report: {
        Args: { p_days?: number; p_end?: string }
        Returns: Json
      }
      blog_post_metrics: {
        Args: never
        Returns: {
          post_id: string
          views: number
          likes: number
          comments: number
          pending: number
          avg_read: number
        }[]
      }
      brevo_claim: {
        Args: { p_limit: number }
        Returns: Database["public"]["Tables"]["brevo_outbox"]["Row"][]
      }
      brevo_enqueue: {
        Args: { p_contact: string; p_rows: Json; p_ref?: string }
        Returns: number
      }
      ce_answer: {
        Args: { p_attempt: string; p_question: number; p_value: number; p_now: number; p_finish?: Json }
        Returns: Json
      }
      ce_booking: {
        Args: { p: Json }
        Returns: string
      }
      ce_claim_dispatch: {
        Args: { p_lead: string; p_event: string }
        Returns: boolean
      }
      ce_commit: {
        Args: { p: Json }
        Returns: Json
      }
      course_is_published: {
        Args: { p_course_id: string }
        Returns: boolean
      }
      course_lesson_counts: {
        Args: { p_course_ids: string[] }
        Returns: {
          course_id: string
          lesson_count: number
        }[]
      }
      course_metrics: {
        Args: never
        Returns: {
          course_id: string
          students: number
          completed: number
          revenue_minor: number
          rating: number
          reviews: number
          pending_reviews: number
        }[]
      }
      course_ratings: {
        Args: { p_course_ids: string[] }
        Returns: {
          course_id: string
          rating: number
          reviews: number
        }[]
      }
      has_role: {
        Args: { p_role: Database["public"]["Enums"]["app_role"] }
        Returns: boolean
      }
      is_admin: {
        Args: never
        Returns: boolean
      }
      is_enrolled: {
        Args: { p_course_id: string }
        Returns: boolean
      }
      is_instructor: {
        Args: never
        Returns: boolean
      }
      mark_thread_read: {
        Args: { p_thread_id: string }
        Returns: undefined
      }
      my_profile: {
        Args: never
        Returns: {
          status: Database["public"]["Enums"]["account_status"]
          deleted_at: string
          last_seen_at: string
          notification_prefs: Json
          learning_goal: string
          skill_level: string
          weekly_hours: string
          weekly_goal: number
          onboarded_at: string
          show_current_learning: boolean
          updated_at: string
        }[]
      }
      notify: {
        Args: { p_user: string; p_kind: string; p_title: string; p_body: string; p_href: string }
        Returns: undefined
      }
      owns_course: {
        Args: { p_course_id: string }
        Returns: boolean
      }
      quiz_progress: {
        Args: { p_user_id: string; p_course_ids: string[] }
        Returns: {
          course_id: string
          quizzes: number
          passed: number
        }[]
      }
      renew_enrollments: {
        Args: { p_user_id: string; p_course_ids: string[] }
        Returns: undefined
      }
      rls_auto_enable: {
        Args: never
        Returns: unknown
      }
      take_book_stock: {
        Args: { p_book: string; p_qty: number }
        Returns: undefined
      }
      track_visit: {
        Args: { p_visit_id: string; p_visitor_id: string; p_user_id: string; p_path: string; p_new_campaign: boolean; p_referrer: string; p_referrer_host: string; p_utm_source: string; p_utm_medium: string; p_utm_campaign: string; p_utm_term: string; p_utm_content: string; p_channel: string; p_country: string; p_region: string; p_city: string; p_device: string; p_browser: string; p_os: string }
        Returns: string
      }
      user_id_by_email: {
        Args: { p_email: string }
        Returns: string
      }
    }
    Enums: {
      account_status: "active" | "suspended"
      announcement_status: "draft" | "scheduled" | "published" | "archived"
      app_role: "super_admin" | "editor" | "accountant" | "tutor" | "support" | "student"
      course_level: "beginner" | "intermediate" | "advanced"
      course_status: "draft" | "pending" | "published" | "rejected" | "archived"
      document_visibility: "public" | "enrolled" | "private"
      payment_status: "pending" | "success" | "failed" | "refunded"
      post_status: "draft" | "published" | "scheduled"
      thread_status: "open" | "pending" | "closed"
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
      account_status: ["active", "suspended"],
      announcement_status: ["draft", "scheduled", "published", "archived"],
      app_role: ["super_admin", "editor", "accountant", "tutor", "support", "student"],
      course_level: ["beginner", "intermediate", "advanced"],
      course_status: ["draft", "pending", "published", "rejected", "archived"],
      document_visibility: ["public", "enrolled", "private"],
      payment_status: ["pending", "success", "failed", "refunded"],
      post_status: ["draft", "published", "scheduled"],
      thread_status: ["open", "pending", "closed"],
    },
  },
} as const
