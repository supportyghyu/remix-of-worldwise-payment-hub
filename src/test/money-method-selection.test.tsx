import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import { DepositPayments } from "@/components/deposit-payments";
import { WithdrawMoney } from "@/components/pawapay-payments";

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useSearch: () => ({}), useNavigate: () => vi.fn(), Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock("@/lib/db", () => ({ paymentRequestHistory: async () => [] }));
vi.mock("@/lib/pawapay.functions", () => ({ checkPawaPayDeposit: vi.fn(), createBankWithdrawalRequest: vi.fn(), createPawaPayDeposit: vi.fn(), createSettlementRequest: vi.fn(), createWithdrawalRequest: vi.fn() }));
vi.mock("@/lib/whop.functions", () => ({ whopDepositState: vi.fn() }));
vi.mock("@/lib/use-pawapay", () => ({ usePawaPay: () => ({ data: { deposits: [], payouts: [] }, isPending: false, isError: false }) }));
vi.mock("@/lib/use-whop-methods", () => ({ useWhopMethods: () => ({ isLoading: false, data: [{ type: "card", display_category: "card" }, { type: "apple_pay", display_category: "card" }, { type: "google_pay", display_category: "card" }, { type: "us_bank_account", display_category: "bank" }, { type: "crypto", display_category: "crypto" }] }), useWhopMethodCatalogue: () => ({ data: [] }) }));
vi.mock("@/components/whop-checkout", () => ({ default: ({ allowedMethods }: { allowedMethods: string[] }) => <div role="status" aria-label="Secure checkout">{allowedMethods.join(",")}</div> }));
afterEach(cleanup);
function show(children: React.ReactNode) {
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>);
}
it("withdraw lets the user choose only Mobile money and Bank", () => {
  show(<WithdrawMoney country="UG" verified={false} />);
  const choices = within(screen.getByRole("radiogroup", { name: "Withdraw to" }));
  expect(choices.getAllByRole("radio")).toHaveLength(2);
  expect(choices.getByRole("radio", { name: "Mobile money To a mobile wallet" })).toHaveAttribute("aria-checked", "true");
  fireEvent.click(choices.getByRole("radio", { name: "Bank To your bank account" }));
  expect(within(screen.getByRole("radiogroup", { name: "Withdraw to" })).getByRole("radio", { name: "Bank To your bank account" })).toHaveAttribute("aria-checked", "true");
});
it("deposit switches its single selector to Card with real supported wallets under Card", async () => {
  show(<DepositPayments country="UG" verified={false} />);
  const choices = within(screen.getByRole("radiogroup", { name: "Deposit payment method" }));
  fireEvent.click(choices.getByRole("radio", { name: /^Card$/ }));
  fireEvent.change(screen.getByLabelText("Deposit amount"), { target: { value: "5" } });
  fireEvent.click(screen.getByRole("button", { name: "Continue to payment" }));
  expect(await screen.findByRole("status", { name: "Secure checkout" })).toHaveTextContent("card,apple_pay,google_pay");
  expect(screen.getAllByRole("radiogroup", { name: "Deposit payment method" })).toHaveLength(1);
});
