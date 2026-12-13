import { fmt } from "@/lib/payments";

/** Keeps the original local price visible beside the exact Whop charge. */
export function ConversionNotice({ amount, currency, chargeAmount, chargeCurrency }: { amount: number; currency: string; chargeAmount: number; chargeCurrency: string }) {
  if (currency.toUpperCase() === chargeCurrency.toUpperCase()) return null;
  return <p className="rounded-[8px] bg-secondary px-3 py-2 text-sm text-secondary-foreground" role="note">
    Original amount: <strong>{fmt(amount, currency)}</strong>. This payment is charged as <strong>{fmt(chargeAmount, chargeCurrency)} {chargeCurrency}</strong>.
  </p>;
}
