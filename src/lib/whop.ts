import { z } from "zod";
import { convert } from "./payments";

/** Public Whop account id the payment fields are scoped to (not a secret). */
export const WHOP_ACCOUNT_ID = "biz_k2ByTZwELx3wJk";

/** Currencies Whop can charge a custom amount in. */
// Only currencies accepted by this account's live external-checkout catalogue.
// Others keep their local display price and use the shared USD quote instead.
export const WHOP_CURRENCIES = new Set("usd sgd inr aud brl cad dkk eur nok gbp sek chf hkd huf jpy mxn myr pln czk nzd aed cop ron thb bgn idr dop php try krw twd vnd pkr clp uyu ars zar dzd mad kes all xcd amd bsd bob bam khr crc xof egp etb gmd gtq gyd ils jmd mop mga mur mdl mnt nad ngn mkd pyg pen qar rwf sar rsd lkr tzs ttd uzs cny kzt awg hnl".split(" "));

export const canChargeIn = (currency: string) => WHOP_CURRENCIES.has(currency.toLowerCase());

function rounded(amount: number, currency: string): number {
  const digits = new Intl.NumberFormat("en", { style: "currency", currency: currency.toUpperCase() }).resolvedOptions().maximumFractionDigits ?? 2;
  return Number(amount.toFixed(digits));
}

/** The exact amount Whop must charge. Unsupported local currencies keep their
 * displayed price but are charged at the app's shared USD conversion rate. */
export function whopChargeQuote(amount: number, currency: string): { amount: number; currency: string; converted: boolean } {
  const original = currency.toUpperCase();
  if (canChargeIn(original)) return { amount: rounded(amount, original), currency: original, converted: false };
  return { amount: rounded(convert(amount, original, "USD"), "USD"), currency: "USD", converted: true };
}

/** Amount in the currency's smallest unit, as the wallet sheet and card fields expect it. */
export function minorUnits(amount: number, currency: string): number {
  const digits = new Intl.NumberFormat("en", { style: "currency", currency: currency.toUpperCase() }).resolvedOptions().maximumFractionDigits ?? 2;
  return Math.round(amount * 10 ** digits);
}

const METHOD_LABELS: Record<string, string> = { apple_pay: "Apple Pay", google_pay: "Google Pay", card: "Card", paypal: "PayPal" };
export const whopMethodLabel = (type: string | null | undefined) => (type ? METHOD_LABELS[type] ?? "Card" : "Card");

/** A real card belongs to a business when its Whop name ends with that business's tag. */
const tag = (uid: string) => ` · LV-${uid}`;
export const whopCardName = (label: string, uid: string, requestKey?: string) => `${label.trim().slice(0, 40)}${requestKey ? ` · R-${requestKey.slice(0, 8)}` : ""}${tag(uid)}`;
export const ownsWhopCard = (name: string | null | undefined, uid: string) => !!uid && !!name && name.endsWith(tag(uid));
export const whopCardLabel = (name: string | null | undefined) => (name ?? "").replace(/ · LV-.*$/, "").replace(/ · R-.*$/, "");

/** loaded is the card's spend limit; the first CARD_BASE dollars come from the platform, not the user. */
export type CardMoney = { loaded: number; spent: number; canceled: boolean; frozen?: boolean };
const cents = (n: number) => Math.round(n * 100) / 100;

/** What a card still holds: the money loaded on it minus what it has spent. */
export const cardBalance = (c: CardMoney) => (c.canceled ? 0 : Math.max(0, cents(c.loaded - c.spent)));

/** USD a business can still load on cards: what buyers paid it, minus money sitting on or spent by its cards. */
export function availableForCards(paidUsd: number, cards: CardMoney[]): number {
  const committed = cards.reduce((sum, c) => sum + (c.canceled ? Math.max(0, c.spent - CARD_BASE) : Math.max(0, Math.max(c.loaded, c.spent) - CARD_BASE)), 0);
  return Math.max(0, cents(paidUsd - committed));
}

export const MIN_CARD_LOAD = 1;
/** Whop's minimum spend limit, covered by the platform so every card can start active with no user funds. */
export const CARD_BASE = 1;

/** Why a top up or pull out is refused, or null when it may go ahead. */
export function cardFundingError(direction: "topup" | "pullout", amount: number, card: CardMoney, available: number): string | null {
  if (!(amount > 0) || Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-6) return "Enter a positive amount with at most two decimal places";
  if (card.canceled) return "This card is cancelled";
  if (direction === "topup") return amount > available ? "Not enough funds in your balance" : null;
  if (amount > cardBalance(card)) return "Not enough funds on this card";
  if (cents(card.loaded - amount) < MIN_CARD_LOAD) return `At least $${MIN_CARD_LOAD} must stay on the card. Cancel the card to release everything.`;
  return null;
}

export const slugSchema = z.string().regex(/^[a-z0-9]{4,32}$/);
export const chargeInput = z.object({
  slug: slugSchema,
  token: z.string().regex(/^ctok_[A-Za-z0-9_]{6,80}$/),
  email: z.string().trim().email().max(120).optional(),
  amount: z.number().positive().max(100000).optional(),
  currency: z.string().length(3).refine(canChargeIn, "This currency is not accepted for this payment").optional(),
});
export const paymentIdSchema = z.string().regex(/^pay_[A-Za-z0-9]{6,40}$/);
export const cardIdSchema = z.string().regex(/^icrd_[A-Za-z0-9]{6,40}$/);
const money = z.number().positive().max(100000);
export const issueCardInput = z.object({ label: z.string().trim().min(2).max(40), amount: z.number().nonnegative().max(100000).multipleOf(0.01), key: z.uuid() });
export const depositChargeInput = z.object({
  amount: money.multipleOf(0.01),
  currency: z.string().length(3).refine(canChargeIn, "This currency is not accepted for this payment"),
  token: chargeInput.shape.token,
  email: chargeInput.shape.email,
  originalAmount: z.number().positive().max(1_000_000_000_000).optional(),
  originalCurrency: z.string().length(3).optional(),
}).refine((v) => {
  if (v.originalAmount === undefined && v.originalCurrency === undefined) return true;
  if (v.originalAmount === undefined || v.originalCurrency === undefined) return false;
  const quote = whopChargeQuote(v.originalAmount, v.originalCurrency);
  return quote.amount === v.amount && quote.currency === v.currency.toUpperCase();
}, "The converted charge does not match the original amount");
export const fundCardInput = z.object({ id: cardIdSchema, direction: z.enum(["topup", "pullout"]), amount: money });
