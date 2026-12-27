import { businessTypesFn, registerFn } from "@/src/service/onboarding/onboarding.services";
import { OnboardingRequest } from "@/src/types/onboarding/onboarding.types";
import { billingReturnUrls, openBillingCheckout } from "@/src/utils/billingCheckout/billingCheckout";
import { useMutation, useQuery } from "@tanstack/react-query";

type RegisterInput = Omit<OnboardingRequest, "suscription"> & {
  plan_price_id: number;
};

export const useOnboarding = () => {
  const businessTypes = useQuery({
    queryKey: ["business-types"],
    queryFn: businessTypesFn,
    staleTime: 10 * 60 * 1000,
  });

  const register = useMutation({
    onError: (error) => console.error("[onboarding] el registro terminó con error:", error instanceof Error ? error.message : error),
    mutationFn: async ({ plan_price_id, ...rest }: RegisterInput) => {
      const data = await registerFn({
        ...rest,
        suscription: { plan_price_id, ...billingReturnUrls() },
      });
      console.info("[onboarding] abriendo checkout de Recurrente");
      const outcome = await openBillingCheckout(data.checkout_url);
      console.info("[onboarding] checkout cerrado, resultado:", outcome);
      return { ...data, outcome };
    },
  });

  return { businessTypes, register };
};
