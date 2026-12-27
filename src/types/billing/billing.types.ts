export type SubscriptionStatus =
  | "incomplete"
  | "active"
  | "past_due"
  | "paused"
  | "canceled"
  | "expired";

export type BillingInterval = "week" | "month" | "year";

export interface PlanPrice {
  id: number;
  plan_id: number;
  currency: string;
  amount_in_cents: number;
  billing_interval: BillingInterval;
  billing_interval_count: number;
  free_trial_interval: BillingInterval | null;
  free_trial_interval_count: number | null;
  billing_cycle_anchor_day: number | null;
  first_charge_mode: "prorate" | "full" | "defer" | null;
  periods_before_allowed_to_cancel: number | null;
  periods_before_automatic_cancellation: number | null;
  sync_status: string;
  is_sellable: boolean;
}

export interface PlanLimit {
  id: number;
  plan_id: number;
  limit_key: "users" | "branches" | "warehouses";
  max_value: number | null;
}

export interface PublicPlan {
  id: number;
  code: string | null;
  name: string;
  description: string;
  is_public: boolean;
  sort_order: number;
  prices: PlanPrice[];
  limits: PlanLimit[];
  business_type_ids: number[];
}

export interface CheckoutRequest {
  tenant_id: number;
  plan_price_id: number;
  success_url: string;
  cancel_url: string;
}

export interface CheckoutResponse {
  subscription_id: number;
  subscription_status: SubscriptionStatus;
  checkout_url: string;
  recurrente_checkout_id: string;
  expires_at?: string;
  reused: boolean;
}

export interface BillingProfile {
  registered: boolean;
  email_locked: boolean;
  email: string;
  full_name: string;
  nit: string;
  card_brand?: string;
  card_last4?: string;
}

export interface BillingProfileRequest {
  email: string;
  full_name: string;
  nit: string;
}

export interface CardCheckoutRequest {
  success_url: string;
  cancel_url: string;
}

export interface GatewayInfo {
  gateway_status: string;
  card_brand?: string;
  card_last4?: string;
  next_payment_attempt_at?: string;
}

export interface CurrentSubscription {
  id: number;
  tenant_id: number;
  plan_id: number;
  plan?: { id: number; name: string; code: string | null; description: string };
  plan_price_id: number | null;
  plan_price?: PlanPrice;
  scheduled_plan_price_id: number | null;
  subscription_status: SubscriptionStatus;
  astarted_at: string;
  renew_at: string;
  end_at: string | null;
  next_payment_attempt_at: string | null;
  trial_ends_at: string | null;
  cancel_at_period_end: boolean;
  cancel_reason: string | null;
  past_due_since: string | null;
  gateway: GatewayInfo | null;
  has_access: boolean;
  grace_ends_at: string | null;
}

export interface ChangePlanPreview {
  subscription_id: number;
  from_plan_price_id: number | null;
  to_plan_price_id: number;
  direction: "upgrade" | "downgrade";
  mode: "now_and_charge" | "next_cycle";
  amount_due_now_in_cents: number;
  currency: string;
  next_payment_at?: string;
  addons_to_remove: { addon_id: number; name: string; reason: string }[];
}

export interface CancelBlocked {
  required_payments: number;
  successful_payments: number;
  remaining_payments: number;
}

export interface UsageItem {
  limit_key: "users" | "branches" | "warehouses";
  plan_value: number;
  extra: number;
  max_value: number;
  used: number;
  unlimited: boolean;
}

export interface Addon {
  id: number;
  addon_kind: "module" | "capacity";
  module_id: number | null;
  limit_key: "users" | "branches" | "warehouses" | null;
  unit_size: number;
  name: string;
  description: string;
  sort_order: number;
}

export interface AddonPrice {
  id: number;
  addon_id: number;
  currency: string;
  amount_in_cents: number;
  billing_interval: BillingInterval;
  billing_interval_count: number;
}

export interface AvailableAddon {
  addon: Addon;
  price: AddonPrice;
  is_recommended: boolean;
}

export interface SubscriptionAddon {
  id: number;
  suscription_id: number;
  addon_id: number;
  addon?: Addon;
  addon_price_id: number;
  addon_price?: AddonPrice;
  module_id: number | null;
  quantity: number;
  addon_status: "pending" | "active" | "removing" | "removed" | "failed";
  started_at: string | null;
  ends_at: string | null;
  last_error: string | null;
}

export interface AddonPreview {
  amount_due_now_in_cents: number;
  currency: string;
  next_payment_at?: string;
  recurring_in_cents: number;
}
