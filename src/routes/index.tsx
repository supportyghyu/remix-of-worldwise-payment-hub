import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight, Smartphone, CreditCard, Link2, Repeat, Send, Download, Globe2, ShieldCheck, Zap, Receipt, Wallet, Check,
} from "lucide-react";
import { COUNTRIES } from "@/lib/payments";
import { CardStackPhoto, PosPhoto, SiteShell, TerminalPhoto, WIDE } from "@/components/site-chrome";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Livra Payment — Global & African payment gateway" },
      { name: "description", content: "Accept pay-ins and send payouts with mobile money, cards, airtime, paybill, FX exchange, virtual cards and payment links in every African country and worldwide." },
      { property: "og:title", content: "Livra Payment — Global & African payment gateway" },
      { property: "og:description", content: "One API for mobile money, cards, airtime, paybill, payouts, virtual cards and payment links." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const SOLUTIONS = [
  { icon: Download, slug: "pay-ins", title: "Pay-ins", text: "Collect by card, mobile money, bank and crypto in one checkout." },
  { icon: Send, slug: "payouts", title: "Payouts", text: "Withdraw to mobile wallets and bank accounts once verified." },
  { icon: CreditCard, slug: "virtual-cards", title: "Business cards", text: "Issue Livra cards for online shopping, ads and subscriptions." },
  { icon: Link2, slug: "payment-links", title: "Payment links", text: "Share a link on WhatsApp or SMS and get paid in minutes." },
  { icon: Receipt, slug: "pos", title: "POS terminals", text: "Counter terminals and handheld machines for hospitals, pharmacies, shops and petrol stations." },
  { icon: Smartphone, slug: "utilities", title: "Airtime & bills", text: "Airtime, data, electricity, TV and water. Coming soon." },
];

function Home() {
  return (
    <SiteShell hero={
        <div>


          <div className="grid items-center gap-10 py-6 lg:grid-cols-[1.1fr_1fr] lg:py-12">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-card/70 px-3 py-1 text-xs font-medium text-secondary-foreground">
                <Globe2 className="h-3.5 w-3.5 text-primary" /> 54 African markets · 150+ global currencies
              </span>
              <h1 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
                Move money in Africa.<br /><span className="text-primary">Get paid worldwide.</span>
              </h1>
              <p className="mt-5 max-w-lg text-base text-secondary-foreground">
                One payment gateway for pay-ins, payouts, mobile money, cards, airtime, paybill, FX exchange, virtual cards and payment links.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/auth" search={{ mode: "signup" }} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground">
                  Open free account <span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-ink-foreground"><ArrowRight className="h-3.5 w-3.5" /></span>
                </Link>
                <Link to="/$group" params={{ group: "solutions" }} className="rounded-full bg-card/70 px-5 py-3 text-sm font-medium">See solutions</Link>
              </div>
              <div className="mt-6 flex flex-wrap gap-4 text-xs text-secondary-foreground">
                {["No setup fee", "Test pay-ins instantly", "KYC unlocks payouts"].map((t) => (
                  <span key={t} className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" />{t}</span>
                ))}
              </div>
            </div>

            <div className="relative grid min-w-0 grid-cols-2 gap-3">
              <CardStackPhoto className="col-span-2 mx-auto max-w-md" />
              <div className="rounded-3xl bg-card p-4 shadow-soft">
                <p className="text-xs text-muted-foreground">Today's pay-ins</p>
                <p className="mt-1 text-2xl font-bold">KES 1.2M</p>
                <div className="mt-3 flex h-12 items-end gap-1">
                  {[30, 50, 40, 70, 55, 90, 75].map((h, i) => (
                    <div key={i} className="flex-1 rounded-sm bg-primary/70" style={{ height: `${h}%` }} />
                  ))}
                </div>
              </div>
              <div className="rounded-3xl bg-ink p-4 text-ink-foreground">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-accent-foreground"><Smartphone className="h-4 w-4" /></span>
                <p className="mt-3 text-sm">M-Pesa payment received</p>
                <p className="text-xl font-semibold text-accent">+ KES 4,500</p>
              </div>
            </div>
          </div>
        </div>
      }>

      <section className={`${WIDE} py-20`}>
        <div className="grid gap-8 md:grid-cols-2">
          <h2 className="text-3xl font-semibold leading-tight sm:text-4xl">
            A global gateway built for <span className="text-primary">African</span> businesses and <span className="text-primary">global</span> ambitions.
          </h2>
          <p className="self-end text-muted-foreground">
            Everything in one Livra account: local rails in every country, international cards and wallets, and a dashboard that shows every shilling, naira and dollar in real time.
          </p>
        </div>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon={Wallet} label="Payment methods" value="120+" note="Mobile money, cards, bank, USSD" />
          <div className="rounded-3xl bg-accent p-6 text-accent-foreground">
            <Zap className="h-5 w-5" /><p className="mt-6 text-sm">Success rate</p><p className="text-4xl font-bold">98.6%</p><p className="text-sm">Smart routing across providers</p>
          </div>
          <div className="rounded-3xl bg-card-gradient p-6 text-primary-foreground">
            <Globe2 className="h-5 w-5" /><p className="mt-6 text-sm">Countries</p><p className="text-4xl font-bold">54+</p><p className="text-sm opacity-80">Plus 150 currencies worldwide</p>
          </div>
          <Stat icon={ShieldCheck} label="Settlement" value="T+0" note="Same-day payouts once verified" />
        </div>
      </section>

      <section id="solutions" className={`${WIDE}`}>
        <div className="grid gap-6 rounded-[2rem] bg-secondary p-6 sm:p-10 lg:grid-cols-[1fr_2.2fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Our solutions</p>
            <h2 className="mt-3 text-3xl font-semibold">Everything you need to <span className="text-primary">collect and pay</span>.</h2>
            <p className="mt-3 text-sm text-muted-foreground">From a single payment link to millions of payouts a month.</p>
            <Link to="/auth" search={{ mode: "signup" }} className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground">Create account <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SOLUTIONS.map((s) => (
              <Link key={s.title} to="/$group/$slug" params={{ group: "solutions", slug: s.slug }} className="rounded-3xl bg-card p-5 transition-shadow hover:shadow-soft">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-secondary text-primary"><s.icon className="h-5 w-5" /></span>
                <p className="mt-4 font-semibold">{s.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className={`${WIDE} pt-20`}>
        <div className="grid items-center gap-8 rounded-[2rem] border border-border bg-card p-6 sm:p-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div className="grid min-w-0 grid-cols-[minmax(0,3fr)_minmax(0,1fr)] items-end gap-3">
            <TerminalPhoto />
            <PosPhoto />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">In-person payments</p>
            <h2 className="mt-3 text-3xl font-semibold">Livra <span className="text-primary">POS terminals</span> for your counter.</h2>
            <p className="mt-3 max-w-xl text-muted-foreground">A clear counter terminal and a handheld POS machine for hospitals, pharmacies, retail shops, supermarkets, petrol stations and more. Every sale sits next to your online payments in one Livra account.</p>
            <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
              {["Hospitals and pharmacies", "Retail shops and supermarkets", "Petrol stations", "Tap, insert or scan to pay", "Printed receipts", "One balance for shop and online"].map((t) => <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-primary" />{t}</li>)}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/$group/$slug" params={{ group: "solutions", slug: "pos" }} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground">About POS terminals <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/$group/$slug" params={{ group: "solutions", slug: "petrol-stations" }} className="rounded-full bg-secondary px-5 py-3 text-sm font-medium">For petrol stations</Link>
            </div>
          </div>
        </div>
      </section>

      <section id="coverage" className={`${WIDE} py-20`}>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Local coverage</p>
        <h2 className="mt-3 text-3xl font-semibold">The right method in every country</h2>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COUNTRIES.map((c) => (
            <div key={c.code} className="rounded-3xl border border-border bg-card p-5">
              <div className="flex items-center justify-between"><p className="font-semibold">{c.name}</p><span className="rounded-full bg-secondary px-2 py-0.5 text-xs">{c.currency}</span></div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {c.methods.map((m) => <span key={m} className="rounded-full bg-muted px-2.5 py-1 text-xs text-secondary-foreground">{m}</span>)}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="developers" className={`${WIDE}`}>
        <div className="grid gap-6 rounded-[2rem] bg-ink p-6 text-ink-foreground sm:p-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">Developers</p>
            <h2 className="mt-3 text-3xl font-semibold">One API. Every rail.</h2>
            <p className="mt-3 text-sm opacity-70">Start collecting payments right away; verify to unlock payouts. Webhooks, refunds and reconciliation built in.</p>
            <ul className="mt-5 space-y-2 text-sm">
              {[[Receipt, "Instant receipts & webhooks"], [ShieldCheck, "Business verification before payouts"], [Repeat, "Automatic FX & settlement"]].map(([I, t]) => {
                const Icon = I as typeof Receipt;
                return <li key={t as string} className="flex items-center gap-2"><Icon className="h-4 w-4 text-accent" />{t as string}</li>;
              })}
            </ul>
            <Link to="/docs" className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground">Read the API docs <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <pre className="overflow-x-auto rounded-2xl bg-card/10 p-5 text-xs leading-relaxed">{`POST /v1/payins
{
  "amount": 4500,
  "currency": "KES",
  "method": "mpesa",
  "phone": "+254712345678",
  "reference": "ORDER-1029"
}

→ 200 { "status": "successful", "id": "TX9F3A2C1B" }`}</pre>
        </div>
      </section>

      <section className={`${WIDE} pt-16`}>
        <div className="bg-hero flex flex-col items-start justify-between gap-6 rounded-[2rem] p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold sm:text-3xl">Ready to accept payments <span className="text-primary">everywhere?</span></h2>
            <p className="mt-2 text-sm text-secondary-foreground">Start collecting payments today. Verify to unlock payouts and withdrawals.</p>
          </div>
          <Link to="/auth" search={{ mode: "signup" }} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground">Sign up free <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </SiteShell>
  );
}

function Stat({ icon: Icon, label, value, note }: { icon: typeof Wallet; label: string; value: string; note: string }) {
  return (
    <div className="rounded-3xl bg-secondary p-6">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-card text-primary"><Icon className="h-5 w-5" /></span>
      <p className="mt-4 text-sm">{label}</p><p className="text-4xl font-bold">{value}</p><p className="text-sm text-muted-foreground">{note}</p>
    </div>
  );
}

