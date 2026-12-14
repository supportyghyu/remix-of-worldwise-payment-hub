/** Public website menu: every header dropdown, footer column and marketing page reads from here. */
export const CONTACT_EMAIL = "nexusplatformafrica@gmail.com";
export const CONTACT_PHONE = "0795592662";

export type SitePage = {
  slug: string;
  title: string;
  /** One line shown in the dropdown and on cards. */
  short: string;
  intro: string;
  points: [string, string][];
  steps?: string[];
  soon?: boolean;
  image?: "card" | "pos" | "terminal" | "controller";
  /** Headline figures shown as a row of large numbers. */
  stats?: [string, string][];
  /** Extra diagram under the points. */
  diagram?: "forecourt";
  /** Kinds of business the page is for, shown as a "Built for" list. */
  sectors?: [string, string][];
  /** Opens an existing page instead of a page built from this record. */
  href?: "/docs";
};

export type SiteGroup = { id: string; label: string; title: string; intro: string; pages: SitePage[] };

export const SITE: SiteGroup[] = [
  {
    id: "solutions", label: "Solutions", title: "Everything you need to collect and pay",
    intro: "One Livra account covers online payments, in-person payments, payouts and business cards.",
    pages: [
      { slug: "pay-ins", title: "Pay-ins", short: "Collect by card, mobile money, bank and crypto.",
        intro: "Accept payments from customers at home and abroad in one checkout that shows the right methods for each currency.",
        points: [["Four ways to pay", "Card, Mobile money, Bank and Crypto in a single checkout."], ["Local prices", "Customers see your price in your currency, with the exact charge shown before they pay."], ["Confirmed payments only", "Money appears in your balance only after the payment is confirmed."], ["Every payment recorded", "Amount, customer, method, status and reference for each transaction."]],
        steps: ["Open your Livra account.", "Create a payment link or use Deposit in your dashboard.", "Your customer chooses how to pay and you see the result instantly."] },
      { slug: "payouts", title: "Payouts", short: "Withdraw to mobile money and bank accounts.",
        intro: "Move money out of your Livra balance to your own mobile wallet or bank account once your business is verified.",
        points: [["Mobile money and bank", "Choose where each withdrawal goes."], ["Verified businesses only", "Payouts open after verification, which keeps every account safe."], ["Saved settlement accounts", "Add your bank details once and reuse them."], ["Clear status", "Follow every request from submitted to completed."]],
        steps: ["Verify your business in Settings.", "Add a settlement account.", "Request a withdrawal from your balance."] },
      { slug: "payment-links", title: "Payment links", short: "Share a link and get paid in minutes.",
        intro: "Create a payment page with your price and currency, then share it on WhatsApp, SMS, email or social media. No website needed.",
        points: [["You choose the methods", "Pick Card, Mobile money, Bank and Crypto for each link."], ["Your brand on the page", "Customers see your business name and verified badge."], ["Switch on or off", "Pause a link whenever you like."], ["Works on every phone", "The page fits small screens and large ones."]],
        steps: ["Enter a title, amount and currency.", "Choose the accepted payment methods.", "Share the link and track payments in your dashboard."] },
      { slug: "digital-content", title: "Digital content", short: "Sell files and folders that unlock after payment.",
        intro: "Upload documents, media or folders and sell access. Buyers receive their files as soon as the payment is confirmed.",
        points: [["Files unlock after payment", "Nothing is released until the payment is confirmed."], ["Same checkout", "Buyers pay with the same methods as a payment link."], ["Sales in one place", "Content sales appear with your other transactions."]] },
      { slug: "virtual-cards", title: "Business cards", short: "Issue cards for online spending and subscriptions.", image: "card",
        intro: "Issue Livra cards for your business, fund them from your balance and control each one from your dashboard.",
        points: [["Fund from your balance", "Top up a card or pull money back at any time."], ["Freeze in one tap", "Pause or cancel a card whenever you need to."], ["Your own design", "Choose a template, colour, background and logo."], ["Details stay protected", "Card details are hidden until you choose to reveal them."]],
        steps: ["Verify your business.", "Issue a card and choose its design.", "Top it up from your balance and start spending."] },
      { slug: "pos", title: "POS terminals", short: "Counter terminals and handheld POS machines.", image: "terminal",
        intro: "Take payments face to face with a Livra counter terminal or a handheld POS machine. Built for hospitals, pharmacies, retail shops, supermarkets, petrol stations and more, with every sale landing in the same Livra account as your online payments.",
        points: [["Clear sale screen", "Pick the items, see the total and charge in one tap."], ["Customer display", "The customer sees the amount and pays by tap, insert or scan."], ["Handheld POS machine", "Carry the machine to the customer and print a receipt on the spot."], ["One account", "In-store and online sales appear together in your dashboard."]],
        sectors: [["Hospitals", "Collect consultation, lab and ward payments at the cashier desk."], ["Pharmacies", "Ring up prescriptions and over-the-counter sales quickly."], ["Retail shops", "A tidy counter terminal for everyday sales."], ["Supermarkets", "Fast checkout lanes with a screen facing the customer."], ["Petrol stations", "Attendants take payment at the pump with a handheld machine."], ["Other businesses", "Restaurants, hotels, schools and any counter that takes payments."]],
        steps: ["Tell us about your business and how many terminals you need.", "We set up your terminals on your Livra account.", "Start accepting in-person payments."] },
      { slug: "petrol-stations", title: "Petrol stations", short: "Pumps, tanks and payments in one system.", image: "controller", diagram: "forecourt",
        intro: "Livra connects your pumps, tanks and price signs to your payments. We install a PTS-2 forecourt controller at your station through our hardware partner, and link it to your Livra POS terminals and your Livra account.",
        stats: [["Up to 120", "pumps on one controller"], ["Up to 20", "tanks and fuel grades"], ["160+", "dispenser brands supported"], ["70+", "tank gauge brands supported"]],
        points: [["Pumps under control", "The controller authorises each pump and records the litres and amount of every sale."], ["Petrol, diesel, LPG and CNG", "One controller manages every kind of dispenser on your forecourt."], ["Live tank levels", "Tank gauges report fuel levels and every delivery into a tank."], ["Price signs updated", "Change a fuel price once and your price signs follow."], ["Attendant tags", "Attendants tap a tag to open a pump, so you know who served each sale."], ["Works with your equipment", "The controller speaks to most dispenser, tank gauge and price sign brands, so you keep the pumps you have."], ["Reports from anywhere", "Sales, tank readings, deliveries and alerts reach your dashboard automatically."], ["Spot losses early", "Compare fuel sold with fuel in the tanks to catch leaks and theft."]],
        steps: ["The attendant or cashier chooses the pump and the amount on a Livra terminal.", "The customer pays by tap, insert or scan.", "The controller opens the pump and the fuel is dispensed.", "The sale is closed with its litres and amount and a receipt is printed.", "The sale and the new tank level appear in your Livra dashboard."] },
      { slug: "utilities", title: "Airtime and bills", short: "Airtime, data, electricity, TV and water.", soon: true,
        intro: "Sell airtime and pay utility bills from your Livra balance. This service is coming soon.",
        points: [["Airtime and data", "Top up any supported network."], ["Electricity, TV and water", "Pay providers from one place."], ["Your own prices", "Set custom price lists for your customers."]] },
    ],
  },
  {
    id: "coverage", label: "Coverage", title: "The right payment method in every country",
    intro: "Card and Crypto work everywhere. Mobile money and Bank are offered wherever they are available for the currency.",
    pages: [
      { slug: "mobile-money", title: "Mobile money", short: "Local wallets across African markets.",
        intro: "Customers approve the payment on their own phone using the mobile wallet they already have.",
        points: [["Only real networks", "A network appears only when it is live for that country and currency."], ["Approved on the phone", "The customer confirms with their own PIN."], ["Confirmed before credit", "Your balance updates after the network confirms the payment."]] },
      { slug: "cards", title: "Cards", short: "Card payments from every country.",
        intro: "Accept card payments wherever your customers are. Where a local currency cannot be charged directly, the customer sees your local price and the exact USD charge.",
        points: [["Available everywhere", "Card is offered in every country."], ["Clear conversion", "The original amount and the charged amount are both shown."], ["Secure fields", "Card details are entered in protected fields and are never stored by your business."]] },
      { slug: "bank-transfers", title: "Bank transfers", short: "Bank payments where available.",
        intro: "Bank payments are live for the United States, Nigeria and the United Kingdom. Other countries show Coming soon until they are available.",
        points: [["Live today", "United States, Nigeria and United Kingdom."], ["Coming soon elsewhere", "Bank stays visible so customers know it is on the way."], ["Bank payouts", "Verified businesses can withdraw to a saved bank account."]] },
      { slug: "crypto", title: "Crypto", short: "Crypto payments from every country.",
        intro: "Let customers pay with crypto from anywhere. Prices stay in your currency and the exact charge is shown before payment.",
        points: [["Available everywhere", "Crypto is offered in every country."], ["Clear conversion", "Local price and charged amount are shown together."], ["Same records", "Crypto payments appear with all your other transactions."]] },
    ],
  },
  {
    id: "pricing", label: "Pricing", title: "Simple pricing with no setup fee",
    intro: "Opening a Livra account is free. Contact us for the current rate for your country and business.",
    pages: [
      { slug: "pay-ins", title: "Pay-in pricing", short: "What it costs to accept payments.",
        intro: "You pay only when a customer pays you. Rates depend on the payment method and country.",
        points: [["No setup fee", "Open your account and create payment links for free."], ["Pay per successful payment", "Failed payments cost nothing."], ["Ask for your rate", "Contact us and we will confirm the rate for your country."]] },
      { slug: "payouts", title: "Payout pricing", short: "What it costs to withdraw.",
        intro: "Withdraw to mobile money or bank once your business is verified. Rates depend on the destination.",
        points: [["Verification is free", "There is no charge to verify your business."], ["Shown before you confirm", "Ask us for the payout rate for your country before you start."]] },
      { slug: "cards", title: "Card pricing", short: "What it costs to issue and fund cards.",
        intro: "Issue business cards and fund them from your balance.",
        points: [["Fund from your balance", "Top ups move money you already hold in Livra."], ["Ask for your rate", "Contact us for current card rates."]] },
      { slug: "pos", title: "POS pricing", short: "What POS terminals and machines cost.",
        intro: "POS terminals and handheld machines are provided on request. Tell us about your business and we will send a quote.",
        points: [["Quote on request", "The cost depends on which terminals you choose and how many you need."], ["One account", "POS sales settle into your Livra balance."]] },
    ],
  },
  {
    id: "company", label: "Company", title: "About Livra Payment",
    intro: "Livra Payment helps African businesses get paid locally and worldwide.",
    pages: [
      { slug: "about", title: "About us", short: "Who we are and what we are building.",
        intro: "Livra Payment is a payment gateway built for African businesses with global customers: one account for online payments, in-person payments, payouts and business cards.",
        points: [["Built for local business", "Local currencies and mobile money come first."], ["Open to the world", "Card and Crypto let customers pay from any country."], ["One dashboard", "Balances, transactions, links, cards and team in one place."]] },
      { slug: "security", title: "Security", short: "How we protect your money and data.",
        intro: "Protection is built into every step, from sign-in to payout.",
        points: [["Verified payouts", "Money leaves an account only after the business is verified."], ["No stored card numbers", "Full card numbers are never saved in your records."], ["Protected API keys", "Secret keys are shown once and stored in protected form."], ["Signed webhooks", "Every notification carries a signature you can check."]] },
      { slug: "contact", title: "Contact", short: "Talk to our team.",
        intro: "Questions about rates, POS machines or your account? Write or call us and we will get back to you.",
        points: [["Email", CONTACT_EMAIL], ["Phone", CONTACT_PHONE], ["Sales and POS orders", "Tell us your country, business type and what you need."], ["Account help", "Write from the email address on your Livra account."]] },
    ],
  },
  {
    id: "developers", label: "Developers", title: "Build on Livra Payment",
    intro: "Connect your website or app with API keys, webhooks and clear documentation.",
    pages: [
      { slug: "docs", href: "/docs", title: "API documentation", short: "Requests, responses and errors.", intro: "", points: [] },
      { slug: "api-keys", title: "API keys", short: "Create and rotate your keys.",
        intro: "Every Livra account has API keys in the Developer section of the dashboard.",
        points: [["Ready when you sign up", "Your key is waiting in Developer → API keys."], ["Shown once", "The secret is displayed a single time, so store it safely."], ["Rotate any time", "Replace a key in one step if it is ever exposed."]],
        steps: ["Open Developer in your dashboard.", "Copy your secret key to your server.", "Send it as a bearer token with each request."] },
      { slug: "webhooks", title: "Webhooks", short: "Get notified when payments change.",
        intro: "Add an address and choose the events you want. Livra sends a signed notification each time one happens.",
        points: [["Choose your events", "Subscribe only to what you need."], ["Signed deliveries", "Check the Livra-Signature header before trusting an event."], ["Per-webhook secret", "Each address has its own signing secret."]],
        steps: ["Open Developer → Webhooks.", "Add your address and pick events.", "Verify the signature and answer with a 2xx status."] },
    ],
  },
];

export function siteGroup(id: string): SiteGroup | undefined {
  return SITE.find((g) => g.id === id);
}

export function sitePage(group: string, slug: string): { group: SiteGroup; page: SitePage } | undefined {
  const g = siteGroup(group);
  const page = g?.pages.find((p) => p.slug === slug && !p.href);
  return g && page ? { group: g, page } : undefined;
}

/** Countries where Bank checkout is live; every other country shows Coming soon. */
export const BANK_LIVE = ["US", "NG", "GB"];
