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
      contributions: {
        Row: {
          commits_count: number | null
          contributor_id: number | null
          first_contribution_at: string | null
          id: number
          last_contribution_at: string | null
          lines_added: number | null
          lines_deleted: number | null
          repository_id: number | null
          synced_at: string | null
        }
        Insert: {
          commits_count?: number | null
          contributor_id?: number | null
          first_contribution_at?: string | null
          id?: number
          last_contribution_at?: string | null
          lines_added?: number | null
          lines_deleted?: number | null
          repository_id?: number | null
          synced_at?: string | null
        }
        Update: {
          commits_count?: number | null
          contributor_id?: number | null
          first_contribution_at?: string | null
          id?: number
          last_contribution_at?: string | null
          lines_added?: number | null
          lines_deleted?: number | null
          repository_id?: number | null
          synced_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contributions_contributor_id_fkey"
            columns: ["contributor_id"]
            isOneToOne: false
            referencedRelation: "contributors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contributions_repository_id_fkey"
            columns: ["repository_id"]
            isOneToOne: false
            referencedRelation: "repositories"
            referencedColumns: ["id"]
          },
        ]
      }
      contributor_prs: {
        Row: {
          closed_prs: number
          created_at: string
          id: number
          merged_prs: number
          open_prs: number
          pr_list: Json
          status_colors: Json
          total_prs: number
          updated_at: string
          username: string
        }
        Insert: {
          closed_prs?: number
          created_at?: string
          id?: number
          merged_prs?: number
          open_prs?: number
          pr_list: Json
          status_colors: Json
          total_prs?: number
          updated_at?: string
          username: string
        }
        Update: {
          closed_prs?: number
          created_at?: string
          id?: number
          merged_prs?: number
          open_prs?: number
          pr_list?: Json
          status_colors?: Json
          total_prs?: number
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      contributors: {
        Row: {
          avatar_url: string | null
          badges: Json | null
          bio: string | null
          blog: string | null
          company: string | null
          created_at: string
          education: string | null
          email: string | null
          followers: number | null
          following: number | null
          github_id: number
          html_url: string | null
          id: number
          linkedin_url: string | null
          location: string | null
          login: string
          name: string | null
          portfolio_url: string | null
          public_gists: number | null
          public_repos: number | null
          rank: number | null
          synced_at: string | null
          total_commits: number | null
          total_contributions: number | null
          total_lines_added: number | null
          total_lines_deleted: number | null
          twitter_username: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          badges?: Json | null
          bio?: string | null
          blog?: string | null
          company?: string | null
          created_at: string
          education?: string | null
          email?: string | null
          followers?: number | null
          following?: number | null
          github_id: number
          html_url?: string | null
          id?: number
          linkedin_url?: string | null
          location?: string | null
          login: string
          name?: string | null
          portfolio_url?: string | null
          public_gists?: number | null
          public_repos?: number | null
          rank?: number | null
          synced_at?: string | null
          total_commits?: number | null
          total_contributions?: number | null
          total_lines_added?: number | null
          total_lines_deleted?: number | null
          twitter_username?: string | null
          updated_at: string
        }
        Update: {
          avatar_url?: string | null
          badges?: Json | null
          bio?: string | null
          blog?: string | null
          company?: string | null
          created_at?: string
          education?: string | null
          email?: string | null
          followers?: number | null
          following?: number | null
          github_id?: number
          html_url?: string | null
          id?: number
          linkedin_url?: string | null
          location?: string | null
          login?: string
          name?: string | null
          portfolio_url?: string | null
          public_gists?: number | null
          public_repos?: number | null
          rank?: number | null
          synced_at?: string | null
          total_commits?: number | null
          total_contributions?: number | null
          total_lines_added?: number | null
          total_lines_deleted?: number | null
          twitter_username?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      issues: {
        Row: {
          author_avatar_url: string | null
          author_html_url: string | null
          author_login: string | null
          body: string | null
          closed_at: string | null
          comments_count: number | null
          created_at: string
          difficulty_level: string | null
          github_id: number
          html_url: string
          id: number
          labels: Json | null
          number: number
          repository_id: number | null
          state: string
          synced_at: string | null
          title: string
          updated_at: string
        }
        Insert: {
          author_avatar_url?: string | null
          author_html_url?: string | null
          author_login?: string | null
          body?: string | null
          closed_at?: string | null
          comments_count?: number | null
          created_at: string
          difficulty_level?: string | null
          github_id: number
          html_url: string
          id?: number
          labels?: Json | null
          number: number
          repository_id?: number | null
          state: string
          synced_at?: string | null
          title: string
          updated_at: string
        }
        Update: {
          author_avatar_url?: string | null
          author_html_url?: string | null
          author_login?: string | null
          body?: string | null
          closed_at?: string | null
          comments_count?: number | null
          created_at?: string
          difficulty_level?: string | null
          github_id?: number
          html_url?: string
          id?: number
          labels?: Json | null
          number?: number
          repository_id?: number | null
          state?: string
          synced_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "issues_repository_id_fkey"
            columns: ["repository_id"]
            isOneToOne: false
            referencedRelation: "repositories"
            referencedColumns: ["id"]
          },
        ]
      }
      pr_review_assignments: {
        Row: {
          contributor_username: string
          created_at: string
          id: number
          is_premium: boolean
          mentor_id: string
          pr_number: number
          pr_title: string | null
          pr_url: string | null
          repo_slug: string
        }
        Insert: {
          contributor_username: string
          created_at?: string
          id?: number
          is_premium?: boolean
          mentor_id: string
          pr_number: number
          pr_title?: string | null
          pr_url?: string | null
          repo_slug: string
        }
        Update: {
          contributor_username?: string
          created_at?: string
          id?: number
          is_premium?: boolean
          mentor_id?: string
          pr_number?: number
          pr_title?: string | null
          pr_url?: string | null
          repo_slug?: string
        }
        Relationships: []
      }
      pr_reviews: {
        Row: {
          assignment_id: number
          comments: string | null
          created_at: string
          id: number
          is_spam: boolean
          rating: number
          reviewer_id: string
          updated_at: string
        }
        Insert: {
          assignment_id: number
          comments?: string | null
          created_at?: string
          id?: number
          is_spam?: boolean
          rating: number
          reviewer_id: string
          updated_at?: string
        }
        Update: {
          assignment_id?: number
          comments?: string | null
          created_at?: string
          id?: number
          is_spam?: boolean
          rating?: number
          reviewer_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pr_reviews_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "pr_review_assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      repositories: {
        Row: {
          created_at: string
          description: string | null
          forks_count: number | null
          full_name: string
          github_id: number
          html_url: string
          id: number
          is_private: boolean | null
          language: string | null
          name: string
          open_issues_count: number | null
          owner_avatar_url: string | null
          owner_login: string
          pushed_at: string | null
          stars_count: number | null
          synced_at: string | null
          topics: string[] | null
          updated_at: string
        }
        Insert: {
          created_at: string
          description?: string | null
          forks_count?: number | null
          full_name: string
          github_id: number
          html_url: string
          id?: number
          is_private?: boolean | null
          language?: string | null
          name: string
          open_issues_count?: number | null
          owner_avatar_url?: string | null
          owner_login: string
          pushed_at?: string | null
          stars_count?: number | null
          synced_at?: string | null
          topics?: string[] | null
          updated_at: string
        }
        Update: {
          created_at?: string
          description?: string | null
          forks_count?: number | null
          full_name?: string
          github_id?: number
          html_url?: string
          id?: number
          is_private?: boolean | null
          language?: string | null
          name?: string
          open_issues_count?: number | null
          owner_avatar_url?: string | null
          owner_login?: string
          pushed_at?: string | null
          stars_count?: number | null
          synced_at?: string | null
          topics?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          created_at: string
          display_name: string | null
          github_username: string | null
          id: string
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          github_username?: string | null
          id: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          github_username?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: { Args: never; Returns: boolean }
      is_mentor: { Args: never; Returns: boolean }
    }
    Enums: {
      user_role: "admin" | "mentor"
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
      user_role: ["admin", "mentor"],
    },
  },
} as const
