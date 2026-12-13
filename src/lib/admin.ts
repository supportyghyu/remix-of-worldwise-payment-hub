export const ADMIN_EMAIL = "nexusplatformafrica@gmail.com";

export const ADMIN_PERMISSIONS = [
  "overview:read", "businesses:read", "businesses:write", "transactions:read", "customers:read",
  "utilities:read", "cards:read", "cards:write", "settlements:read", "settlements:write",
  "verification:read", "verification:write", "community:read", "community:write", "settings:read", "settings:write",
] as const;
export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];
export const ADMIN_ROLES = ["Manager", "Finance", "Support", "Viewer", "Custom"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

const ALL = [...ADMIN_PERMISSIONS];
export const ADMIN_ROLE_ACCESS: Record<Exclude<AdminRole, "Custom">, AdminPermission[]> = {
  Manager: ALL.filter((p) => p !== "settings:write"),
  Finance: ["overview:read", "businesses:read", "transactions:read", "customers:read", "cards:read", "cards:write", "settlements:read", "settlements:write", "verification:read", "utilities:read", "settings:read"],
  Support: ["overview:read", "businesses:read", "transactions:read", "customers:read", "utilities:read", "verification:read", "community:read", "community:write", "settings:read"],
  Viewer: ["overview:read", "businesses:read", "transactions:read", "customers:read", "utilities:read", "cards:read", "settlements:read", "verification:read", "community:read", "settings:read"],
};
export function adminRoleAccess(role: string): AdminPermission[] {
  return role === "Custom" ? [] : (ADMIN_ROLE_ACCESS as Record<string, AdminPermission[]>)[role] ? [...(ADMIN_ROLE_ACCESS as Record<string, AdminPermission[]>)[role]!] : [];
}
export function permissionAllowed(identity: { main: boolean; access: string[] }, permission: AdminPermission): boolean {
  return identity.main || identity.access.includes(permission);
}

export type AdminIdentity = { uid: string; email: string; main: boolean; role: string; status: string; access: AdminPermission[] };
export type AdminTransaction = {
  id: string; source: "Whop" | "pawaPay" | "Livra"; kind: string; status: "successful" | "failed" | "pending";
  providerStatus: string; amount: number; currency: string; method: string; reference: string;
  businessId: string; businessName: string; customer: string; customerEmail: string | null; country: string | null;
  createdAt: string; detail: string; originalAmount?: number; originalCurrency?: string;
};
export type AdminTeamMember = { email: string; uid: string; role: AdminRole; access: AdminPermission[]; status: "invited" | "active" | "disabled" };
export type AdminCard = { id: string; name: string; ownerId: string; status: string; issued: boolean; last4: string | null; limit: number | null; createdAt: string | null };

export const BUSINESS_SECTIONS = [
  ["overview", "Overview"], ["wallet", "Wallet"], ["cards", "Cards"], ["transactions", "Transactions"],
  ["links", "Payment links"], ["content", "Content"], ["verification", "Verification"], ["customers", "Customers"], ["settings", "Settings"],
] as const;
