import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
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
import {
  extractDocxParagraphs,
  parseTourFromDocxLines,
} from "../src/lib/tours/docx-import.ts";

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

// 5. Minimal .docx ZIP extraction & tour parser verification
function buildSyntheticDocx(xmlText: string): Buffer {
  const name = Buffer.from("word/document.xml", "utf8");
  const compressed = deflateRawSync(Buffer.from(xmlText, "utf8"));
  const lh = Buffer.alloc(30 + name.length);
  lh.writeUInt32LE(0x04034b50, 0);
  lh.writeUInt16LE(20, 4);
  lh.writeUInt16LE(8, 8);
  lh.writeUInt32LE(compressed.length, 18);
  lh.writeUInt32LE(Buffer.byteLength(xmlText), 22);
  lh.writeUInt16LE(name.length, 26);
  name.copy(lh, 30);

  const cd = Buffer.alloc(46 + name.length);
  cd.writeUInt32LE(0x02014b50, 0);
  cd.writeUInt16LE(20, 4);
  cd.writeUInt16LE(20, 6);
  cd.writeUInt16LE(8, 10);
  cd.writeUInt32LE(compressed.length, 20);
  cd.writeUInt32LE(Buffer.byteLength(xmlText), 24);
  cd.writeUInt16LE(name.length, 28);
  cd.writeUInt32LE(0, 42);
  name.copy(cd, 46);

  const cdOffset = lh.length + compressed.length;
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(1, 8);
  eocd.writeUInt16LE(1, 10);
  eocd.writeUInt32LE(cd.length, 12);
  eocd.writeUInt32LE(cdOffset, 16);

  return Buffer.concat([lh, compressed, cd, eocd]);
}

const sampleXml = `<w:document><w:body>
  <w:p><w:r><w:t>Тур в Стамбул из Ферганы</w:t></w:r></w:p>
  <w:p><w:r><w:t>Город: Стамбул</w:t></w:r></w:p>
  <w:p><w:r><w:t>Длительность: 5 дней / 4 ночи</w:t></w:r></w:p>
  <w:p><w:r><w:t>Цена: $790 USD</w:t></w:r></w:p>
  <w:p><w:r><w:t>Отель: Taksim Star 4* BB</w:t></w:r></w:p>
  <w:p><w:r><w:t>День 1: Прилёт и трансфер</w:t></w:r></w:p>
  <w:p><w:r><w:t>Встреча в аэропорту и заселение.</w:t></w:r></w:p>
  <w:p><w:r><w:t>День 2: Старый город</w:t></w:r></w:p>
  <w:p><w:r><w:t>Экскурсия по историческому центру.</w:t></w:r></w:p>
  <w:p><w:r><w:t>В стоимость включено:</w:t></w:r></w:p>
  <w:p><w:r><w:t>- Авиаперелёт туда и обратно</w:t></w:r></w:p>
  <w:p><w:r><w:t>Не включено:</w:t></w:r></w:p>
  <w:p><w:r><w:t>- Личные расходы</w:t></w:r></w:p>
</w:body></w:document>`;

const parsedDocx = parseTourFromDocxLines(extractDocxParagraphs(buildSyntheticDocx(sampleXml)));
assert.equal(parsedDocx.title, "Тур в Стамбул из Ферганы");
assert.equal(parsedDocx.city, "Стамбул");
assert.equal(parsedDocx.days, 5);
assert.equal(parsedDocx.nights, 4);
assert.equal(parsedDocx.basePrice, 790);
assert.equal(parsedDocx.currency, "USD");
assert.equal(parsedDocx.hotelCategory, "4*");
assert.equal(parsedDocx.mealPlan, "BB");
assert.equal(parsedDocx.itinerary.length, 2);
assert.equal(parsedDocx.includedItems[0], "Авиаперелёт туда и обратно");
assert.equal(parsedDocx.excludedItems[0], "Личные расходы");

console.log("ponytail smoke check passed");
