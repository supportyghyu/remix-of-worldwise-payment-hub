import { firebaseConfig } from "./firebase-config";
import { providerCall, verifyFirebase } from "./pawapay.server";
import { adminWhop } from "./whop.server";
import { WHOP_ACCOUNT_ID, whopCardLabel, whopMethodLabel } from "./whop";
import { ADMIN_EMAIL, ADMIN_PERMISSIONS, ADMIN_ROLES, adminRoleAccess, permissionAllowed, type AdminCard, type AdminIdentity, type AdminPermission, type AdminRole, type AdminTeamMember, type AdminTransaction } from "./admin";

type Session = Awaited<ReturnType<typeof verifyFirebase>>;
// Firestore and provider payloads are plain JSON; any is used only at this server boundary.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;
type Value = { stringValue?: string; integerValue?: string; doubleValue?: number; booleanValue?: boolean; nullValue?: null; arrayValue?: { values?: Value[] }; mapValue?: { fields?: Record<string, Value> } };
const root = () => `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`;
const text = (v: unknown) => typeof v === "string" ? v : "";
const num = (v: unknown) => Number(v ?? 0);

function decode(v: Value): unknown {
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return v.doubleValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if ("nullValue" in v) return null;
  if (v.arrayValue) return (v.arrayValue.values ?? []).map(decode);
  if (v.mapValue) return Object.fromEntries(Object.entries(v.mapValue.fields ?? {}).map(([k, x]) => [k, decode(x)]));
  return null;
}
function encode(v: unknown): Value {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === "string") return { stringValue: v };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(encode) } };
  if (typeof v === "object") return { mapValue: { fields: Object.fromEntries(Object.entries(v as Row).map(([k, x]) => [k, encode(x)])) } };
  return { nullValue: null };
}
function fields(row: Row) { return Object.fromEntries(Object.entries(row).map(([k, v]) => [k, encode(v)])); }
function rowFrom(doc: { name?: string; fields?: Record<string, Value> }): Row {
  return { id: doc.name?.split("/").pop() ?? "", ...Object.fromEntries(Object.entries(doc.fields ?? {}).map(([k, v]) => [k, decode(v)])) };
}
async function request(session: Session, path: string, init: RequestInit = {}) {
  const res = await fetch(`${root()}${path}`, { ...init, headers: { Authorization: `Bearer ${session.token}`, "Content-Type": "application/json", ...init.headers }, signal: AbortSignal.timeout(20000) });
  if (res.status === 404) return null;
  if (!res.ok) { console.error("Admin Firestore request failed", res.status, path.split("?")[0]); throw new Error("Firebase could not complete the admin request. Publish the updated Firestore rules and try again."); }
  return res.json() as Promise<unknown>;
}
async function getDoc(session: Session, table: string, id: string): Promise<Row | null> {
  const x = await request(session, `/${table}/${encodeURIComponent(id)}`) as { name?: string; fields?: Record<string, Value> } | null;
  return x ? rowFrom(x) : null;
}
async function listDocs(session: Session, table: string, pageSize = 200): Promise<Row[]> {
  const x = await request(session, `/${table}?pageSize=${Math.min(200, Math.max(1, pageSize))}`) as { documents?: { name?: string; fields?: Record<string, Value> }[] } | null;
  return (x?.documents ?? []).map(rowFrom);
}
async function ownerDocs(session: Session, table: string, uid: string): Promise<Row[]> {
  const x = await request(session, ":runQuery", { method: "POST", body: JSON.stringify({ structuredQuery: { from: [{ collectionId: table }], where: { fieldFilter: { field: { fieldPath: "user_id" }, op: "EQUAL", value: { stringValue: uid } } }, limit: 200 } }) }) as { document?: { name?: string; fields?: Record<string, Value> } }[] | null;
  return (x ?? []).flatMap((r) => r.document ? [rowFrom(r.document)] : []);
}
async function createDoc(session: Session, table: string, id: string, value: Row) {
  await request(session, `/${table}?documentId=${encodeURIComponent(id)}`, { method: "POST", body: JSON.stringify({ fields: fields(value) }) });
}
async function patchDoc(session: Session, table: string, id: string, value: Row) {
  const mask = Object.keys(value).map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join("&");
  await request(session, `/${table}/${encodeURIComponent(id)}?${mask}`, { method: "PATCH", body: JSON.stringify({ fields: fields(value) }) });
}
async function deleteDoc(session: Session, table: string, id: string) {
  await request(session, `/${table}/${encodeURIComponent(id)}`, { method: "DELETE" });
}

