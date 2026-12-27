import { BillingInterval, SubscriptionStatus } from "@/src/types/billing/billing.types";

const CURRENCY_SYMBOLS: Record<string, string> = {
  GTQ: "Q",
  USD: "$",
};

export function formatCents(amountInCents: number | null | undefined, currency = "GTQ") {
  const amount = (amountInCents ?? 0) / 100;
  const symbol = CURRENCY_SYMBOLS[currency.toUpperCase()] ?? `${currency.toUpperCase()} `;
  return `${symbol}${amount.toLocaleString("es-GT", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const INTERVAL_LABELS: Record<BillingInterval, [string, string]> = {
  week: ["semana", "semanas"],
  month: ["mes", "meses"],
  year: ["año", "años"],
};

export function intervalLabel(interval: BillingInterval, count = 1) {
  const [singular, plural] = INTERVAL_LABELS[interval];
  return count > 1 ? `cada ${count} ${plural}` : `al ${singular}`;
}

export function trialLabel(interval: BillingInterval, count: number) {
  const [singular, plural] = INTERVAL_LABELS[interval];
  return `Prueba gratis de ${count} ${count > 1 ? plural : singular}`;
}

export function intervalTabLabel(interval: BillingInterval) {
  return { week: "Semanal", month: "Mensual", year: "Anual" }[interval];
}

export const LIMIT_LABELS: Record<"users" | "branches" | "warehouses", string> = {
  users: "Usuarios",
  branches: "Sucursales",
  warehouses: "Bodegas",
};

export const SUBSCRIPTION_STATUS: Record<
  SubscriptionStatus,
  { label: string; bg: string; color: string }
> = {
  incomplete: { label: "Pago pendiente", bg: "#fef3c7", color: "#b45309" },
  active: { label: "Activa", bg: "#dcfce7", color: "#16a34a" },
  past_due: { label: "Pago vencido", bg: "#fee2e2", color: "#dc2626" },
  paused: { label: "Pausada", bg: "#e0e7ff", color: "#4338ca" },
  canceled: { label: "Cancelada", bg: "#f3f4f6", color: "#4b5563" },
  expired: { label: "Expirada", bg: "#f3f4f6", color: "#4b5563" },
};

export function formatDate(dateStr?: string | null) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("es-GT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
