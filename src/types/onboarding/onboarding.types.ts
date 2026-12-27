export interface BusinessType {
  id: number;
  code: string;
  name: string;
  description: string;
  icon: string;
  sort_order: number;
}

export interface OnboardingAddress {
  line1: string;
  line2?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
}

export interface OnboardingRequest {
  tenant: {
    code: string;
    name: string;
    nit?: string;
    phone?: string;
    email?: string;
    picture?: string;
    business_type_id: number;
    address_id?: number;
  };
  user: {
    tenant_id?: number;
    username: string;
    email: string;
    password: string;
    phone?: string;
    first_name?: string;
    last_name?: string;
    role_id: number;
  };
  address: OnboardingAddress;
  branch: {
    name: string;
    description?: string;
  };
  suscription: {
    plan_price_id: number;
    success_url: string;
    cancel_url: string;
  };
}

export interface OnboardingResponse {
  tenant_id: number;
  user_id: number;
  branch_id: number;
  subscription_id: number;
  checkout_url: string;
  expires_at?: string;
}