function validPermissions(value: unknown): AdminPermission[] {
  return Array.isArray(value) ? value.filter((p): p is AdminPermission => (ADMIN_PERMISSIONS as readonly string[]).includes(String(p))) : [];
}
export async function adminIdentity(session: Session): Promise<AdminIdentity> {
  if (session.email === ADMIN_EMAIL) return { uid: session.uid, email: session.email, main: true, role: "Owner", status: "active", access: [...ADMIN_PERMISSIONS] };
  const row = await getDoc(session, "admin_team", session.email);
  const status = text(row?.["status"]) || "none";
  const bound = status !== "active" || text(row?.["uid"]) === session.uid;
  return { uid: session.uid, email: session.email, main: false, role: text(row?.["role"]) || "Custom", status: bound ? status : "none", access: bound ? validPermissions(row?.["access"]) : [] };
}
async function requireAdmin(session: Session, permission: AdminPermission): Promise<AdminIdentity> {
  const identity = await adminIdentity(session);
  if (identity.main) return identity;
  const row = await getDoc(session, "admin_team", session.email);
  const valid = row && text(row["status"]) === "active" && text(row["uid"]) === session.uid && (ADMIN_ROLES as readonly string[]).includes(text(row["role"])) && validPermissions(row["access"]).includes(permission);
  if (!valid) throw new Error("You do not have permission for this admin action.");
  return identity;
}
function allowed(identity: AdminIdentity, permission: AdminPermission) { return permissionAllowed(identity, permission); }

