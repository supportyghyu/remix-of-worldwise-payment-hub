import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { CONTACT_EMAIL, CONTACT_PHONE, SITE, type SiteGroup, type SitePage } from "@/lib/site";
import { ControllerPhoto, ForecourtDiagram } from "@/components/forecourt";
import cardAsset from "@/assets/livra-business-card.jpg.asset.json";
import stackAsset from "@/assets/livra-card-stack.jpg.asset.json";
import posAsset from "@/assets/livra-pos-terminal.jpg.asset.json";
import terminalAsset from "@/assets/livra-counter-terminal.jpg.asset.json";

/** Page gutter shared by every public page: full width with breathing room that grows with the screen. */
export const WIDE = "w-full px-4 sm:px-6 lg:px-10 2xl:px-16";
const cta = "inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground";

/** The one sign-up button used across the public site (same look as the home page opening button). */
export function SignupButton({ children = "Open free account", className = "", onClick }: { children?: ReactNode; className?: string; onClick?: () => void }) {
  return (
    <Link to="/auth" search={{ mode: "signup" }} {...(onClick ? { onClick } : {})} className={`btn-shine inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground ${className}`}>
      {children} <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-ink-foreground"><ArrowRight className="h-3.5 w-3.5" /></span>
    </Link>
  );
}

export function CardPhoto({ className = "", eager = false }: { className?: string; eager?: boolean }) {
  return <img src={cardAsset.url} alt="Black Livra business card" width={1200} height={800} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} className={`h-auto w-full mix-blend-multiply ${className}`} />;
}

export function CardStackPhoto({ className = "" }: { className?: string }) {
  return <img src={stackAsset.url} alt="Three Livra business cards in dark, gold and blue" width={1024} height={1024} loading="eager" fetchPriority="high" className={`h-auto w-full mix-blend-multiply ${className}`} />;
}

export function TerminalPhoto({ className = "", eager = false }: { className?: string; eager?: boolean }) {
  return <img src={terminalAsset.url} alt="Livra counter terminal showing a new sale, with a customer display beside it" width={1472} height={1104} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} className={`h-auto w-full mix-blend-multiply ${className}`} />;
}

export function PosPhoto({ className = "" }: { className?: string }) {
  return <img src={posAsset.url} alt="Livra POS machine showing a payment screen" width={900} height={1125} loading="lazy" className={`h-auto w-full mix-blend-multiply ${className}`} />;
}

function PageLink({ group, page, className, onClick, children }: { group: string; page: SitePage; className?: string; onClick?: () => void; children: ReactNode }) {
  if (page.href) return <Link to={page.href} className={className} onClick={onClick}>{children}</Link>;
  return <Link to="/$group/$slug" params={{ group, slug: page.slug }} className={className} onClick={onClick}>{children}</Link>;
}

function Soon() {
  return <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">Coming soon</span>;
}

