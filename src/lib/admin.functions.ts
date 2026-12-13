import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { ADMIN_PERMISSIONS, ADMIN_ROLES } from "./admin";

const firebaseBearer = createMiddleware({ type: "function" }).client(async ({ next }) => {
  const { firebaseIdToken } = await import("./db");
  const token = await firebaseIdToken();
  return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
});
async function session() {
  setResponseHeader("Cache-Control", "no-store");
  const { verifyFirebase } = await import("./pawapay.server");
  return verifyFirebase(getRequestHeader("authorization"));
}
const uid = z.string().regex(/^[A-Za-z0-9_-]{1,128}$/);
const recordId = z.string().trim().min(1).max(180).regex(/^[A-Za-z0-9_@.-]+$/);
const channel = z.string().trim().min(3).max(160).regex(/^[A-Za-z0-9_-]+$/);
const teamInput = z.object({
  email: z.string().trim().email().max(255), uid: z.string().max(128),
  role: z.enum(ADMIN_ROLES), access: z.array(z.enum(ADMIN_PERMISSIONS)).max(ADMIN_PERMISSIONS.length),
  status: z.enum(["invited", "active", "disabled"]), isNew: z.boolean(),
});

export const getAdminAccess = createServerFn({ method: "GET" }).middleware([firebaseBearer]).handler(async () => {
  const s = await session(); const { adminIdentity } = await import("./admin.server"); return adminIdentity(s);
});
export const acceptAdminTeam = createServerFn({ method: "POST" }).middleware([firebaseBearer]).handler(async () => {
  const s = await session(); const { acceptTeam } = await import("./admin.server"); return acceptTeam(s);
});
export const getAdminOverview = createServerFn({ method: "GET" }).middleware([firebaseBearer]).handler(async () => {
  const s = await session(); const { overview } = await import("./admin.server"); return overview(s);
});
export const getAdminBusinesses = createServerFn({ method: "GET" }).middleware([firebaseBearer]).handler(async () => {
  const s = await session(); const { businesses } = await import("./admin.server"); return businesses(s);
});
export const getAdminBusiness = createServerFn({ method: "POST" }).middleware([firebaseBearer]).inputValidator((d) => z.object({ id: uid }).parse(d)).handler(async ({ data }) => {
  const s = await session(); const { businessDetails } = await import("./admin.server"); return businessDetails(s, data.id);
});
export const getAdminTransactions = createServerFn({ method: "GET" }).middleware([firebaseBearer]).handler(async () => {
  const s = await session(); const { transactions } = await import("./admin.server"); return transactions(s);
});
export const getAdminCustomers = createServerFn({ method: "GET" }).middleware([firebaseBearer]).handler(async () => {
  const s = await session(); const { customers } = await import("./admin.server"); return customers(s);
});
export const getAdminUtilities = createServerFn({ method: "GET" }).middleware([firebaseBearer]).handler(async () => {
  const s = await session(); const { utilities } = await import("./admin.server"); return utilities(s);
});
export const getAdminCards = createServerFn({ method: "GET" }).middleware([firebaseBearer]).handler(async () => {
  const s = await session(); const { adminCards } = await import("./admin.server"); return adminCards(s);
});
export const setAdminCardState = createServerFn({ method: "POST" }).middleware([firebaseBearer]).inputValidator((d) => z.object({ id: z.string().regex(/^icrd_[A-Za-z0-9]{6,40}$/), action: z.enum(["freeze", "unfreeze", "cancel"]) }).parse(d)).handler(async ({ data }) => {
  const s = await session(); const { setCardState } = await import("./admin.server"); return setCardState(s, data.id, data.action);
});
export const reviewAdminVerification = createServerFn({ method: "POST" }).middleware([firebaseBearer]).inputValidator((d) => z.object({ id: uid, decision: z.enum(["verified", "unverified"]) }).parse(d)).handler(async ({ data }) => {
  const s = await session(); const { reviewVerification } = await import("./admin.server"); return reviewVerification(s, data.id, data.decision);
});
export const updateAdminBusiness = createServerFn({ method: "POST" }).middleware([firebaseBearer]).inputValidator((d) => z.object({ id: uid, business_name: z.string().trim().min(2).max(120).optional(), support_email: z.string().trim().email().max(255).optional(), website: z.string().trim().url().max(500).optional() }).parse(d)).handler(async ({ data }) => {
  const s = await session(); const { id, ...value } = data; const { updateBusiness } = await import("./admin.server"); return updateBusiness(s, id, value);
});
export const setAdminLinkActive = createServerFn({ method: "POST" }).middleware([firebaseBearer]).inputValidator((d) => z.object({ id: recordId, active: z.boolean() }).parse(d)).handler(async ({ data }) => {
  const s = await session(); const { setLinkActive } = await import("./admin.server"); return setLinkActive(s, data.id, data.active);
});
export const getAdminSettlements = createServerFn({ method: "GET" }).middleware([firebaseBearer]).handler(async () => {
  const s = await session(); const { settlements } = await import("./admin.server"); return settlements(s);
});
export const reviewAdminSettlement = createServerFn({ method: "POST" }).middleware([firebaseBearer]).inputValidator((d) => z.object({ table: z.enum(["withdrawal_requests", "settlement_requests"]), id: recordId, decision: z.enum(["approved", "rejected"]) }).parse(d)).handler(async ({ data }) => {
  const s = await session(); const { reviewSettlement } = await import("./admin.server"); return reviewSettlement(s, data.table, data.id, data.decision);
});
export const getAdminTeam = createServerFn({ method: "GET" }).middleware([firebaseBearer]).handler(async () => {
  const s = await session(); const { team } = await import("./admin.server"); return team(s);
});
export const saveAdminTeam = createServerFn({ method: "POST" }).middleware([firebaseBearer]).inputValidator((d) => teamInput.parse(d)).handler(async ({ data }) => {
  const s = await session(); const { isNew, ...value } = data; const { saveTeam } = await import("./admin.server"); return saveTeam(s, value, isNew);
});
export const removeAdminTeam = createServerFn({ method: "POST" }).middleware([firebaseBearer]).inputValidator((d) => z.object({ email: z.string().trim().email() }).parse(d)).handler(async ({ data }) => {
  const s = await session(); const { removeTeam } = await import("./admin.server"); return removeTeam(s, data.email);
});
export const getAdminCommunity = createServerFn({ method: "POST" }).middleware([firebaseBearer]).inputValidator((d) => z.object({ channel: channel.optional() }).parse(d)).handler(async ({ data }) => {
  const s = await session(); const { community } = await import("./admin.server"); return community(s, data.channel);
});
export const saveAdminCommunityChannel = createServerFn({ method: "POST" }).middleware([firebaseBearer]).inputValidator((d) => z.object({ channel }).parse(d)).handler(async ({ data }) => {
  const s = await session(); const { saveCommunityChannel } = await import("./admin.server"); return saveCommunityChannel(s, data.channel);
});
export const sendAdminCommunityMessage = createServerFn({ method: "POST" }).middleware([firebaseBearer]).inputValidator((d) => z.object({ channel, content: z.string().min(1).max(5000), key: z.uuid() }).parse(d)).handler(async ({ data }) => {
  const s = await session(); const { sendCommunityMessage } = await import("./admin.server"); return sendCommunityMessage(s, data.channel, data.content, data.key);
});
