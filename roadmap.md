# Currency checkout reliability
- [ ] Route account-rejected currencies through USD and show real provider amount limits.
- [ ] Use real selected categories on payment-link and content checkout.
- [ ] Verify GHS, UGX, ZMW, KES, ZAR, NGN, GBP and USD pages without charging money.

# Developer, team and settings
# Currency-specific payment category layout
- [x] Replace competing payment selectors with top-level categories and provider-owned choices.
- [x] Check live method filtering and category switching without charging money.

- [x] Developer: pre-created API key with confirmed rotate, webhooks, API docs page.
- [x] Settings: business profile with logo, team with roles and access, security, verification.
- [x] Sidebar account box, "Welcome back" header, sandbox wording removed, withdraw asks for verification on submit.
- [ ] Team members signing in to the business account with their allowed sections (waits on owner go-ahead).
- [ ] Live API and webhook deliveries (waits on a connected payment provider).

# Card funding
- [x] Add card-details Top up and Pull out to balance dialogs.
- [x] Keep card and wallet balances synchronized with secure transfers.
- [x] Test transfers and verify card details on desktop and phone.

# Utility price lists
- [x] Make every utility and provider open its own price list without verification blocking browsing.
- [x] Keep price creation and customization scoped to the selected utility and provider.
- [x] Verify utility navigation and custom prices on desktop and phone.

# Dashboard layout
- [x] Make the dashboard fill device edges and reduce holder curves.
- [x] Add Balance, Pay-ins, Payouts and Cards overview summaries with page buttons.
- [x] Add Deposit and Withdraw buttons to wallet holders, keeping verification checks.
- [x] Verify signed-in navigation and desktop/mobile layout.

# Overview refinement
- [x] Remove summary footer buttons; widen the classic wallet and compact the other summaries.
- [x] Add a customer summary and slightly rounded transaction section.
- [x] Show transaction price, ID, customer, date and status with clickable details.
- [x] Verify populated transaction details and desktop/mobile layout.

# Sign-in page
- [x] Full-screen layout with a curved graphic box.
- [x] Sign-up phone field with flag images, country code and country search.
- [x] Cloudflare Turnstile check on sign-in and sign-up.
- [x] Owner published the updated Firebase payment rules.

# pawaPay deposits, withdrawals and settlements
- [x] Review all pawaPay documentation and account-enabled countries/providers.
- [x] Connect production pawaPay securely and check configuration without moving money.
- [x] Integrate mobile deposits with confirmed provider status, never client-created credit.
- [x] Save manual mobile withdrawal requests and Settlement bank details for future admin review.
- [x] Restrict balance currency choices to enabled currencies plus USD/EUR/GBP.
- [x] Test safeguards and dashboard screens; owner publishes updated Firebase rules.
- [x] Resume and finish the remixed payment screens, safety tests and signed-in verification.
- [x] Restore pawaPay in the latest remixed workspace and verify the linked connection.

## Verification, detail pages and payment page (Dec 12)
- [ ] Step-by-step business verification
- [ ] Transaction details open as a page, not a floating window
- [ ] Payment page redesigned like the sign-in page, Stripe-style, for links and content
- [ ] Loading skeletons
- [ ] Meta-style verified badge for verified businesses

## Real Whop card issuing and display
- [x] Load cards directly from Whop, including cards with no saved design record.
- [x] Issue with a stable request reference and open the actual issued card.
- [x] Blue reference-style card with on-card reveal and limit/balance below.
- [x] Test issuing safeguards and signed-in screens without spending real money.
- [ ] Confirm a successful live issuance and live credential reveal (requires a verified business and the owner's authorized live issuance; a zero-limit card needs no funds).

## Zero-balance issuing and payment method selection
- [x] Allow verified businesses to issue a zero-limit card with zero balance.
- [x] Add real Whop card and supported wallet deposits.
- [x] Offer Whop and pawaPay choices on payment links filtered by accepted currency.
- [x] Test method filtering, zero issuing and signed-in/payment screens without charging money.
- [ ] Confirm successful live Whop deposits, mobile-money link payments and device wallet payments (requires an authorized real charge and a supported wallet device).

# Compact payment choices
- [x] Center smaller payment category and mobile-network tiles on payment links.
- [x] Add Apple Pay and Google Pay loading placeholders while secure controls load.
- [x] Check payment layouts and loading transitions on desktop and phone.

# Scrollbar and Other payments
- [x] Show a visible scrollbar underneath payment and network rows.
- [x] List all eligible Whop Other payments with provider names and real checkout.
- [x] Order categories Card, Mobile money, Bank, then remaining categories.
- [x] Verify real options, scrollbar and category order on desktop and phone.

# Balanced payment row
- [x] Remove Other payments and payment-row scrolling.
- [x] Balance remaining tiles and show the complete Mobile money label.
- [x] Verify desktop and phone layout and category switching.

# Deposit and Withdraw organization
- [x] Limit withdrawal choices to Mobile money and Bank.
- [x] Move Deposit to one in-form selector with payment-page categories and real checkout.
- [x] Check method switching with screen tests and run payment tests (100 passed).
- [ ] Verify signed-in desktop and phone layouts (requires an available Firebase session).

# Universal payment methods and utilities
- [x] Keep Card and Crypto available for every country with local-price/USD conversion.
- [x] Keep Bank visible and show Coming soon where unsupported.
- [x] Mark every utility Coming soon and center the payment-page graphic logo.

# Full administration
- [x] Protect admin and team permissions server-side for nexusplatformafrica@gmail.com.
- [x] Add provider balances, business/customer/transaction management and detailed business pages.
- [x] Add utilities, cards, settlements, settings, team roles and real Whop community chat.
- [x] Test permissions, conversion rules and public payment screens without moving money.
- [ ] Publish the updated Firebase rules (owner action in Firebase Console).
- [ ] Verify signed-in admin screens and real Whop chat (requires an available Firebase session and chat-enabled channel).

# Public website
- [x] Full-width layout, dropdown header (Solutions, Coverage, Pricing, Company, Developers), footer and a page for every menu item.
- [x] Real card picture, POS machines, and no other payment company names in customer-facing wording.
- [ ] Real fee numbers on the Pricing pages (waits on the owner's fees).
- [x] Header inside the gradient holder with wide hover menus; edge-to-edge dark footer styled after zota.com.
- [x] Customer contact email and phone shown on Contact page and footer.
- [x] Home page card picture: three stacked Livra cards like the owner's reference (dark, gold, blue).
- [x] POS page shows the counter terminal with a clear sale screen plus the handheld machine, lists the business types, and Solutions has a Petrol stations page.
- [x] Petrol stations page rewritten around the PTS-2 forecourt controller, with a connection diagram and figures from its technical guide.
