import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import { PaymentLinkCheckout } from "@/components/payment-link-checkout";

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/use-pawapay", () => ({ usePawaPay: () => ({ data: { deposits: [], payouts: [] }, isLoading: false, isError: false }) }));
vi.mock("@/lib/use-whop-methods", () => ({ useWhopMethods: () => ({ isLoading: false, isError: false, data: [{ type: "card", display_category: "card" }, { type: "us_bank_account", display_category: "bank" }, { type: "crypto", display_category: "crypto" }] }) }));
vi.mock("@/lib/mobile-links.functions", () => ({ checkMobileLink: vi.fn(), payMobileLink: vi.fn() }));
vi.mock("@/components/whop-checkout", () => ({ default: ({ amount, currency }: { amount: number; currency: string }) => <div role="status" aria-label="Secure checkout">{amount} {currency}</div> }));
afterEach(cleanup);
function show(country = "UG") {
  render(<QueryClientProvider client={new QueryClient()}><PaymentLinkCheckout slug="testslug" title="Test" amount={3700} currency="UGX" country={country} payLabel="Pay UGX 3,700" onDone={vi.fn()} onReference={vi.fn()} /></QueryClientProvider>);
}
it("keeps Card, Bank and Crypto available in Uganda and shows the exact USD charge", async () => {
  show();
  const choices = within(screen.getByRole("radiogroup", { name: "Payment category" }));
  expect(choices.getAllByRole("radio").map((r) => r.textContent)).toEqual(["Card", "Bank", "Crypto"]);
  expect(screen.getByRole("note")).toHaveTextContent("UGX");
  expect(screen.getByRole("note")).toHaveTextContent("USD");
  expect(await screen.findByRole("status", { name: "Secure checkout" })).toHaveTextContent("1 USD");
});
it("shows Coming soon instead of bank checkout where bank is unsupported", () => {
  show("UG");
  fireEvent.click(screen.getByRole("radio", { name: /^Bank$/ }));
  expect(screen.getByRole("heading", { name: "Bank payments are coming soon" })).toBeVisible();
  expect(screen.queryByRole("status", { name: "Secure checkout" })).not.toBeInTheDocument();
});
it("uses the real bank checkout for a supported US account", () => {
  show("US");
  fireEvent.click(screen.getByRole("radio", { name: /^Bank$/ }));
  expect(screen.getByRole("status", { name: "Secure checkout" })).toBeInTheDocument();
});
