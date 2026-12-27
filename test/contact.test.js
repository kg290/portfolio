import assert from "node:assert/strict";
import { test } from "node:test";
import handler from "../api/contact.js";
import { validateContact } from "../src/contactValidation.js";
import worker from "../worker/index.js";

for (const key of ["POSTGRES_URL", "DATABASE_URL", "DATABASE_POSTGRES_URL"]) delete process.env[key];

// A stand-in for the Vercel response object; no database is configured, so any test that reached it would get a 500.
function call(method, body) {
  const out = { status: 200, headers: {}, body: null };
  const res = {
    setHeader: (name, value) => { out.headers[name] = value; },
    status: (code) => { out.status = code; return res; },
    json: (data) => { out.body = data; return res; },
  };
  return handler({ method, headers: {}, body: JSON.stringify(body) }, res).then(() => out);
}

const valid = { name: "Ada Lovelace", email: "ada@example.com", message: "Hello there, a real message." };

test("contact errors identify the field that needs attention", () => {
  for (const [field, value] of [
    ["name", " "], ["name", "x".repeat(141)],
    ["email", "ada@invalid"], ["email", "a".repeat(181) + "@example.com"],
    ["message", "short"], ["message", "x".repeat(4001)],
  ]) {
    const result = validateContact({ ...valid, [field]: value });
    assert.equal(result.field, field);
    assert.ok(result.error);
  }
});

test("a bot that fills the hidden field is told it worked and nothing is stored", async () => {
  const out = await call("POST", { ...valid, company: "Spam Inc" });
  assert.equal(out.status, 200);
  assert.equal(out.body.ok, true);
});

test("invalid fields are rejected before the database", async () => {
  assert.equal((await call("POST", { ...valid, name: "A" })).status, 400);
  assert.equal((await call("POST", { ...valid, email: "not-an-email" })).status, 400);
  assert.equal((await call("POST", { ...valid, message: "short" })).status, 400);
});

test("contact fields cannot be silently shortened or coerced", async () => {
  for (const fields of [
    { name: "x".repeat(141) },
    { email: "a".repeat(181) + "@test.com.mx" },
    { message: "x".repeat(4001) },
    { source: "x".repeat(81) },
    { name: ["Ada"] },
    { company: {} },
    { email: ["ada@example.com"] },
    { message: { text: "Hello there" } },
    { message: "Contains\0a zero" },
    { source: "invalid\0source" },
    { email: "ada@invalid@example.com" },
  ]) {
    const result = await call("POST", { ...valid, ...fields });
    assert.equal(result.status, 400, Object.keys(fields)[0]);
    assert.equal(result.body.ok, false);
  }
});

test("a valid contact at the size limits is preserved after trimming", () => {
  const name = "n".repeat(140);
  const email = "a".repeat(181) + "@test.com";
  const message = "x".repeat(4000);
  assert.deepEqual(validateContact({ name, email, message: " " + message + " " }), {
    name, email, message, source: "portfolio-contact-form",
  });
});

test("the Worker forwards malformed payloads, honeypots and method errors to the contact handler", async () => {
  const request = (body, method = "POST") =>
    worker.fetch(new Request("https://example.com/api/contact", { method, body }), {});
  const invalid = await request(JSON.stringify({ ...valid, message: "x".repeat(4001) }));
  assert.equal(invalid.status, 400);
  assert.equal((await invalid.json()).ok, false);
  assert.equal((await request("{bad json")).status, 400);
  assert.equal((await request(JSON.stringify({ company: "Spam Inc" }))).status, 200);
  const get = await request(undefined, "GET");
  assert.equal(get.status, 405);
  assert.equal(get.headers.get("Allow"), "POST");
});

test("a JSON body that is not an object is a bad request, not a crash", async () => {
  assert.equal((await call("POST", null)).status, 400);
});

test("only POST is accepted", async () => {
  const out = await call("GET");
  assert.equal(out.status, 405);
  assert.equal(out.headers.Allow, "POST");
});