export function SiteHeader() {
  const [open, setOpen] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const close = () => { setOpen(null); setMenu(false); };
  const stay = () => { if (timer.current) clearTimeout(timer.current); timer.current = null; };
  const leave = () => { stay(); timer.current = setTimeout(() => setOpen(null), 160); };

  useEffect(() => {
    const away = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(null); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); setMenu(false); } };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", key); stay(); };
  }, []);

  const items = (g: SiteGroup, grid: string) => (
    <ul className={`grid gap-1 ${grid}`}>
      {g.pages.map((p) => (
        <li key={p.slug}>
          <PageLink group={g.id} page={p} onClick={close} className="block h-full rounded-2xl px-3 py-2.5 hover:bg-card/80">
            <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">{p.title}{p.soon && <Soon />}</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">{p.short}</span>
          </PageLink>
        </li>
      ))}
    </ul>
  );
  const all = (g: SiteGroup) => (
    <Link to="/$group" params={{ group: g.id }} onClick={close} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
      All {g.label.toLowerCase()} <ArrowRight className="h-3.5 w-3.5" />
    </Link>
  );
  const active = SITE.find((g) => g.id === open);

  return (
    <header ref={ref} className="relative z-40">
      <div className="flex items-center justify-between gap-4 p-5 sm:px-8">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex" onPointerLeave={leave}>
          {SITE.map((g) => (
            <button key={g.id} type="button" aria-expanded={open === g.id} aria-controls="site-menu"
              onPointerEnter={(e) => { if (e.pointerType === "mouse") { stay(); setOpen(g.id); } }}
              onFocus={() => { stay(); setOpen(g.id); }}
              onClick={() => { stay(); setOpen(g.id); }}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium ${open === g.id ? "bg-card/80 text-primary" : "text-secondary-foreground hover:bg-card/60"}`}>
              {g.label} <ChevronDown className={`h-4 w-4 transition-transform ${open === g.id ? "rotate-180" : ""}`} />
            </button>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link to="/auth" className="hidden rounded-full px-4 py-2 text-sm font-medium sm:inline">Sign in</Link>
          <SignupButton className="max-[419px]:hidden">Get started</SignupButton>
          <button type="button" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} onClick={() => { setMenu(!menu); setOpen(null); }}
            className="grid h-10 w-10 place-items-center rounded-full bg-card/70 lg:hidden">
            {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {active && !menu && (
        <div id="site-menu" onPointerEnter={stay} onPointerLeave={leave} className="absolute inset-x-0 top-full z-50 -mt-3 hidden px-3 pt-1 sm:px-6 lg:block">
          <div className="grid grid-cols-[minmax(0,15rem)_minmax(0,1fr)] gap-6 rounded-[1.75rem] border border-card/70 bg-popover/75 p-5 shadow-soft backdrop-blur-2xl">
            <div className="flex flex-col justify-between gap-4 rounded-2xl bg-hero p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">{active.label}</p>
                <p className="mt-2 text-lg font-semibold leading-snug">{active.title}</p>
                <p className="mt-2 text-xs text-secondary-foreground">{active.intro}</p>
              </div>
              {all(active)}
            </div>
            {items(active, "content-start grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4")}
          </div>
        </div>
      )}
      {menu && (
        <nav aria-label="Mobile" className="max-h-[calc(100dvh-6rem)] overflow-y-auto px-5 pb-5 sm:px-8 lg:hidden">
          {SITE.map((g) => (
            <div key={g.id} className="border-b border-foreground/10">
              <button type="button" aria-expanded={open === g.id} onClick={() => setOpen(open === g.id ? null : g.id)} className="flex w-full items-center justify-between py-3.5 text-left text-base font-semibold">
                {g.label} <ChevronDown className={`h-5 w-5 transition-transform ${open === g.id ? "rotate-180" : ""}`} />
              </button>
              {open === g.id && <div className="pb-3">{items(g, "sm:grid-cols-2")}<div className="px-3 pt-2">{all(g)}</div></div>}
            </div>
          ))}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link to="/auth" onClick={close} className="rounded-full bg-card/70 px-4 py-3 text-center text-sm font-semibold">Sign in</Link>
            <SignupButton onClick={close}>Get started</SignupButton>
          </div>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  const head = "text-sm font-semibold text-ink-foreground";
  const link = "text-sm text-ink-foreground/65 transition-colors hover:text-accent";
  return (
    <footer className="relative mt-16 overflow-hidden bg-ink text-ink-foreground">
      <div aria-hidden className="pointer-events-none absolute -left-32 -top-40 h-112 w-112 rounded-full bg-primary/35 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-48 right-0 h-112 w-112 rounded-full bg-primary/25 blur-3xl" />
      <div className={`${WIDE} relative grid gap-12 py-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,4fr)] lg:py-20`}>
        <div className="min-w-0">
          <Logo framed />
          <p className="mt-5 max-w-xs text-sm text-ink-foreground/65">One account for online payments, POS machines, payouts and business cards across Africa and the world.</p>
          <p className={`${head} mt-8`}>Contact</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className={`${link} mt-3 block break-all`}>{CONTACT_EMAIL}</a>
          <a href={`tel:${CONTACT_PHONE}`} className={`${link} mt-2 block`}>{CONTACT_PHONE}</a>
          <SignupButton className="mt-7" />
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 xl:grid-cols-5">
          {SITE.map((g) => (
            <nav key={g.id} aria-label={g.label}>
              <Link to="/$group" params={{ group: g.id }} className={head}>{g.label}</Link>
              <ul className="mt-5 space-y-3">
                {g.pages.map((p) => <li key={p.slug}><PageLink group={g.id} page={p} className={link}>{p.title}</PageLink></li>)}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="relative border-t border-ink-foreground/10">
        <div className={`${WIDE} flex flex-wrap items-center justify-between gap-3 py-6 text-xs text-ink-foreground/60`}>
          <span>Copyright {new Date().getFullYear()} Livra Payment. All rights reserved.</span>
          <span className="flex gap-5"><Link to="/auth" className="hover:text-accent">Sign in</Link><Link to="/auth" search={{ mode: "signup" }} className="hover:text-accent">Open account</Link></span>
        </div>
      </div>
    </footer>
  );
}

/** Every public page: the menu sits inside the rounded gradient holder, with the page's opening section (hero) under it. */
export function SiteShell({ hero, children }: { hero?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
      <div className={`${WIDE} pt-4`}>
        <div className="bg-hero relative rounded-[2rem]">
          <SiteHeader />
          {hero && <div className="relative overflow-hidden rounded-b-[2rem] px-5 pb-6 sm:px-8 sm:pb-8 lg:px-14 lg:pb-12">{hero}</div>}
        </div>
      </div>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function SiteMissing() {
  return (
    <SiteShell>
      <div className={`${WIDE} py-24 text-center`}>
        <h1 className="text-3xl font-bold">Page not found</h1>
        <p className="mt-2 text-muted-foreground">This page does not exist or has moved.</p>
        <Link to="/" className={`${cta} mt-6`}>Go home</Link>
      </div>
    </SiteShell>
  );
}

export function PageCards({ group, skip }: { group: SiteGroup; skip?: string }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {group.pages.filter((p) => p.slug !== skip).map((p) => (
        <PageLink key={p.slug} group={group.id} page={p} className="group rounded-3xl border border-border bg-card p-5 transition-colors hover:border-primary">
          <span className="flex flex-wrap items-center gap-2 font-semibold">{p.title}{p.soon && <Soon />}</span>
          <span className="mt-1 block text-sm text-muted-foreground">{p.short}</span>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">Learn more <ArrowRight className="h-3.5 w-3.5" /></span>
        </PageLink>
      ))}
    </div>
  );
}

export function GroupView({ group, children }: { group: SiteGroup; children?: ReactNode }) {
  return (
    <SiteShell hero={
        <div className="pt-6 lg:pt-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">{group.label}</p>
          <h1 className="mt-3 max-w-4xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{group.title}</h1>
          <p className="mt-4 max-w-2xl text-base text-secondary-foreground">{group.intro}</p>
          <SignupButton className="mt-7" />
        </div>
      }>
      <section className={`${WIDE} pt-10`}><PageCards group={group} /></section>
      {children}
    </SiteShell>
  );
}

export function PageView({ group, page }: { group: SiteGroup; page: SitePage }) {
  const contact = page.slug === "contact";
  return (
    <SiteShell hero={
        <div className={`grid items-center gap-8 pt-6 lg:pt-10 ${page.image ? "lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" : ""}`}>
          <div className="min-w-0">
            <Link to="/$group" params={{ group: group.id }} className="text-xs font-semibold uppercase tracking-widest text-primary">{group.label}</Link>
            <h1 className="mt-3 flex flex-wrap items-center gap-3 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{page.title}{page.soon && <Soon />}</h1>
            <p className="mt-4 max-w-2xl text-base text-secondary-foreground">{page.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              {contact
                ? <><a href={`mailto:${CONTACT_EMAIL}`} className={cta}>Email us <ArrowRight className="h-4 w-4" /></a><a href={`tel:${CONTACT_PHONE}`} className="rounded-full bg-card/70 px-5 py-3 text-sm font-medium">Call {CONTACT_PHONE}</a></>
                : <SignupButton />}
              {!contact && <Link to="/$group/$slug" params={{ group: "company", slug: "contact" }} className="rounded-full bg-card/70 px-5 py-3 text-sm font-medium">Talk to us</Link>}
            </div>
          </div>
          {page.image === "card" && <CardPhoto eager className="mx-auto max-w-xl" />}
          {page.image === "pos" && <PosPhoto className="mx-auto max-w-xs" />}
          {page.image === "controller" && <ControllerPhoto eager className="mx-auto max-w-xs" />}
          {page.image === "terminal" && <TerminalPhoto eager className="mx-auto max-w-2xl" />}
        </div>
      }>

      {page.stats && (
        <section className={`${WIDE} pt-10`}>
          <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {page.stats.map(([value, label]) => (
              <div key={label} className="rounded-3xl bg-ink p-6 text-ink-foreground">
                <dd className="text-3xl font-bold text-accent sm:text-4xl">{value}</dd>
                <dt className="mt-1 text-sm text-ink-foreground/70">{label}</dt>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className={`${WIDE} pt-10`}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {page.points.map(([title, text]) => (
            <div key={title} className="rounded-3xl bg-secondary p-6">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-card text-primary"><Check className="h-4 w-4" /></span>
              <h2 className="mt-4 font-semibold">{title}</h2>
              <p className="mt-1 break-words text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {page.diagram === "forecourt" && <section className={`${WIDE} pt-12`}><ForecourtDiagram /></section>}

      {page.sectors && (
        <section className={`${WIDE} pt-12`}>
          <div className="grid items-center gap-8 rounded-[2rem] border border-border bg-card p-6 sm:p-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div className="min-w-0">
              <h2 className="text-2xl font-semibold">Built for your kind of business</h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {page.sectors.map(([title, text]) => (
                  <li key={title} className="rounded-2xl bg-secondary p-4">
                    <p className="font-semibold">{title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0 text-center">
              <PosPhoto className="mx-auto max-w-[15rem]" />
              <p className="mt-3 text-sm font-semibold">Handheld POS machine</p>
              <p className="text-sm text-muted-foreground">Carry it to the customer and print receipts.</p>
            </div>
          </div>
        </section>
      )}

      {page.steps && (
        <section className={`${WIDE} pt-10`}>
          <div className="rounded-[2rem] bg-ink p-6 text-ink-foreground sm:p-10">
            <h2 className="text-2xl font-semibold">How it works</h2>
            <ol className={`mt-6 grid gap-4 md:grid-cols-3 ${page.steps.length > 3 ? "xl:grid-cols-5" : ""}`}>
              {page.steps.map((s, i) => (
                <li key={s} className="rounded-2xl bg-card/10 p-5">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-sm font-bold text-accent-foreground">{i + 1}</span>
                  <p className="mt-3 text-sm">{s}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className={`${WIDE} pt-12`}>
        <h2 className="mb-4 text-xl font-semibold">More in {group.label.toLowerCase()}</h2>
        <PageCards group={group} skip={page.slug} />
      </section>
    </SiteShell>
  );
}
