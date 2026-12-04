/**
 * Database types in the format produced by `supabase gen types typescript`.
 * Hand-written for Phase 1 to match supabase/migrations. Once the Supabase CLI is
 * linked, regenerate with:
 *   npx supabase gen types typescript --project-id <ref> --schema public > src/lib/supabase/database.types.ts
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Timestamps = { created_at: string; updated_at: string };

type ProfileRow = {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  role: "user" | "admin";
} & Timestamps;

type PlanRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  monthly_price_cents: number;
  currency: string;
  monthly_analysis_limit: number;
  includes_all_categories: boolean;
  features: string[];
  is_default: boolean;
  is_public: boolean;
  sort_order: number;
  active: boolean;
} & Timestamps;

type CategoryRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  parent_category_id: string | null;
  availability: "available" | "planned";
  sort_order: number;
  active: boolean;
} & Timestamps;

type PlanCategoryRow = {
  plan_id: string;
  category_id: string;
  access_level: "preview" | "full";
  created_at: string;
};

export type SubscriptionStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "canceled"
  | "incomplete"
  | "incomplete_expired"
  | "unpaid"
  | "paused"
  | "expired";

type SubscriptionRow = {
  id: string;
  user_id: string;
  plan_id: string;
  status: SubscriptionStatus;
  billing_provider: "none" | "stripe" | "manual";
  external_customer_id: string | null;
  external_subscription_id: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
} & Timestamps;

type UserPreferencesRow = {
  user_id: string;
  default_selling_fee_percent: number;
  default_shipping_cost_cents: number;
  default_desired_profit_cents: number;
  currency: "USD";
  theme: "dark" | "light" | "system";
  notification_preferences: Json;
} & Timestamps;

type ProductRow = {
  id: string;
  category_id: string;
  slug: string;
  brand: string;
  name: string;
  model_number: string | null;
  edition: string | null;
  storage_capacity_gb: number | null;
  release_year: number | null;
  image_url: string | null;
  identifiers: Json;
  metadata: Json;
  sort_order: number;
  active: boolean;
} & Timestamps;

export type ItemCondition =
  "new" | "open_box" | "used_like_new" | "used_good" | "used_fair" | "for_parts";

type SavedAnalysisRow = {
  id: string;
  user_id: string;
  category_id: string;
  product_id: string | null;
  title: string;
  condition: ItemCondition;
  purchase_price_cents: number;
  estimated_resale_price_cents: number;
  selling_fee_percent: number;
  fixed_fees_cents: number;
  shipping_cents: number;
  repair_cents: number;
  transport_cents: number;
  other_expenses_cents: number;
  desired_profit_cents: number;
  estimated_fees_cents: number;
  additional_expenses_cents: number;
  estimated_profit_cents: number;
  roi_percent: number | null;
  margin_percent: number | null;
  max_purchase_price_cents: number;
  break_even_price_cents: number | null;
  notes: string | null;
} & Timestamps;

type UsageEventRow = {
  id: number;
  user_id: string;
  event_type: "analysis_saved";
  quantity: number;
  metadata: Json;
  created_at: string;
};

type Table<Row, InsertKeys extends keyof Row, UpdateKeys extends keyof Row> = {
  Row: Row;
  Insert: Partial<Row> & Pick<Row, InsertKeys>;
  Update: Partial<Pick<Row, UpdateKeys>>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow, "id", "display_name" | "avatar_url">;
      plans: Table<PlanRow, "slug" | "name" | "monthly_analysis_limit", never>;
      categories: Table<CategoryRow, "slug" | "name", never>;
      plan_categories: Table<PlanCategoryRow, "plan_id" | "category_id", never>;
      subscriptions: Table<SubscriptionRow, "user_id" | "plan_id" | "status", never>;
      user_preferences: Table<
        UserPreferencesRow,
        "user_id",
        | "default_selling_fee_percent"
        | "default_shipping_cost_cents"
        | "default_desired_profit_cents"
        | "currency"
        | "theme"
        | "notification_preferences"
      >;
      products: Table<ProductRow, "category_id" | "slug" | "brand" | "name", never>;
      saved_analyses: Table<
        SavedAnalysisRow,
        | "category_id"
        | "title"
        | "condition"
        | "purchase_price_cents"
        | "estimated_resale_price_cents"
        | "selling_fee_percent"
        | "estimated_fees_cents"
        | "additional_expenses_cents"
        | "estimated_profit_cents"
        | "max_purchase_price_cents",
        "title" | "notes"
      >;
      usage_events: Table<UsageEventRow, "user_id" | "event_type", never>;
    };
    Views: { [_ in never]: never };
    Functions: {
      get_my_entitlements: { Args: Record<PropertyKey, never>; Returns: Json };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
