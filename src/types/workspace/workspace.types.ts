export interface Workspace {
  tenant_id: number;
  code: string;
  name: string;
  picture?: string;
  business_type_id: number | null;
  role_id: number;
  role_name: string;
  is_owner: boolean;
  last_access_at: string | null;
  subscription_status: string;
  plan_id?: number;
}

export interface CreateWorkspaceRequest {
  code?: string;
  name: string;
  nit?: string;
  phone?: string;
  email?: string;
  picture?: string;
  business_type_id: number;
  address?: {
    line1: string;
    line2?: string;
    city?: string;
    state?: string;
    country?: string;
    postal_code?: string;
  };
}

export interface WorkspaceMember {
  user_id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role_id: number;
  role_name: string;
  is_owner: boolean;
  is_active: boolean;
  last_access_at: string | null;
  invited?: boolean;
}

export interface AddMemberRequest {
  user_id?: number;
  email?: string;
  role_id: number;
  branch_ids?: number[];
}

export interface TransferOwnerRequest {
  new_owner_user_id: number;
  billing: "keep" | "switch";
}

export interface MenuModule {
  id: number;
  name: string;
  label: string;
  icon: string;
  path: string;
  parent_id: number | null;
  source: "plan" | "addon" | "parent";
  is_recommended: boolean;
  sort_order: number | null;
  is_new?: boolean;
  new_until?: string | null;
  permissions?: { id: number; key: string }[];
  children?: MenuModule[];
}

export interface TenantMenu {
  tenant_id: number;
  business_type_id: number;
  plan_id: number;
  subscription_status: string;
  modules: MenuModule[];
}

export interface TenantModuleSetting {
  module_id: number;
  is_visible: boolean;
  sort_order?: number | null;
  custom_label?: string | null;
}

export interface LimitReached {
  limit_key: "users" | "branches" | "warehouses";
  max_value: number;
  current: number;
}
