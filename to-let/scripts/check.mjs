// Self-check for filter + yield logic: `node scripts/check.mjs`
import assert from "node:assert/strict";
import { computeYield, filterProperties, homesIn, neighborhoods, properties } from "../src/lib/data.ts";
import { formatPhoneForApi, isBdMobile, isEmail, isPhone, normalizeBdMobile, passwordProblem, passwordScore, safeNext, validate } from "../src/lib/validate.ts";

const all = { q: "", category: "all", beds: 0 };
assert.equal(filterProperties(properties, all).length, properties.length);
assert.ok(filterProperties(properties, { ...all, q: "  GULSHAN " }).every((p) => p.neighborhood === "Gulshan"));
assert.ok(filterProperties(properties, { ...all, category: "house", beds: 5 }).every((p) => p.category === "house" && p.beds >= 5));
assert.equal(filterProperties(properties, { ...all, q: "nowhere" }).length, 0);

const y = computeYield(12_000_000, 100_000, 0, 0);
assert.equal(y.grossYield, 10);
assert.equal(y.netYield, 10);
assert.equal(computeYield(0, 1, 0, 0).grossYield, 0);
assert.ok(Math.abs(computeYield(12_000_000, 100_000, 10, 50).monthlyNet - 45_000) < 1e-6);
for (const ok of ["01712345678", "01712-345678", "+8801912345678", "8801312345678"]) assert.ok(isBdMobile(ok), ok);
for (const bad of ["0171234567", "01212345678", "1712345678", "+8801712345", "abc"]) assert.ok(!isBdMobile(bad), bad);
assert.ok(isEmail("a@b.co") && !isEmail("a@b") && !isEmail("a b@c.com"));
assert.deepEqual(validate({ name: " " }, { name: (v) => (v ? null : "req") }), { name: "req" });
assert.deepEqual(validate({ name: "Rafi" }, { name: (v) => (v ? null : "req") }), {});
assert.equal(new Set(neighborhoods.map((n) => n.slug)).size, neighborhoods.length);
assert.equal(neighborhoods.reduce((n, a) => n + homesIn(a.name).length, 0), properties.length, "every home belongs to a guide");
assert.equal(normalizeBdMobile("+880 1712-345678"), "01712345678");
assert.equal(normalizeBdMobile("01712 345678"), "01712345678");
assert.ok(isPhone("+15551234567") && isPhone("+8801712345678") && isPhone("01712345678"));
assert.ok(!isPhone("abc") && !isPhone("12345"));
assert.equal(formatPhoneForApi("01712345678"), "+8801712345678");
assert.equal(formatPhoneForApi("+15551234567"), "+15551234567");
assert.equal(passwordScore("short1"), 0);
assert.ok(passwordScore("Abcdefgh1234!") > passwordScore("abcdefgh"));
assert.ok(passwordProblem("abcdefgh") && passwordProblem("12345678") && !passwordProblem("abcd1234"));
for (const bad of [null, "", "https://evil.com", "//evil.com", "/\\evil.com", "javascript:alert(1)"]) assert.equal(safeNext(bad), "/", String(bad));
assert.equal(safeNext("/saved?x=1"), "/saved?x=1");
console.log("ok");
