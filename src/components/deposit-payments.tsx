import { lazy, Suspense, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useSearch } from "@tanstack/react-router";
import { COUNTRIES, CURRENCIES, fmt } from "@/lib/payments";
import { WHOP_CURRENCIES, paymentIdSchema, whopChargeQuote } from "@/lib/whop";
import { whopDepositState } from "@/lib/whop.functions";
import { PawaPayMoney } from "./pawapay-payments";
import { FormSkeleton } from "./skeletons";
import { MethodGrid } from "./method-grid";
import { useWhopMethodCatalogue, useWhopMethods } from "@/lib/use-whop-methods";
import { bankMethodAllowed, CATEGORY_LABELS, methodAmountRange, whopCategory, type PaymentCategory } from "@/lib/whop-methods";
import { ConversionNotice } from "./conversion-notice";
const WhopCheckout = lazy(() => import("./whop-checkout"));
const input = "mt-1 h-11 w-full rounded-[6px] border border-input bg-background px-3 text-sm outline-hidden focus:border-primary";
const CURRENCY_OPTIONS = [...new Set([...CURRENCIES, ...[...WHOP_CURRENCIES].map((c) => c.toUpperCase())])].sort();

export function DepositPayments({ country, verified }: { country: string; verified: boolean }) {
  const [method, setMethod] = useState<PaymentCategory>("mobile");
  const [currency, setCurrency] = useState(COUNTRIES.find((c) => c.code === country)?.currency ?? "USD");
  const [amount, setAmount] = useState("");
  const [checkout, setCheckout] = useState<{ amount: number; currency: string } | null>(null);
  const [result, setResult] = useState<{ state: string; reference: string } | null>(null);
  const [error, setError] = useState("");
  const originalAmount = Number(amount) > 0 ? Number(amount) : 1;
  const quote = whopChargeQuote(originalAmount, currency);
  const methods = useWhopMethods(quote.currency, quote.amount);
  const methodCatalogue = useWhopMethodCatalogue(quote.currency);
  const categories: PaymentCategory[] = ["card", "mobile", "bank", "crypto"];
  const selected = method;
  const allowed = (methods.data ?? []).filter((m) => whopCategory(m) === selected && (selected !== "bank" || bankMethodAllowed(m, country))).map((m) => m.type);
  const bankAvailable = allowed.length > 0;
  const range = methodAmountRange(methodCatalogue.data ?? [], selected, quote.currency);
  const unavailable = range.min !== null && quote.amount < range.min
    ? `${CATEGORY_LABELS[selected]} starts at ${fmt(range.min, quote.currency)}. Enter a larger amount or choose another method.`
    : range.max !== null && quote.amount > range.max
      ? `${CATEGORY_LABELS[selected]} is available up to ${fmt(range.max, quote.currency)}. Enter a smaller amount or choose another method.`
      : "Choose a method available for this currency and amount.";
  const charge = checkout ? whopChargeQuote(checkout.amount, checkout.currency) : null;
  const selector = <div className="mt-5"><p className="mb-3 text-sm font-semibold">Deposit payment method</p><MethodGrid compact label="Deposit payment method" value={selected} disabled={!!checkout || !!result} onChange={(v) => { if (!checkout && !result) setMethod(v as PaymentCategory); }} tiles={categories.map((c) => ({ id: c, label: CATEGORY_LABELS[c], hint: c === "mobile" ? "Available mobile networks" : c === "bank" && !bankAvailable ? "Coming soon in this country" : `Charged in ${quote.currency}`, icon: c }))} /></div>;
  const check = useServerFn(whopDepositState);
  const qc = useQueryClient();
  const search = useSearch({ from: "/_authenticated/dashboard" });
  const returned = paymentIdSchema.safeParse(search.payment).success ? search.payment : undefined;
  useEffect(() => {
    if (!returned) return;
    let live = true;
    setMethod("card");
    check({ data: { id: returned } }).then((r) => { if (live) { setResult(r); void qc.invalidateQueries({ queryKey: ["transactions"] }); void qc.invalidateQueries({ queryKey: ["real-cards"] }); } }).catch((e: unknown) => { if (live) setError(e instanceof Error ? e.message : "Unable to confirm deposit"); });
    return () => { live = false; };
  }, [returned, check, qc]);
  return <div className="space-y-4">
    {selected === "mobile" ? <PawaPayMoney kind="payin" country={country} verified={verified} top={selector} /> : <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"><section className="min-w-0 rounded-xl bg-card p-5">
      <h2 className="font-semibold">Deposit money</h2>
      {selector}
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
      {selected === "bank" && !bankAvailable ? <div role="status" className="mt-5 rounded-[8px] border border-border p-5 text-center"><h3 className="font-semibold">Bank deposits are coming soon</h3><p className="mt-1 text-sm text-muted-foreground">Bank checkout is not available in {COUNTRIES.find((c) => c.code === country)?.name ?? "this country"} yet. Choose Card, Mobile money or Crypto.</p></div>
      : result ? <div className="mt-5 space-y-3"><h3 className="text-lg font-semibold">{result.state === "paid" ? "Deposit confirmed by Whop" : result.state === "failed" ? "Deposit failed" : "Deposit is being confirmed"}</h3><p className="break-all font-mono text-xs">Reference: {result.reference}</p>{result.state === "pending" && <button className="text-sm text-primary" onClick={() => check({ data: { id: result.reference } }).then((r) => { setResult(r); void qc.invalidateQueries({ queryKey: ["transactions"] }); void qc.invalidateQueries({ queryKey: ["real-cards"] }); }).catch((e: Error) => setError(e.message))}>Check deposit status</button>}<p className="text-sm text-muted-foreground">Only payments confirmed by Whop appear in your transactions and balance.</p></div>
      : checkout && charge ? <div className="mt-5 space-y-4"><ConversionNotice amount={checkout.amount} currency={checkout.currency} chargeAmount={charge.amount} chargeCurrency={charge.currency} /><p className="text-xl font-semibold">{fmt(charge.amount, charge.currency)}</p><Suspense fallback={<FormSkeleton />}><WhopCheckout key={selected} method={selected} allowedMethods={allowed} target="deposit" title="Wallet deposit" amount={charge.amount} currency={charge.currency} originalAmount={checkout.amount} originalCurrency={checkout.currency} payLabel={`Deposit ${fmt(charge.amount, charge.currency)}`} onDone={(r) => { setResult(r); void qc.invalidateQueries({ queryKey: ["transactions"] }); void qc.invalidateQueries({ queryKey: ["real-cards"] }); }} /></Suspense></div>
      : <form className="mt-5 space-y-4" onSubmit={(e) => { e.preventDefault(); if (!(Number(amount) > 0)) { setError("Enter a positive deposit amount"); return; } if (methods.isLoading) { setError("Payment methods are loading. Please try again."); return; } if (!allowed.length) { setError(methods.isError ? "Payment methods could not be loaded. Check your connection and try again." : unavailable); return; } setError(""); setCheckout({ amount: Number(amount), currency }); }}>
        <label className="block text-sm font-medium">Deposit currency<select aria-label="Deposit currency" value={currency} onChange={(e) => setCurrency(e.target.value)} className={input}>{CURRENCY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
        <label className="block text-sm font-medium">Deposit amount<input type="number" min="0.01" step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} className={input} /></label>
        {quote.converted && <ConversionNotice amount={originalAmount} currency={currency} chargeAmount={quote.amount} chargeCurrency={quote.currency} />}
        <button className="h-11 w-full rounded-full bg-primary font-semibold text-primary-foreground">Continue to payment</button>
      </form>}
    </section><aside className="rounded-xl bg-card p-5"><h2 className="font-semibold">Secure deposit</h2><p className="mt-3 text-sm text-muted-foreground">Pay right here — you won't leave Livra Payment. Apple Pay and Google Pay work on devices that support them.</p><p className="mt-3 text-sm text-muted-foreground">Card and bank details are entered in secure fields and are never stored by Livra Payment.</p></aside></div>}
  </div>;
}
