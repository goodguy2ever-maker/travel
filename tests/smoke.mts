import assert from "node:assert/strict";
import {
  escapeCsvCell,
  isPassportExpiringSoon,
  normalizePhone,
  slugify,
} from "../src/lib/utils.ts";
import { checkRateLimit, validateImageUpload } from "../src/lib/security/rate-limit.ts";
import {
  canAccessCrm,
  canExportCrmData,
  type StaffSession,
} from "../src/lib/auth/rbac.ts";

// 1. Phone, slug & CSV formula injection guards
assert.equal(normalizePhone("+998 (90) 123-45-67"), "+998901234567");
assert.equal(slugify("  Samarkand & Bukhara 2026!  "), "samarkand-bukhara-2026");
assert.equal(escapeCsvCell('hello, "world"'), '"hello, ""world"""');

// 2. Passport < 180-day warning relative to departure date
assert.equal(isPassportExpiringSoon("2027-01-01", "2026-10-01"), true);
assert.equal(isPassportExpiringSoon("2028-01-01", "2026-10-01"), false);
assert.equal(isPassportExpiringSoon(null, "2026-10-01"), false);

// 3. Rate-limit & image upload validation
for (let i = 0; i < 3; i += 1) {
  assert.equal(checkRateLimit("smoke:test", 3, 60_000).allowed, true);
}
assert.equal(checkRateLimit("smoke:test", 3, 60_000).allowed, false);
assert.equal(
  validateImageUpload({ type: "image/webp", size: 1024, name: "tour.webp" }).valid,
  true
);
assert.equal(
  validateImageUpload({ type: "application/pdf", size: 1024, name: "bad.pdf" }).valid,
  false
);

// 4. CRM RBAC & database anti-theft export checks
const baseStaff: Omit<StaffSession, "role" | "crmEnabled" | "crmRole" | "canExportCrm"> = {
  userId: "u1",
  email: "staff@dilrabo.com",
  fullName: "Staff",
  branchCode: "tashkent",
  isDemoMode: false,
};
assert.equal(
  canAccessCrm({ ...baseStaff, role: "content_manager", crmEnabled: true, crmRole: "manager", canExportCrm: true }),
  false
);
assert.equal(
  canAccessCrm({ ...baseStaff, role: "manager", crmEnabled: false, crmRole: "none", canExportCrm: false }),
  false
);
assert.equal(
  canAccessCrm({ ...baseStaff, role: "manager", crmEnabled: true, crmRole: "manager", canExportCrm: false }),
  true
);
assert.equal(
  canExportCrmData({ ...baseStaff, role: "manager", crmEnabled: true, crmRole: "manager", canExportCrm: false }),
  false
);
assert.equal(
  canExportCrmData({ ...baseStaff, role: "admin", crmEnabled: true, crmRole: "director", canExportCrm: true }),
  true
);

console.log("ponytail smoke check passed");
