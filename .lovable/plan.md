# Universal payments and full admin dashboard

## Payment pages and deposit
- Keep Card and Crypto visible for every country and currency.
- For currencies Whop cannot charge, including UGX, preserve the local displayed amount and calculate the exact USD charge with one shared conversion rule on both screen and server.
- Keep Bank visible everywhere. Show its real checkout only where Whop provides an eligible bank method; otherwise show “Coming soon” without a payment button.
- Keep Mobile money limited to real enabled networks and preserve the balanced single-row layout.
- Add tests for UGX conversion, category availability, unsupported-bank behaviour and server charge amounts.

## Utilities and payment branding
- Label every utility and provider “Coming soon”; replace bill-payment actions with that status.
- Center the logo on the payment page’s graphic panel, matching the sign-in page.

## Admin dashboard
- Add a protected `/admin` area for **nexusplatformafrica@gmail.com**, with server-side identity and permission checks on every read and action.
- Overview: real Whop and pawaPay balances, transaction counts, successful/failed totals and latest activity.
- Businesses: searchable list with ID, creation date, verification status, transaction totals and details. Business details include Overview, Wallet, Cards, Transactions, Payment links, Content, Verification, Customers and Settings.
- Transactions: latest first, filters, full details, business/customer links and provider references. Show location only when a real record supplies it.
- Customers: provider-backed customer details and their transaction history.
- Utilities, virtual cards and settlements: real records, status review and supported management actions.
- Team and settings: add/edit/remove management members, choose roles and individual permissions, and enforce those permissions in server functions.
- Admin actions include verification review, business status changes, card freeze/unfreeze/cancel and settlement request review. Financial ledger credits remain server-controlled and never accept browser-supplied success.

## Real Whop community chat
- Add an admin Community section using Whop channels and messages APIs.
- Allow a real channel or experience ID to be configured, read its live messages and send admin messages through the existing server-only Whop connection.
- Show setup/permission errors honestly; never substitute fake chat messages.

## Data and technical approach
- Extend Firebase session verification to return the verified email.
- Add server-only admin functions and Firestore REST helpers using the caller’s verified session.
- Update Firestore rules for the named main admin and permissioned admin team; ordinary business permissions stay unchanged.
- Use Whop financial/balance data and pawaPay wallet balances for provider totals, with bounded transaction reads.
- Keep provider keys server-side and avoid inventing unavailable provider fields.

## Verification
- Run focused rule/component tests and the full test suite.
- Check the public payment page on desktop and phone without charging.
- Exercise admin screens with the named account if a session is available; otherwise report that signed-in verification remains pending.
- The updated Firebase rules must be published before cross-business admin reads and writes can work.
