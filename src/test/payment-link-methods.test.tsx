import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import { PaymentLinkCheckout } from "@/components/payment-link-checkout";

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/use-pawapay", () => ({ usePawaPay: () => ({ data: { deposits: [], payouts: [] }, isLoading: false, isError: false }) }));
vi.mock("@/lib/use-whop-methods", () => {
  const live = (currency: string) => [
    { type: "card", display_category: "card" },
    { type: currency === "NGN" ? "ng_bank_transfer" : "us_bank_account", display_category: "bank" },
    { type: "crypto", display_category: "crypto" },
  ];
  const raw = (type: string, category: string) => ({ type, display_name: type, category, display_category: category, listed: true, abstract: false, supports_fresh_collection: true, allowed_checkout_surfaces: ["external_checkout"], currencies: { usd: { min_amount: 50, max_amount: 100000 }, ngn: { min_amount: 50, max_amount: null } } });
  return {
    useWhopMethods: (currency: string, amount: number) => ({ isLoading: false, isError: false, data: amount < 0.5 ? [] : live(currency) }),
    useWhopMethodCatalogue: () => ({ data: [raw("card", "card"), raw("us_bank_account", "bank"), raw("crypto", "crypto")] }),
  };
});
vi.mock("@/lib/mobile-links.functions", () => ({ checkMobileLink: vi.fn(), payMobileLink: vi.fn() }));
vi.mock("@/components/whop-checkout", () => ({ default: ({ amount, currency }: { amount: number; currency: string }) => <div role="status" aria-label="Secure checkout">{amount} {currency}</div> }));
afterEach(cleanup);
function show(country = "UG", amount = 3700, currency = "UGX", methods?: string[]) {
  render(<QueryClientProvider client={new QueryClient()}><PaymentLinkCheckout slug="testslug" title="Test" amount={amount} currency={currency} country={country} {...(methods ? { methods } : {})} payLabel="Pay" onDone={vi.fn()} onReference={vi.fn()} /></QueryClientProvider>);
}
it("keeps Card, Bank and Crypto available in Uganda and shows the exact USD charge", async () => {
  show();
  const choices = within(screen.getByRole("radiogroup", { name: "Payment category" }));
  expect(choices.getAllByRole("radio").map((r) => r.textContent)).toEqual(["Card", "Bank", "Crypto"]);
  expect(screen.getByRole("note")).toHaveTextContent("UGX");
  expect(screen.getByRole("note")).toHaveTextContent("USD");
  expect(await screen.findByRole("status", { name: "Secure checkout" })).toHaveTextContent("1 USD");
});
it("converts GHS to USD instead of requesting the account-rejected GHS catalogue", async () => {
  show("GH", 5000, "GHS");
  expect(screen.getByRole("note")).toHaveTextContent("GHS");
  expect(await screen.findByRole("status", { name: "Secure checkout" })).toHaveTextContent("322.58 USD");
});
it("shows Coming soon instead of US bank checkout in Uganda", () => {
  show("UG");
  fireEvent.click(screen.getByRole("radio", { name: /^Bank$/ }));
  expect(screen.getByRole("heading", { name: "Bank payments are coming soon" })).toBeVisible();
  expect(screen.queryByRole("status", { name: "Secure checkout" })).not.toBeInTheDocument();
});
it("uses the real bank checkout for a supported US account", async () => {
  show("US", 5, "USD");
  fireEvent.click(screen.getByRole("radio", { name: /^Bank$/ }));
  expect(await screen.findByRole("status", { name: "Secure checkout" })).toBeInTheDocument();
});
it("uses the real Nigerian bank method for a Nigerian account", async () => {
  show("NG", 477890, "NGN");
  fireEvent.click(screen.getByRole("radio", { name: /^Bank$/ }));
  expect(await screen.findByRole("status", { name: "Secure checkout" })).toBeInTheDocument();
});
it("offers only the real categories saved on the link", async () => {
  show("UG", 3700, "UGX", ["Crypto"]);
  const choices = within(screen.getByRole("radiogroup", { name: "Payment category" }));
  expect(choices.getAllByRole("radio").map((r) => r.textContent)).toEqual(["Crypto"]);
  expect(await screen.findByRole("status", { name: "Secure checkout" })).toBeInTheDocument();
});
it("explains the provider minimum instead of leaving an empty method area", () => {
  show("UG", 100, "UGX", ["Card"]);
  expect(screen.getByRole("status")).toHaveTextContent("Card starts at $0.50 USD");
});
