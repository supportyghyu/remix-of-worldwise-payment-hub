import { createFileRoute, notFound } from "@tanstack/react-router";
import { COUNTRIES } from "@/lib/payments";
import { BANK_LIVE, siteGroup } from "@/lib/site";
import { GroupView, SiteMissing, WIDE } from "@/components/site-chrome";

export const Route = createFileRoute("/$group/")({
  loader: ({ params }) => {
    const group = siteGroup(params.group);
    if (!group) throw notFound();
    return { label: group.label, title: group.title, intro: group.intro };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.label} — Livra Payment` : "Page not found — Livra Payment";
    const description = loaderData?.intro ?? "This page is not available.";
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, ...(loaderData ? [] : [{ name: "robots", content: "noindex" }])] };
  },
  errorComponent: SiteMissing,
  notFoundComponent: SiteMissing,
  component: GroupPage,
});

const WALLET = /Pesa|MoMo|Money|Cash|Kwacha|Opay/;

function GroupPage() {
  const group = siteGroup(Route.useParams().group);
  if (!group) return <SiteMissing />;
  return (
    <GroupView group={group}>
      {group.id === "coverage" && (
        <section className={`${WIDE} pt-12`}>
          <h2 className="text-xl font-semibold">Countries and currencies</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {COUNTRIES.map((c) => {
              const wallets = c.methods.filter((m) => WALLET.test(m));
              return (
                <div key={c.code} className="rounded-3xl border border-border bg-card p-5">
                  <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">{c.name}</h3><span className="rounded-full bg-secondary px-2 py-0.5 text-xs">{c.currency}</span></div>
                  <ul className="mt-3 flex flex-wrap gap-1.5 text-xs text-secondary-foreground">
                    <li className="rounded-full bg-muted px-2.5 py-1">Card</li>
                    <li className="rounded-full bg-muted px-2.5 py-1">Crypto</li>
                    {wallets.map((m) => <li key={m} className="rounded-full bg-muted px-2.5 py-1">{m}</li>)}
                    <li className="rounded-full bg-muted px-2.5 py-1">{BANK_LIVE.includes(c.code) ? "Bank" : "Bank · coming soon"}</li>
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </GroupView>
  );
}
