import { describe, expect, it } from "vitest";
import { bankMethodAllowed, methodAmountRange, offeredWhopMethods, whopCategory, type WhopMethod } from "@/lib/whop-methods";
const card: WhopMethod = { type: "card", display_name: "Card", category: "card", display_category: "card", listed: true, abstract: false, supports_fresh_collection: true, allowed_checkout_surfaces: ["external_checkout"], currencies: { usd: { min_amount: 50, max_amount: 100000 } } };
describe("real Whop payment categories", () => {
  it("places Apple Pay and Google Pay under Card using provider display categories", () => {
    for (const type of ["apple_pay", "google_pay"]) expect(whopCategory({ ...card, type, category: "wallet" })).toBe("card");
  });
  it("keeps bank and crypto separate from Card", () => {
    expect(whopCategory({ ...card, type: "us_bank_account", category: "bank_debit", display_category: "bank" })).toBe("bank");
    expect(whopCategory({ ...card, type: "crypto", category: "crypto", display_category: "crypto" })).toBe("crypto");
  });
  it("keeps every eligible alternative wallet in Other payments without inventing unavailable options", () => {
    const alternatives = ["cashapp", "paypal", "alipayhk"].map((type) => ({ ...card, type, display_category: "wallet" }));
    expect(offeredWhopMethods(alternatives, "USD", 5).filter((m) => whopCategory(m) === "other").map((m) => m.type)).toEqual(["cashapp", "paypal", "alipayhk"]);
    expect(offeredWhopMethods([{ ...alternatives[0]!, listed: false }, { ...alternatives[1]!, currencies: {} }], "USD", 5)).toEqual([]);
  });
  it("offers only currency and amount eligible methods", () => {
    expect(offeredWhopMethods([card], "USD", 10)).toEqual([card]);
    expect(offeredWhopMethods([card], "UGX", 10)).toEqual([]);
    expect(offeredWhopMethods([card], "USD", 0.49)).toEqual([]);
    expect(offeredWhopMethods([card], "USD", 1000.01)).toEqual([]);
  });
  it("never advertises unlisted, abstract, in-app-only or non-collectable methods", () => {
    expect(offeredWhopMethods([{ ...card, listed: false }, { ...card, abstract: true }, { ...card, supports_fresh_collection: false }, { ...card, allowed_checkout_surfaces: ["in_app_checkout"] }], "USD", 10)).toEqual([]);
  });
  it("reports the real provider minimum and maximum in major units", () => {
    expect(methodAmountRange([card], "card", "USD")).toEqual({ min: 0.5, max: 1000 });
  });
  it("keeps country-specific bank methods in their real markets", () => {
    const us = { ...card, type: "us_bank_account", display_category: "bank" };
    const ng = { ...card, type: "ng_bank_transfer", display_category: "bank" };
    expect(bankMethodAllowed(us, "US")).toBe(true);
    expect(bankMethodAllowed(us, "UG")).toBe(false);
    expect(bankMethodAllowed(ng, "NG")).toBe(true);
    expect(bankMethodAllowed(ng, "GH")).toBe(false);
  });
});