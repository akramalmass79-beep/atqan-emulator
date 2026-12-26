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
