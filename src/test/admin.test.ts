import { describe, expect, it } from "vitest";
import { ADMIN_EMAIL, ADMIN_PERMISSIONS, adminRoleAccess, permissionAllowed } from "@/lib/admin";

describe("admin roles and permissions", () => {
  it("gives the main admin every permission", () => {
    for (const permission of ADMIN_PERMISSIONS) expect(permissionAllowed({ main: true, access: [] }, permission)).toBe(true);
  });
  it("keeps viewers read-only", () => {
    const access = adminRoleAccess("Viewer");
    expect(access).toContain("businesses:read");
    expect(access).not.toContain("businesses:write");
    expect(access).not.toContain("cards:write");
    expect(access).not.toContain("settlements:write");
    expect(access).not.toContain("verification:write");
  });
  it("allows finance to manage cards and settlements but not verification", () => {
    const access = adminRoleAccess("Finance");
    expect(access).toContain("cards:write");
    expect(access).toContain("settlements:write");
    expect(access).not.toContain("verification:write");
    expect(access).not.toContain("community:write");
  });
  it("fails closed for an unknown role", () => {
    expect(adminRoleAccess("Owner")).toEqual([]);
  });
  it("uses the confirmed owner email", () => {
    expect(ADMIN_EMAIL).toBe("nexusplatformafrica@gmail.com");
  });
});
