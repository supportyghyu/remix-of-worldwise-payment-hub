import { z } from "zod";
import { minorUnits } from "./whop";

const bounds = z.object({ min_amount: z.number().nullable(), max_amount: z.number().nullable() });
export const whopMethodCatalogue = z.object({ data: z.array(z.object({
  type: z.string(), category: z.string(), display_category: z.string(), display_name: z.string(),
  listed: z.boolean(), abstract: z.boolean(), supports_fresh_collection: z.boolean(),
  allowed_checkout_surfaces: z.array(z.string()), currencies: z.record(z.string(), bounds),
})) });
export type WhopMethod = z.infer<typeof whopMethodCatalogue>["data"][number];
export type PaymentCategory = "card" | "bank" | "mobile" | "crypto" | "other";
export const CATEGORY_LABELS: Record<PaymentCategory, string> = { card: "Card", bank: "Bank", mobile: "Mobile money", crypto: "Crypto", other: "Other methods" };

export function offeredWhopMethods(methods: WhopMethod[], currency: string, amount: number): WhopMethod[] {
  const units = minorUnits(amount, currency);
  return methods.filter((m) => {
    const limits = m.currencies[currency.toLowerCase()];
    return m.listed && !m.abstract && m.supports_fresh_collection && m.allowed_checkout_surfaces.includes("external_checkout") && !!limits
      && (limits.min_amount === null || units >= limits.min_amount) && (limits.max_amount === null || units <= limits.max_amount);
  });
}
export function whopCategory(method: WhopMethod): Exclude<PaymentCategory, "mobile"> {
  return method.display_category === "card" || method.display_category === "bank" || method.display_category === "crypto" ? method.display_category : "other";
}