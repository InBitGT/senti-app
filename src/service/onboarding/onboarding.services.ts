import { get, post } from "@/apis";
import { ENDPOINT } from "@/lib";
import {
  BusinessType,
  OnboardingRequest,
  OnboardingResponse,
} from "@/src/types/onboarding/onboarding.types";

export async function businessTypesFn() {
  console.info("[onboarding] tipos de negocio ->", ENDPOINT.businessType.public);
  const response = await get<BusinessType[]>(ENDPOINT.businessType.public);
  if (response.code !== "200") {
    console.error("[onboarding] tipos de negocio falló", { code: response.code, message: response.message });
    throw new Error(response.message);
  }
  console.info("[onboarding] tipos de negocio OK:", response.data?.length ?? 0);
  return response.data ?? [];
}

export async function registerFn(data: OnboardingRequest) {
  console.info("[onboarding] registro ->", ENDPOINT.onboarding.register, {
    tenant_code: data.tenant.code,
    tenant_name: data.tenant.name,
    business_type_id: data.tenant.business_type_id,
    username: data.user.username,
    plan_price_id: data.suscription.plan_price_id,
    success_url: data.suscription.success_url,
    cancel_url: data.suscription.cancel_url,
  });
  const started = Date.now();
  const response = await post<OnboardingResponse, OnboardingRequest>(
    ENDPOINT.onboarding.register,
    data,
  );
  const ms = Date.now() - started;
  if (response.code !== "201") {
    console.error(`[onboarding] registro falló en ${ms}ms`, { code: response.code, message: response.message });
    throw new Error(response.message);
  }
  if (!response.data) {
    console.error(`[onboarding] registro respondió 201 sin datos en ${ms}ms`);
    throw new Error("El registro no devolvió el link de pago");
  }
  console.info(`[onboarding] registro OK en ${ms}ms`, {
    tenant_id: response.data.tenant_id,
    subscription_id: response.data.subscription_id,
    checkout_url: !!response.data.checkout_url,
  });
  return response.data;
}
