import { createFileRoute, notFound } from "@tanstack/react-router";
import { sitePage } from "@/lib/site";
import { PageView, SiteMissing } from "@/components/site-chrome";

export const Route = createFileRoute("/$group/$slug")({
  loader: ({ params }) => {
    const found = sitePage(params.group, params.slug);
    if (!found) throw notFound();
    return { title: found.page.title, intro: found.page.intro };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.title} — Livra Payment` : "Page not found — Livra Payment";
    const description = loaderData?.intro ?? "This page is not available.";
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, ...(loaderData ? [] : [{ name: "robots", content: "noindex" }])] };
  },
  errorComponent: SiteMissing,
  notFoundComponent: SiteMissing,
  component: SitePageRoute,
});

function SitePageRoute() {
  const params = Route.useParams();
  const found = sitePage(params.group, params.slug);
  if (!found) return <SiteMissing />;
  return <PageView group={found.group} page={found.page} />;
}
