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

/** Real methods enabled for this account, checkout surface and charge currency. */
export function chargeableWhopMethods(methods: WhopMethod[], currency: string): WhopMethod[] {
  return methods.filter((m) => m.listed && !m.abstract && m.supports_fresh_collection
    && m.allowed_checkout_surfaces.includes("external_checkout") && !!m.currencies[currency.toLowerCase()]);
}

export function offeredWhopMethods(methods: WhopMethod[], currency: string, amount: number): WhopMethod[] {
  const units = minorUnits(amount, currency);
  return chargeableWhopMethods(methods, currency).filter((m) => {
    const limits = m.currencies[currency.toLowerCase()]!;
    return (limits.min_amount === null || units >= limits.min_amount) && (limits.max_amount === null || units <= limits.max_amount);
  });
}
export function whopCategory(method: WhopMethod): Exclude<PaymentCategory, "mobile"> {
  return method.display_category === "card" || method.display_category === "bank" || method.display_category === "crypto" ? method.display_category : "other";
}

/** Provider limits in major currency units, used to explain an empty method area. */
export function methodAmountRange(methods: WhopMethod[], category: PaymentCategory, currency: string): { min: number | null; max: number | null } {
  const rows = chargeableWhopMethods(methods, currency).filter((m) => whopCategory(m) === category);
  const digits = new Intl.NumberFormat("en", { style: "currency", currency: currency.toUpperCase() }).resolvedOptions().maximumFractionDigits ?? 2;
  const factor = 10 ** digits;
  const minimums = rows.map((m) => m.currencies[currency.toLowerCase()]!.min_amount).filter((n): n is number => n !== null);
  const maximums = rows.map((m) => m.currencies[currency.toLowerCase()]!.max_amount).filter((n): n is number => n !== null);
  return { min: minimums.length ? Math.min(...minimums) / factor : null, max: maximums.length ? Math.max(...maximums) / factor : null };
}

/** Bank checkout is real only in the country served by that provider method. */
export function bankMethodAllowed(method: WhopMethod, country: string): boolean {
  const methodCountry: Record<string, string> = { us_bank_account: "US", ng_bank_transfer: "NG", gb_bank_transfer: "GB" };
  const required = methodCountry[method.type];
  return !required || required === country.toUpperCase();
}