/* ---------------- Real provider transactions ---------------- */
type WhopPayment = { id: string; status: string; substatus?: string | null; total?: { amount?: string; currency?: string } | null; currency?: string | null; customer_email?: string | null; payment_method_type?: string | null; metadata?: Record<string, unknown> | null; created_at: string; failure_message?: string | null };
async function whopPayments(): Promise<WhopPayment[]> {
  const r = await adminWhop(`/payments?account_id=${WHOP_ACCOUNT_ID}&first=100&order=created_at&direction=desc`) as { data?: WhopPayment[] };
  return r.data ?? [];
}
function state(status: string, substatus = ""): AdminTransaction["status"] {
  if (["paid", "completed", "successful"].includes(status.toLowerCase())) return "successful";
  if (["failed", "void", "uncollectible", "canceled", "declined", "rejected"].includes(status.toLowerCase()) || ["failed", "canceled", "declined"].includes(substatus.toLowerCase())) return "failed";
  return "pending";
}
function whopRows(payments: WhopPayment[]): AdminTransaction[] {
  return payments.map((p) => {
    const m = p.metadata ?? {}, originalAmount = Number(m["livra_amount"]), originalCurrency = text(m["livra_currency"]);
    return {
      id: p.id, source: "Whop", kind: text(m["livra_kind"]) || "payin", status: state(p.status, p.substatus ?? ""), providerStatus: [p.status, p.substatus].filter(Boolean).join(" · "),
      amount: num(p.total?.amount), currency: (p.currency ?? p.total?.currency ?? "USD").toUpperCase(), method: whopMethodLabel(p.payment_method_type), reference: p.id,
      businessId: text(m["livra_owner"]), businessName: "", customer: p.customer_email ?? "Whop customer", customerEmail: p.customer_email ?? null, country: null,
      createdAt: p.created_at, detail: p.failure_message ?? text(m["livra_title"]),
      ...(originalAmount > 0 && originalCurrency ? { originalAmount, originalCurrency } : {}),
    };
  });
}
async function pawapayRows(session: Session): Promise<AdminTransaction[]> {
  const [deposits, withdrawals] = await Promise.all([listDocs(session, "deposit_requests", 50), listDocs(session, "withdrawal_requests", 50)]);
  const depositRows = await Promise.all(deposits.slice(0, 50).map(async (r): Promise<AdminTransaction> => {
    let providerStatus = text(r["status"]) || "pending", detail = "Mobile-money deposit request";
    try {
      const x = await providerCall(`/v2/deposits/${text(r["id"])}`);
      const data = (x["data"] ?? x) as Row;
      providerStatus = text(data["status"]) || providerStatus;
      const failure = data["failureReason"] as Row | undefined;
      detail = text(failure?.["failureCode"]) || detail;
    } catch { detail = "Provider status is temporarily unavailable; stored request shown."; }
    return { id: text(r["id"]), source: "pawaPay", kind: "deposit", status: state(providerStatus), providerStatus, amount: num(r["amount"]), currency: text(r["currency"]), method: text(r["provider"]) || "Mobile money", reference: text(r["id"]), businessId: text(r["user_id"]), businessName: "", customer: text(r["phone"]) || "Mobile-money payer", customerEmail: null, country: text(r["country"]) || null, createdAt: text(r["created_at"]), detail };
  }));
  const withdrawalRows = withdrawals.map((r): AdminTransaction => ({ id: text(r["id"]), source: "pawaPay", kind: "withdraw", status: state(text(r["status"])), providerStatus: text(r["status"]) || "pending", amount: num(r["amount"]), currency: text(r["currency"]), method: text(r["method"]) === "bank" ? "Bank withdrawal" : text(r["provider"]) || "Mobile money", reference: text(r["id"]), businessId: text(r["user_id"]), businessName: "", customer: text(r["phone"]) || text(r["account"]) || "Business withdrawal", customerEmail: null, country: text(r["country"]) || null, createdAt: text(r["created_at"]), detail: text(r["status"]) === "pending" ? "Awaiting admin review; no money sent." : "Withdrawal request" }));
  return [...depositRows, ...withdrawalRows];
}
async function ledgerRows(session: Session): Promise<AdminTransaction[]> {
  return (await listDocs(session, "transactions", 200)).map((r) => ({ id: text(r["id"]), source: "Livra" as const, kind: text(r["kind"]), status: state(text(r["status"])), providerStatus: text(r["status"]), amount: num(r["amount"]), currency: text(r["currency"]), method: text(r["method"]), reference: text(r["reference"]), businessId: text(r["user_id"]), businessName: "", customer: text(r["counterparty"]) || "—", customerEmail: null, country: null, createdAt: text(r["created_at"]), detail: "Livra ledger transaction" }));
}
async function allTransactions(session: Session): Promise<AdminTransaction[]> {
  const [profiles, whop, pawa, ledger] = await Promise.all([listDocs(session, "profiles", 200), whopPayments(), pawapayRows(session), ledgerRows(session)]);
  const names = new Map(profiles.map((p) => [text(p["id"]), text(p["business_name"]) || text(p["full_name"]) || "Unnamed business"]));
  const countries = new Map(profiles.map((p) => [text(p["id"]), text(p["country"])]));
  return [...whopRows(whop), ...pawa, ...ledger].map((t) => ({ ...t, businessName: names.get(t.businessId) ?? "Unknown business", country: t.country ?? countries.get(t.businessId) ?? null })).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/* ---------------- Overview and records ---------------- */
export async function overview(session: Session) {
  const identity = await requireAdmin(session, "overview:read");
  const [account, balances, transactions, profiles] = await Promise.all([
    adminWhop(`/accounts/${WHOP_ACCOUNT_ID}`), providerCall("/v2/wallet-balances"), allowed(identity, "transactions:read") ? allTransactions(session) : Promise.resolve([]), listDocs(session, "profiles", 200),
  ]);
  const wb = (account["balances"] ?? []) as Row[];
  const rawPawa = (balances["balances"] ?? balances["wallets"] ?? balances["data"] ?? []) as unknown;
  const pawaBalances = (Array.isArray(rawPawa) ? rawPawa : []).flatMap((v) => {
    const r = v as Row, amount = r["balance"] ?? r["availableBalance"] ?? r["currentBalance"];
    return amount === undefined ? [] : [{ country: text(r["country"]), currency: text(r["currency"]), amount: num(amount) }];
  });
  return {
    whop: { totalUsd: account["total_usd"] === null || account["total_usd"] === undefined ? null : num(account["total_usd"]), balances: wb.map((b) => ({ symbol: text(b["symbol"]), balance: text(b["balance"]), valueUsd: b["value_usd"] === null || b["value_usd"] === undefined ? null : num(b["value_usd"]), breakdown: (b["breakdown"] ?? {}) as Row })) },
    pawapay: pawaBalances,
    counts: { businesses: profiles.length, transactions: transactions.length, successful: transactions.filter((t) => t.status === "successful").length, failed: transactions.filter((t) => t.status === "failed").length, pending: transactions.filter((t) => t.status === "pending").length },
    latest: transactions.slice(0, 12),
  };
}
export async function businesses(session: Session) {
  const identity = await requireAdmin(session, "businesses:read");
  const [profiles, transactions] = await Promise.all([listDocs(session, "profiles", 200), allowed(identity, "transactions:read") ? allTransactions(session) : Promise.resolve([])]);
  return profiles.map((p) => {
    const id = text(p["id"]), own = transactions.filter((t) => t.businessId === id);
    return { id, name: text(p["business_name"]) || text(p["full_name"]) || "Unnamed business", owner: text(p["full_name"]), email: text(p["support_email"]), country: text(p["country"]), createdAt: text(p["created_at"]), status: text(p["verification_status"]) || "unverified", transactions: own.length, successful: own.filter((t) => t.status === "successful").length, failed: own.filter((t) => t.status === "failed").length };
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export async function transactions(session: Session) { await requireAdmin(session, "transactions:read"); return allTransactions(session); }
export async function customers(session: Session) {
  await requireAdmin(session, "customers:read");
  await requireAdmin(session, "transactions:read");
  const all = (await allTransactions(session)).filter((t) => t.customerEmail || t.source === "pawaPay");
  const grouped = new Map<string, AdminTransaction[]>();
  for (const t of all) { const key = t.customerEmail ?? t.customer; grouped.set(key, [...(grouped.get(key) ?? []), t]); }
  return [...grouped].map(([id, rows]) => ({ id, name: rows[0]?.customer ?? id, email: rows[0]?.customerEmail ?? null, transactions: rows.length, successful: rows.filter((t) => t.status === "successful").length, failed: rows.filter((t) => t.status === "failed").length, latest: rows[0]?.createdAt ?? "", businesses: [...new Set(rows.map((t) => t.businessName))] }));
}
export async function businessDetails(session: Session, uid: string) {
  const identity = await requireAdmin(session, "businesses:read");
  const [profile, verification, verificationFiles, wallets, cardsDesigns, links, content, bills, settlements] = await Promise.all([
    getDoc(session, "profiles", uid),
    allowed(identity, "verification:read") ? getDoc(session, "verification_requests", uid) : Promise.resolve(null),
    allowed(identity, "verification:read") ? ownerDocs(session, "verification_files", uid) : Promise.resolve([]),
    allowed(identity, "cards:read") ? ownerDocs(session, "wallets", uid) : Promise.resolve([]),
    allowed(identity, "cards:read") ? ownerDocs(session, "virtual_cards", uid) : Promise.resolve([]),
    ownerDocs(session, "payment_links", uid), ownerDocs(session, "content_items", uid),
    allowed(identity, "utilities:read") ? ownerDocs(session, "bills", uid) : Promise.resolve([]),
    allowed(identity, "settlements:read") ? ownerDocs(session, "settlement_requests", uid) : Promise.resolve([]),
  ]);
  if (!profile) throw new Error("Business not found");
  const all = allowed(identity, "transactions:read") ? (await allTransactions(session)).filter((t) => t.businessId === uid) : [];
  const cards = allowed(identity, "cards:read") ? (await adminCards(session)).filter((c) => c.ownerId === uid) : [];
  return { profile, verification, verificationFiles, wallets, cardsDesigns, links, content, bills, settlements, transactions: all, cards, canWrite: allowed(identity, "businesses:write"), canReviewVerification: allowed(identity, "verification:write") };
}
export async function utilities(session: Session) {
  await requireAdmin(session, "utilities:read");
  const [bills, prices] = await Promise.all([listDocs(session, "bills", 200), listDocs(session, "airtime_prices", 200)]);
  return { bills, prices };
}

/* ---------------- Real cards and reviews ---------------- */
export async function adminCards(session: Session): Promise<AdminCard[]> {
  await requireAdmin(session, "cards:read");
  const r = await adminWhop(`/cards?account_id=${WHOP_ACCOUNT_ID}`) as { data?: Row[] };
  return (r.data ?? []).map((c) => {
    const name = text(c["name"]), match = name.match(/ · LV-(.+)$/);
    return { id: text(c["id"]), name: whopCardLabel(name), ownerId: match?.[1] ?? "", status: text(c["status"]) || "pending", issued: c["issued"] === true, last4: text(c["last4"]) || null, limit: (c["limit"] as Row | null)?.["amount"] === undefined ? null : num((c["limit"] as Row)["amount"]), createdAt: text(c["created_at"]) || null };
  });
}
export async function setCardState(session: Session, id: string, action: "freeze" | "unfreeze" | "cancel") {
  await requireAdmin(session, "cards:write");
  const cards = await adminCards(session);
  if (!cards.some((c) => c.id === id)) throw new Error("Card not found");
  await adminWhop(`/cards/${id}`, { method: "PATCH", body: { account_id: WHOP_ACCOUNT_ID, ...(action === "cancel" ? { canceled: true } : { frozen: action === "freeze" }) } });
  return { ok: true };
}
export async function reviewVerification(session: Session, uid: string, decision: "verified" | "unverified") {
  await requireAdmin(session, "verification:write");
  const [application, profile] = await Promise.all([getDoc(session, "verification_requests", uid), getDoc(session, "profiles", uid)]);
  if (text(application?.["status"]) !== "submitted" || text(profile?.["verification_status"]) !== "pending") throw new Error("This verification is not awaiting review");
  await patchDoc(session, "profiles", uid, { verification_status: decision });
  return { ok: true };
}
export async function updateBusiness(session: Session, uid: string, value: { business_name?: string | undefined; support_email?: string | undefined; website?: string | undefined }) {
  await requireAdmin(session, "businesses:write");
  const clean = Object.fromEntries(Object.entries(value).filter(([, v]) => typeof v === "string" && v.trim()).map(([k, v]) => [k, String(v).trim()]));
  if (!Object.keys(clean).length) throw new Error("Enter a business detail to update");
  await patchDoc(session, "profiles", uid, clean);
  return { ok: true };
}
export async function setLinkActive(session: Session, id: string, active: boolean) {
  await requireAdmin(session, "businesses:write");
  await patchDoc(session, "payment_links", id, { active });
  return { ok: true };
}
export async function settlements(session: Session) {
  await requireAdmin(session, "settlements:read");
  const [withdrawals, accounts] = await Promise.all([listDocs(session, "withdrawal_requests", 200), listDocs(session, "settlement_requests", 200)]);
  return { withdrawals, accounts };
}
export async function reviewSettlement(session: Session, table: "withdrawal_requests" | "settlement_requests", id: string, decision: "approved" | "rejected") {
  await requireAdmin(session, "settlements:write");
  const row = await getDoc(session, table, id);
  if (!row || text(row["status"]) !== "pending") throw new Error("This request is not awaiting review");
  await patchDoc(session, table, id, { status: decision, reviewed_by: session.uid, reviewed_at: new Date().toISOString() });
  return { ok: true };
}

/* ---------------- Management team ---------------- */
function requireOwner(identity: AdminIdentity) { if (!identity.main) throw new Error("Only the main admin can manage the management team"); }
export async function team(session: Session): Promise<AdminTeamMember[]> {
  const identity = await adminIdentity(session); requireOwner(identity);
  return (await listDocs(session, "admin_team", 200)).map((r) => ({ email: text(r["id"]), uid: text(r["uid"]), role: text(r["role"]) as AdminRole, access: validPermissions(r["access"]), status: text(r["status"]) as AdminTeamMember["status"] })).sort((a, b) => a.email.localeCompare(b.email));
}
export async function saveTeam(session: Session, value: AdminTeamMember, isNew: boolean) {
  const identity = await adminIdentity(session); requireOwner(identity);
  const email = value.email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email === ADMIN_EMAIL) throw new Error("Enter a different valid team email");
  if (!(ADMIN_ROLES as readonly string[]).includes(value.role) || !["invited", "active", "disabled"].includes(value.status)) throw new Error("Invalid team role or status");
  const access = validPermissions(value.access);
  const existing = await getDoc(session, "admin_team", email);
  if (isNew || !existing) {
    if (existing) throw new Error("This team member already exists");
    await createDoc(session, "admin_team", email, { uid: "", role: value.role, access, status: "invited" });
  } else {
    await patchDoc(session, "admin_team", email, { uid: text(existing["uid"]), role: value.role, access, status: value.status });
  }
  return { ok: true };
}
export async function removeTeam(session: Session, email: string) {
  const identity = await adminIdentity(session); requireOwner(identity);
  if (email.toLowerCase() === ADMIN_EMAIL) throw new Error("The main admin cannot be removed");
  await deleteDoc(session, "admin_team", email.toLowerCase());
  return { ok: true };
}
export async function acceptTeam(session: Session) {
  if (session.email === ADMIN_EMAIL) return { ok: true };
  const row = await getDoc(session, "admin_team", session.email);
  if (!row || text(row["status"]) !== "invited" || text(row["uid"]) !== "") throw new Error("No admin invitation is waiting for this account");
  await patchDoc(session, "admin_team", session.email, { uid: session.uid, status: "active" });
  return { ok: true };
}

/* ---------------- Real Whop community chat ---------------- */
const channelId = (id: string) => /^[A-Za-z0-9_-]{3,160}$/.test(id.trim());
export async function community(session: Session, selected?: string) {
  const identity = await requireAdmin(session, "community:read");
  const settings = await getDoc(session, "admin_settings", "community");
  const channel = (selected || text(settings?.["channel_id"])).trim();
  const listed = await adminWhop(`/channels?kind=community&account_id=${WHOP_ACCOUNT_ID}&first=100`) as { data?: Row[] };
  if (!channel) return { channels: listed.data ?? [], channel: null, messages: [], canWrite: allowed(identity, "community:write"), canSettings: allowed(identity, "settings:write") };
  if (!channelId(channel)) throw new Error("Enter a valid Whop channel or experience ID");
  const [details, messages] = await Promise.all([
    adminWhop(`/channels/${encodeURIComponent(channel)}`),
    adminWhop(`/messages?channel_id=${encodeURIComponent(channel)}&first=50&order=created_at&direction=desc`) as Promise<{ data?: Row[] }>,
  ]);
  return { channels: listed.data ?? [], channel: details as Row, messages: (messages.data ?? []).map((m) => ({ id: text(m["id"]), content: text(m["plain_content"]) || text(m["content"]), author: (m["author"] ?? null) as Row | null, createdAt: text(m["created_at"]), deletedAt: text(m["deleted_at"]) || null })), canWrite: allowed(identity, "community:write"), canSettings: allowed(identity, "settings:write") };
}
export async function saveCommunityChannel(session: Session, channel: string) {
  await requireAdmin(session, "settings:write");
  if (!channelId(channel)) throw new Error("Enter a valid Whop channel or experience ID");
  await patchDoc(session, "admin_settings", "community", { channel_id: channel.trim(), updated_by: session.uid, updated_at: new Date().toISOString() });
  return { ok: true };
}
export async function sendCommunityMessage(session: Session, channel: string, content: string, key: string) {
  await requireAdmin(session, "community:write");
  if (!channelId(channel) || !content.trim() || content.length > 5000) throw new Error("Enter a message of up to 5,000 characters");
  const message = await adminWhop("/messages", { method: "POST", idem: key, body: { channel_id: channel.trim(), content: content.trim() } });
  return { id: text(message["id"]) };
}
