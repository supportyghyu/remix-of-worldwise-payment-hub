import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import { LinkDialog } from "@/components/sell";

const insert = vi.fn(async (_value: Record<string, unknown>) => ({ error: null }));
vi.mock("@/lib/db", () => ({ supabase: { from: () => ({ insert }) } }));
vi.mock("@/lib/use-pawapay", () => ({ usePawaPay: () => ({ data: { deposits: [], payouts: [] }, isPending: false }) }));
vi.mock("@/lib/use-whop-methods", () => ({ useWhopMethods: () => ({ isLoading: false, data: [{ type: "card", display_category: "card" }, { type: "crypto", display_category: "crypto" }] }) }));
afterEach(() => { cleanup(); insert.mockClear(); });
function show(content?: { id: string; name: string }) {
  render(<QueryClientProvider client={new QueryClient()}><LinkDialog open onClose={vi.fn()} {...(content ? { content } : {})} /></QueryClientProvider>);
}
it("offers only the four real payment categories", () => {
  show();
  for (const name of ["Card", "Mobile money", "Bank", "Crypto"]) expect(screen.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
  expect(screen.queryByRole("button", { name: /Paybill/ })).not.toBeInTheDocument();
});
it("saves the selected real method on a content payment link", async () => {
  show({ id: "content-1", name: "Course" });
  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  fireEvent.click(screen.getByRole("button", { name: "Crypto" }));
  fireEvent.change(screen.getByLabelText("Amount"), { target: { value: "100" } });
  fireEvent.click(screen.getByRole("button", { name: "Create link" }));
  await vi.waitFor(() => expect(insert).toHaveBeenCalled());
  expect(insert.mock.calls[0]?.[0]).toMatchObject({ amount: 100, currency: "KES", methods: ["Crypto"], content_id: "content-1" });
});
