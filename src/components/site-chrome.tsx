import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { CONTACT_EMAIL, CONTACT_PHONE, SITE, type SiteGroup, type SitePage } from "@/lib/site";
import cardAsset from "@/assets/livra-business-card.jpg.asset.json";
import posAsset from "@/assets/livra-pos-terminal.jpg.asset.json";

/** Page gutter shared by every public page: full width with breathing room that grows with the screen. */
export const WIDE = "w-full px-4 sm:px-6 lg:px-10 2xl:px-16";
const cta = "inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground";

export function CardPhoto({ className = "", eager = false }: { className?: string; eager?: boolean }) {
  return <img src={cardAsset.url} alt="Black Livra business card" width={1200} height={800} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} className={`h-auto w-full mix-blend-multiply ${className}`} />;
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
  const close = () => { setOpen(null); setMenu(false); };

  useEffect(() => {
    const away = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(null); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); setMenu(false); } };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", key); };
  }, []);

  const items = (g: SiteGroup) => (
    <ul className="grid gap-1">
      {g.pages.map((p) => (
        <li key={p.slug}>
          <PageLink group={g.id} page={p} onClick={close} className="block rounded-xl px-3 py-2 hover:bg-secondary">
            <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">{p.title}{p.soon && <Soon />}</span>
            <span className="block text-xs text-muted-foreground">{p.short}</span>
          </PageLink>
        </li>
      ))}
      <li>
        <Link to="/$group" params={{ group: g.id }} onClick={close} className="mt-1 flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-primary hover:bg-secondary">
          All {g.label.toLowerCase()} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </li>
    </ul>
  );

  return (
    <header ref={ref} className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className={`${WIDE} flex h-16 items-center justify-between gap-4`}>
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {SITE.map((g) => (
            <div key={g.id} className="relative">
              <button type="button" aria-expanded={open === g.id} aria-controls={`menu-${g.id}`} onClick={() => setOpen(open === g.id ? null : g.id)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium ${open === g.id ? "bg-secondary text-primary" : "text-secondary-foreground hover:bg-secondary"}`}>
                {g.label} <ChevronDown className={`h-4 w-4 transition-transform ${open === g.id ? "rotate-180" : ""}`} />
              </button>
              {open === g.id && (
                <div id={`menu-${g.id}`} className="absolute left-1/2 top-full z-50 mt-2 w-80 -translate-x-1/2 rounded-2xl border border-border bg-popover p-2 shadow-soft">
                  {items(g)}
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link to="/auth" className="hidden rounded-full px-4 py-2 text-sm font-medium sm:inline">Sign in</Link>
          <Link to="/auth" search={{ mode: "signup" }} className="hidden items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground min-[420px]:inline-flex">
            Get started <ArrowRight className="h-4 w-4" />
          </Link>
          <button type="button" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} onClick={() => { setMenu(!menu); setOpen(null); }}
            className="grid h-10 w-10 place-items-center rounded-full bg-secondary lg:hidden">
            {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {menu && (
        <nav aria-label="Mobile" className={`${WIDE} max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border pb-5 pt-2 lg:hidden`}>
          {SITE.map((g) => (
            <div key={g.id} className="border-b border-border">
              <button type="button" aria-expanded={open === g.id} onClick={() => setOpen(open === g.id ? null : g.id)} className="flex w-full items-center justify-between py-3.5 text-left text-base font-semibold">
                {g.label} <ChevronDown className={`h-5 w-5 transition-transform ${open === g.id ? "rotate-180" : ""}`} />
              </button>
              {open === g.id && <div className="pb-3">{items(g)}</div>}
            </div>
          ))}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link to="/auth" onClick={close} className="rounded-full bg-secondary px-4 py-3 text-center text-sm font-semibold">Sign in</Link>
            <Link to="/auth" search={{ mode: "signup" }} onClick={close} className="rounded-full bg-accent px-4 py-3 text-center text-sm font-semibold text-accent-foreground">Get started</Link>
          </div>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-ink text-ink-foreground">
      <div className={`${WIDE} grid gap-10 py-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,4fr)]`}>
        <div>
          <Logo framed />
          <p className="mt-4 max-w-xs text-sm opacity-70">One account for online payments, POS machines, payouts and business cards across Africa and the world.</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="mt-4 inline-block break-all text-sm font-medium text-accent">{CONTACT_EMAIL}</a>
          <a href={`tel:${CONTACT_PHONE}`} className="mt-2 block text-sm font-medium text-accent">{CONTACT_PHONE}</a>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 xl:grid-cols-5">
          {SITE.map((g) => (
            <nav key={g.id} aria-label={g.label}>
              <Link to="/$group" params={{ group: g.id }} className="text-sm font-semibold text-accent">{g.label}</Link>
              <ul className="mt-3 space-y-2 text-sm">
                {g.pages.map((p) => <li key={p.slug}><PageLink group={g.id} page={p} className="opacity-75 hover:opacity-100">{p.title}</PageLink></li>)}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className={`${WIDE} flex flex-wrap items-center justify-between gap-3 border-t border-ink-foreground/15 py-5 text-xs opacity-70`}>
        <span>© {new Date().getFullYear()} Livra Payment. All rights reserved.</span>
        <span className="flex gap-4"><Link to="/auth">Sign in</Link><Link to="/auth" search={{ mode: "signup" }}>Open account</Link></span>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
      <SiteHeader />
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
    <SiteShell>
      <section className={`${WIDE} pt-4`}>
        <div className="bg-hero rounded-[2rem] p-6 sm:p-10 lg:p-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">{group.label}</p>
          <h1 className="mt-3 max-w-4xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{group.title}</h1>
          <p className="mt-4 max-w-2xl text-base text-secondary-foreground">{group.intro}</p>
          <Link to="/auth" search={{ mode: "signup" }} className={`${cta} mt-7`}>Open free account <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
      <section className={`${WIDE} pt-10`}><PageCards group={group} /></section>
      {children}
    </SiteShell>
  );
}

export function PageView({ group, page }: { group: SiteGroup; page: SitePage }) {
  const contact = page.slug === "contact";
  return (
    <SiteShell>
      <section className={`${WIDE} pt-4`}>
        <div className={`bg-hero grid items-center gap-8 rounded-[2rem] p-6 sm:p-10 lg:p-14 ${page.image ? "lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" : ""}`}>
          <div className="min-w-0">
            <Link to="/$group" params={{ group: group.id }} className="text-xs font-semibold uppercase tracking-widest text-primary">{group.label}</Link>
            <h1 className="mt-3 flex flex-wrap items-center gap-3 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{page.title}{page.soon && <Soon />}</h1>
            <p className="mt-4 max-w-2xl text-base text-secondary-foreground">{page.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              {contact
                ? <><a href={`mailto:${CONTACT_EMAIL}`} className={cta}>Email us <ArrowRight className="h-4 w-4" /></a><a href={`tel:${CONTACT_PHONE}`} className="rounded-full bg-card/70 px-5 py-3 text-sm font-medium">Call {CONTACT_PHONE}</a></>
                : <Link to="/auth" search={{ mode: "signup" }} className={cta}>Open free account <ArrowRight className="h-4 w-4" /></Link>}
              {!contact && <Link to="/$group/$slug" params={{ group: "company", slug: "contact" }} className="rounded-full bg-card/70 px-5 py-3 text-sm font-medium">Talk to us</Link>}
            </div>
          </div>
          {page.image === "card" && <CardPhoto eager className="mx-auto max-w-xl" />}
          {page.image === "pos" && <PosPhoto className="mx-auto max-w-xs" />}
        </div>
      </section>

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

      {page.steps && (
        <section className={`${WIDE} pt-10`}>
          <div className="rounded-[2rem] bg-ink p-6 text-ink-foreground sm:p-10">
            <h2 className="text-2xl font-semibold">How it works</h2>
            <ol className="mt-6 grid gap-4 md:grid-cols-3">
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
