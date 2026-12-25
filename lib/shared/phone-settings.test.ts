import { test } from "node:test";
import assert from "node:assert/strict";
import { parseDisplayName, parseSimNumber } from "./phone-settings.ts";

test("display name trims, allows Arabic, empty clears, over 40 is invalid", () => {
  assert.equal(parseDisplayName("  هاتف   العمل "), "هاتف العمل");
  assert.equal(parseDisplayName(""), null);
  assert.equal(parseDisplayName("   "), null);
  assert.equal(parseDisplayName("ا".repeat(40)), "ا".repeat(40));
  assert.equal(parseDisplayName("ا".repeat(41)), undefined);
  assert.equal(parseDisplayName(42), undefined);
});

test("sim number keeps optional +, strips separators, empty clears, bad shapes invalid", () => {
  assert.equal(parseSimNumber("+967 774-977-606"), "+967774977606");
  assert.equal(parseSimNumber("0774977606"), "0774977606");
  assert.equal(parseSimNumber(""), null);
  assert.equal(parseSimNumber("123456"), undefined);
  assert.equal(parseSimNumber("+1234567890123456"), undefined);
  assert.equal(parseSimNumber("abc1234567"), undefined);
  assert.equal(parseSimNumber(null), undefined);
});

import { parseLocale, parseTimezone, parseGeo, phoneIdentity } from "./phone-settings.ts";

test("locale/timezone allowlists and geo ranges", () => {
  assert.equal(parseLocale("ar-YE"), "ar-YE");
  assert.equal(parseLocale("fr-FR"), undefined);
  assert.equal(parseTimezone("Asia/Aden"), "Asia/Aden");
  assert.equal(parseTimezone("Mars/Olympus"), undefined);
  assert.deepEqual(parseGeo("12.7855", "45.0187"), { lat: 12.7855, lng: 45.0187 });
  assert.equal(parseGeo("91", "0"), undefined);
  assert.equal(parseGeo("", "45"), undefined);
  assert.equal(parseGeo("abc", "45"), undefined);
});

test("display name rejects shell metacharacters", () => {
  assert.equal(parseDisplayName("هاتف 'العمل'"), undefined);
  assert.equal(parseDisplayName("a;rm"), undefined);
  assert.equal(parseDisplayName("هاتف العمل 2"), "هاتف العمل 2");
});

test("identity defaults are Arabic/Aden, saved values win", () => {
  assert.deepEqual(phoneIdentity({}, "phone-aaaa"), {
    phoneNumber: null, deviceName: "phone-aaaa", locale: "ar-YE",
    timezone: "Asia/Aden", geoLat: 12.7855, geoLng: 45.0187 });
  assert.equal(phoneIdentity({ display_name: "هاتفي", locale: "ar-EG" }, "phone-aaaa").deviceName, "هاتفي");
  assert.equal(phoneIdentity({ locale: "xx" }, "phone-aaaa").locale, "ar-YE");
});
