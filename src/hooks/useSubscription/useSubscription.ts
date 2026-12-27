import {
  billingProfileFn,
  cancelSubscriptionFn,
  changePlanFn,
  changePlanPreviewFn,
  checkoutFn,
  currentSubscriptionFn,
  pauseSubscriptionFn,
  publicPlansFn,
  registerCardFn,
  resumeSubscriptionFn,
  subscriptionUsageFn,
  updateBillingProfileFn,
} from "@/src/service/billing/billing.services";
import { billingReturnUrls, openBillingCheckout } from "@/src/utils/billingCheckout/billingCheckout";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

const POLL_EVERY_MS = 3000;
const POLL_FOR_MS = 2 * 60 * 1000;

export const useSubscription = (businessTypeId?: number) => {
  const queryClient = useQueryClient();
  const [waitingUntil, setWaitingUntil] = useState<number | null>(null);

  const plans = useQuery({
    queryKey: ["public-plans", businessTypeId ?? null],
    queryFn: () => publicPlansFn(businessTypeId),
  });

  const current = useQuery({
    queryKey: ["current-subscription"],
    queryFn: currentSubscriptionFn,
    refetchInterval: (query) => {
      if (!waitingUntil || Date.now() > waitingUntil) return false;
      return query.state.data?.subscription_status === "active" ? false : POLL_EVERY_MS;
    },
  });

  useEffect(() => {
    if (waitingUntil && current.data?.subscription_status === "active") {
      setWaitingUntil(null);
      queryClient.invalidateQueries({ queryKey: ["tenant-menu"] });
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
    }
  }, [waitingUntil, current.data?.subscription_status, queryClient]);

  const subscriptionId = current.data?.id;

  const usage = useQuery({
    queryKey: ["subscription-usage", subscriptionId],
    queryFn: () => subscriptionUsageFn(subscriptionId as number),
    enabled: !!subscriptionId,
  });

  const billingProfile = useQuery({
    queryKey: ["billing-profile"],
    queryFn: billingProfileFn,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["current-subscription"] });
    queryClient.invalidateQueries({ queryKey: ["subscription-usage"] });
    queryClient.invalidateQueries({ queryKey: ["tenant-menu"] });
    queryClient.invalidateQueries({ queryKey: ["billing-profile"] });
  };

  const checkout = useMutation({
    mutationFn: async (planPriceId: number) => {
      const data = await checkoutFn({ plan_price_id: planPriceId, ...billingReturnUrls() });
      const outcome = await openBillingCheckout(data.checkout_url);
      return { ...data, outcome };
    },
    onSuccess: ({ outcome }) => {
      if (outcome === "success") setWaitingUntil(Date.now() + POLL_FOR_MS);
      refresh();
    },
  });

  const updateCard = useMutation({
    mutationFn: async () => {
      const data = await registerCardFn(billingReturnUrls());
      const outcome = await openBillingCheckout(data.checkout_url);
      return { ...data, outcome };
    },
    onSuccess: refresh,
  });

  const updateBillingProfile = useMutation({
    mutationFn: updateBillingProfileFn,
    onSuccess: (data) => queryClient.setQueryData(["billing-profile"], data),
  });

  const changePlanPreview = useMutation({ mutationFn: changePlanPreviewFn });
  const changePlan = useMutation({ mutationFn: changePlanFn, onSuccess: refresh });
  const pause = useMutation({ mutationFn: pauseSubscriptionFn, onSuccess: refresh });
  const resume = useMutation({ mutationFn: resumeSubscriptionFn, onSuccess: refresh });
  const cancel = useMutation({ mutationFn: cancelSubscriptionFn, onSuccess: refresh });

  return {
    plans,
    current,
    usage,
    isWaitingPayment: !!waitingUntil && current.data?.subscription_status !== "active",
    checkout,
    updateCard,
    billingProfile,
    updateBillingProfile,
    changePlanPreview,
    changePlan,
    pause,
    resume,
    cancel,
  };
};
