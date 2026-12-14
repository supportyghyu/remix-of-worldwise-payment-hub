import { useQuery } from "@tanstack/react-query";
import { WHOP_ACCOUNT_ID, canChargeIn } from "./whop";
import { chargeableWhopMethods, offeredWhopMethods, whopMethodCatalogue } from "./whop-methods";

function catalogueQuery(currency: string) {
  return {
    queryKey: ["whop-method-catalogue", currency.toLowerCase()], enabled: canChargeIn(currency), staleTime: 60000, retry: 1,
    queryFn: async ({ signal }: { signal: AbortSignal }) => {
      const query = new URLSearchParams({ account_id: WHOP_ACCOUNT_ID, currency: currency.toLowerCase(), surface: "external_checkout" });
      const response = await fetch(`https://api.whop.com/api/v1/payment_method_types?${query}`, { signal });
      if (!response.ok) throw new Error("Whop payment methods could not be loaded.");
      return whopMethodCatalogue.parse(await response.json()).data;
    },
  };
}

/** Currency-enabled methods before amount limits, shared with the minimum-amount explanation. */
export function useWhopMethodCatalogue(currency: string) {
  return useQuery({ ...catalogueQuery(currency), select: (data) => chargeableWhopMethods(data, currency) });
}

/** Public account matrix used by Whop Elements itself; no credentials or payment data. */
export function useWhopMethods(currency: string, amount: number) {
  return useQuery({ ...catalogueQuery(currency), select: (data) => offeredWhopMethods(data, currency, amount) });
}
