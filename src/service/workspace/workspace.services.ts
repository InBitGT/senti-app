import { get, post, put } from "@/apis";
import { ENDPOINT } from "@/lib";
import { ensureLimit } from "@/src/service/billing/limit.services";
import { useAuthStore } from "@/src/store";
import {
  AddMemberRequest,
  CreateWorkspaceRequest,
  TenantMenu,
  TenantModuleSetting,
  TransferOwnerRequest,
  Workspace,
  WorkspaceMember,
} from "@/src/types/workspace/workspace.types";

function requireClaims() {
  const { claims } = useAuthStore.getState();
  if (!claims) {
    throw new Error("Sesión no iniciada");
  }
  return claims;
}

export async function myWorkspacesFn() {
  const claims = requireClaims();
  const response = await get<Workspace[]>(ENDPOINT.workspace.mine(claims.sub));
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data ?? [];
}

export async function createWorkspaceFn(data: CreateWorkspaceRequest) {
  const response = await post<Workspace, CreateWorkspaceRequest>(
    ENDPOINT.workspace.create,
    data,
  );
  if (response.code !== "201") {
    throw new Error(response.message);
  }
  return response.data;
}

export async function workspaceMembersFn() {
  const claims = requireClaims();
  const response = await get<WorkspaceMember[]>(
    ENDPOINT.workspace.members(claims.tenant_id),
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data ?? [];
}

export async function addMemberFn(data: AddMemberRequest) {
  const claims = requireClaims();
  await ensureLimit("users");
  const response = await post<WorkspaceMember, AddMemberRequest>(
    ENDPOINT.workspace.members(claims.tenant_id),
    data,
  );
  if (response.code !== "201") {
    throw new Error(response.message);
  }
  return response.data;
}

export async function updateMemberRoleFn({
  userId,
  roleId,
}: {
  userId: number;
  roleId: number;
}) {
  const claims = requireClaims();
  const response = await put<string, { role_id: number }>(
    ENDPOINT.workspace.member(claims.tenant_id, userId),
    { role_id: roleId },
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data;
}

export async function removeMemberFn(userId: number) {
  const claims = requireClaims();
  const response = await post<string, Record<string, never>>(
    ENDPOINT.workspace.removeMember(claims.tenant_id, userId),
    {},
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data;
}

export async function transferOwnerFn(data: TransferOwnerRequest) {
  const claims = requireClaims();
  const response = await post<unknown, TransferOwnerRequest>(
    ENDPOINT.workspace.transferOwner(claims.tenant_id),
    data,
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data;
}

export async function tenantMenuFn() {
  const claims = requireClaims();
  const response = await get<TenantMenu>(
    ENDPOINT.moduleMenu.detail(claims.tenant_id, claims.role_id),
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data;
}

export async function tenantModuleSettingsFn() {
  const claims = requireClaims();
  const response = await get<TenantModuleSetting[]>(
    ENDPOINT.moduleMenu.settingsByTenant(claims.tenant_id),
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data ?? [];
}

export async function saveTenantModuleSettingsFn(settings: TenantModuleSetting[]) {
  const claims = requireClaims();
  const response = await put<
    TenantModuleSetting[],
    { tenant_id: number; settings: TenantModuleSetting[] }
  >(ENDPOINT.moduleMenu.settings, { tenant_id: claims.tenant_id, settings });
  if (response.code !== "200") {
    throw new Error(response.message);
  }
  return response.data ?? [];
}
