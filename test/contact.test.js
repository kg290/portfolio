import assert from "node:assert/strict";
import { test } from "node:test";
import handler from "../api/contact.js";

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

test("a JSON body that is not an object is a bad request, not a crash", async () => {
  assert.equal((await call("POST", null)).status, 400);
});

test("only POST is accepted", async () => {
  const out = await call("GET");
  assert.equal(out.status, 405);
  assert.equal(out.headers.Allow, "POST");
});
