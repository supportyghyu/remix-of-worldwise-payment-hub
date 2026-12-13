import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AdminDashboard } from "@/components/admin-dashboard";

export const Route = createFileRoute("/_authenticated/admin")({
  ssr: false,
  validateSearch: z.object({
    view: z.string().optional(), business: z.string().optional(), section: z.string().optional(),
    tx: z.string().optional(), customer: z.string().optional(), status: z.string().optional(),
    source: z.string().optional(), q: z.string().optional(),
  }),
  head: () => ({ meta: [
    { title: "Admin — Livra Payment" },
    { name: "description", content: "Livra Payment administration for businesses, customers, payments, settlements and community." },
    { property: "og:title", content: "Admin — Livra Payment" },
    { property: "og:description", content: "Protected Livra Payment management dashboard." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: AdminDashboard,
});
