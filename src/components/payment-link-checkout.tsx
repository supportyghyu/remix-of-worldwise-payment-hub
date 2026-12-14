import { lazy, Suspense, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { usePawaPay } from "@/lib/use-pawapay";
import { mobileChoices, uniqueNetworks } from "@/lib/payment-choices";
import { MethodGrid } from "./method-grid";
import { useWhopMethodCatalogue, useWhopMethods } from "@/lib/use-whop-methods";
import { bankMethodAllowed, CATEGORY_LABELS, methodAmountRange, whopCategory, type PaymentCategory } from "@/lib/whop-methods";
import { canonicalAmount, validatePayment, type PaymentOption } from "@/lib/pawapay";
import { checkMobileLink, payMobileLink } from "@/lib/mobile-links.functions";
import { fmt, linkMethods } from "@/lib/payments";
import { whopChargeQuote } from "@/lib/whop";
import { FormSkeleton, PaymentCheckoutSkeleton } from "./skeletons";
import { ConversionNotice } from "./conversion-notice";
const WhopCheckout = lazy(() => import("./whop-checkout"));
type Props = { slug: string; title: string; amount: number; currency: string; country?: string; methods?: string[]; payLabel: string; onDone: (o: { state: "paid" | "pending"; reference: string }) => void; onReference: (id: string) => void };
const input = "mt-1 h-11 w-full rounded-[6px] border border-input bg-background px-3 text-sm outline-hidden focus:border-primary";

export function PaymentLinkCheckout(props: Props) {
  const { methods: savedMethods, ...checkoutProps } = props;
  const catalogue = usePawaPay();
  const quote = whopChargeQuote(props.amount, props.currency);
  const whop = useWhopMethods(quote.currency, quote.amount);
  const methodCatalogue = useWhopMethodCatalogue(quote.currency);
  const networks = uniqueNetworks(mobileChoices(catalogue.data?.deposits ?? [], props.currency));
  const methods = whop.data ?? [];
  const accepted = new Set(linkMethods(savedMethods));
  const categories: PaymentCategory[] = [
    ...(accepted.has("Card") ? ["card" as const] : []),
    ...(accepted.has("Mobile money") && networks.length ? ["mobile" as const] : []),
    ...(accepted.has("Bank") ? ["bank" as const] : []),
    ...(accepted.has("Crypto") ? ["crypto" as const] : []),
  ];
  const [picked, setPicked] = useState<PaymentCategory | "">("");
  const [network, setNetwork] = useState("");
  const [locked, setLocked] = useState(false);
  const selected = categories.some((c) => c === picked) ? picked : categories[0] ?? "";
  const option = networks.find((o) => `${o.country}:${o.provider}` === network) ?? networks[0];
  const allowed = methods.filter((m) => whopCategory(m) === selected && (selected !== "bank" || bankMethodAllowed(m, props.country ?? ""))).map((m) => m.type);
  const bankAvailable = allowed.length > 0;
  const range = selected && selected !== "mobile" ? methodAmountRange(methodCatalogue.data ?? [], selected, quote.currency) : { min: null, max: null };
  const unavailable = selected && range.min !== null && quote.amount < range.min
    ? `${CATEGORY_LABELS[selected]} starts at ${fmt(range.min, quote.currency)} ${quote.currency} for this payment. This link is below the provider minimum; choose another method or ask the business to update the amount.`
    : selected && range.max !== null && quote.amount > range.max
      ? `${CATEGORY_LABELS[selected]} is available up to ${fmt(range.max, quote.currency)} for this payment. Choose another method or ask the business to update the amount.`
      : "This payment method is not available for this currency and amount. Choose another method.";

  if (!categories.length) return <p role="status" className="rounded-[8px] bg-muted p-4 text-sm text-muted-foreground">No real payment method is enabled for this link's currency. Ask the business to enable Card, Bank or Crypto.</p>;
  return <div className="space-y-5">
    <MethodGrid compact label="Payment category" value={selected} onChange={(id) => { const c = categories.find((c) => c === id); if (c && !locked) setPicked(c); }} disabled={locked} tiles={categories.map((c) => ({ id: c, label: CATEGORY_LABELS[c], hint: c === "card" ? "Card & supported wallets" : c === "mobile" ? "Available networks" : c === "bank" && !bankAvailable ? "Coming soon in this country" : `Available in ${quote.currency}`, icon: c }))} />
    {whop.isError && <p role="alert" className="text-xs text-destructive">Payment methods could not be loaded. <button type="button" className="underline" onClick={() => void whop.refetch()}>Try again</button></p>}
    {catalogue.isError && <p role="alert" className="text-xs text-destructive">Mobile-money networks could not be loaded. <button type="button" className="underline" onClick={() => void catalogue.refetch()}>Try again</button></p>}
    {selected !== "mobile" && <ConversionNotice amount={props.amount} currency={props.currency} chargeAmount={quote.amount} chargeCurrency={quote.currency} />}
    {selected === "bank" && !bankAvailable ? <div role="status" className="rounded-[8px] border border-border bg-card p-5 text-center"><h2 className="font-semibold">Bank payments are coming soon</h2><p className="mt-1 text-sm text-muted-foreground">Bank checkout is not available for this business's country yet. Choose Card, Mobile money or Crypto.</p></div>
      : selected === "mobile" && option ? <section className="space-y-4" aria-label="Mobile money methods"><h2 className="text-sm font-semibold">Choose your network</h2><MethodGrid compact label="Mobile money network" value={`${option.country}:${option.provider}`} disabled={locked} onChange={(id) => { if (!locked) setNetwork(id); }} tiles={networks.map((o) => ({ id: `${o.country}:${o.provider}`, label: o.name, hint: o.countryName, logo: o.logo || undefined, icon: "mobile" }))} /><MobileLinkCheckout key={`${option.country}:${option.provider}`} {...props} option={option} onAttempt={setLocked} /></section>
      : allowed.length ? <Suspense fallback={<PaymentCheckoutSkeleton wallets={selected === "card"} />}><WhopCheckout key={`${props.slug}:${quote.currency}:${selected}`} {...checkoutProps} amount={quote.amount} currency={quote.currency} payLabel={`Pay ${fmt(quote.amount, quote.currency)}`} method={selected} allowedMethods={allowed} onAttempt={setLocked} /></Suspense>
      : catalogue.isLoading || whop.isLoading ? <FormSkeleton /> : whop.isError ? null : <p role="status" className="rounded-[8px] bg-muted p-4 text-sm text-muted-foreground">{unavailable}</p>}
  </div>;
}

function MobileLinkCheckout({ option, onAttempt, ...props }: Props & { option: PaymentOption; onAttempt: (active: boolean) => void }) {
  const start = useServerFn(payMobileLink), check = useServerFn(checkMobileLink);
  const [draft, setDraft] = useState<{ id: string; phone: string; code: string } | null>(null);
  const [active, setActive] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const status = useQuery({ queryKey: ["mobile-link", props.slug, active], enabled: !!active, retry: false,
    queryFn: async () => { const r = await check({ data: { slug: props.slug, id: active } }); if (r.state === "paid") props.onDone({ state: "paid", reference: r.reference }); return r; },
    refetchInterval: (q) => q.state.data?.state === "pending" || !q.state.data ? 10000 : false,
  });
  async function pay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError("");
    const f = new FormData(e.currentTarget);
    try {
      const next = draft ?? { id: crypto.randomUUID(), phone: validatePayment(option, canonicalAmount(String(props.amount)), String(f.get("phone") ?? "")), code: String(f.get("code") ?? "") };
      setDraft(next); setBusy(true); onAttempt(true);
      await start({ data: { slug: props.slug, confirmed: true, id: next.id, country: option.country, provider: option.provider, currency: props.currency, amount: String(props.amount), phone: next.phone, ...(next.code ? { preAuthorisationCode: next.code } : {}) } });
      setActive(next.id);
      props.onReference(next.id);
    } catch (e) { setError(e instanceof Error ? e.message : "Mobile-money payment failed"); }
    finally { setBusy(false); }
  }
  return <form className="space-y-4" onSubmit={pay}>
    <div className="flex items-center gap-3 rounded-lg bg-muted p-3">{option.logo && <img src={option.logo} alt="" className="h-8 w-16 object-contain" />}<div><p className="text-sm font-semibold">{option.name}</p><p className="text-xs text-muted-foreground">{option.countryName} · {props.currency}</p></div></div>
    <label className="block text-sm font-medium">Mobile number<input name="phone" type="tel" required disabled={!!draft} placeholder={`Full number starting with ${option.prefix}`} className={input} /></label>
    {option.authType === "PREAUTH" && <label className="block text-sm font-medium">Pre-authorisation code<input name="code" required disabled={!!draft} className={input} /></label>}
    {!active && <label className="flex items-start gap-2 text-sm"><input type="checkbox" required className="mt-1" />I approve this {props.amount} {props.currency} mobile-money payment.</label>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {active ? <div className="space-y-3 rounded-lg bg-muted p-4"><p className="text-sm">{status.data?.state === "failed" ? status.data.message : "Approve the payment on your phone. We will confirm it as soon as it is approved."}</p><p className="break-all font-mono text-xs">Reference: {active}</p>{status.isError && <p role="alert" className="text-sm text-destructive">{status.error instanceof Error ? status.error.message : "Unable to check payment"}</p>}<button type="button" onClick={() => void status.refetch()} disabled={status.isFetching} className="text-sm font-semibold text-primary">{status.isFetching ? "Checking…" : "Check payment status"}</button></div>
      : <button disabled={busy} className="h-12 w-full rounded-lg bg-primary font-semibold text-primary-foreground disabled:opacity-60">{busy ? "Submitting…" : draft ? "Retry same mobile payment" : props.payLabel}</button>}
    <p className="text-xs text-muted-foreground">Do not start a second payment while this request is being confirmed.</p>
  </form>;
}
