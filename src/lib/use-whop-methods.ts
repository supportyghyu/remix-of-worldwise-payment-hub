import { useQuery } from "@tanstack/react-query";
import { WHOP_ACCOUNT_ID, canChargeIn } from "./whop";
import { offeredWhopMethods, whopMethodCatalogue } from "./whop-methods";

/** Public account matrix used by Whop Elements itself; no credentials or payment data. */
export function useWhopMethods(currency: string, amount: number) {
  return useQuery({
    queryKey: ["whop-methods", currency.toLowerCase(), amount], enabled: canChargeIn(currency), staleTime: 60000, retry: 1,
    queryFn: async ({ signal }) => {
      const query = new URLSearchParams({ account_id: WHOP_ACCOUNT_ID, currency: currency.toLowerCase(), surface: "external_checkout" });
      const response = await fetch(`https://api.whop.com/api/v1/payment_method_types?${query}`, { signal });
      if (!response.ok) throw new Error("Whop payment methods could not be loaded.");
      return offeredWhopMethods(whopMethodCatalogue.parse(await response.json()).data, currency, amount);
    },
  });
}