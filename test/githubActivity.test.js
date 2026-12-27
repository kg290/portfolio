import assert from "node:assert/strict";
import { test } from "node:test";
import { loadActivity, selectActivity } from "../src/githubActivity.js";

function pull(repo, number, changes) {
  return {
    html_url: `https://github.com/${repo}/pull/${number}`,
    number, user: { login: "kg290" }, pull_request: {}, title: "Fix playback",
    updated_at: "2026-12-25T10:00:00Z", state: "open", draft: false, ...changes,
  };
}

const pr = pull("kornia/kornia-rs", 1352);
const response = (items) => Response.json({ incomplete_results: false, items });

function browser(t, reply) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "sessionStorage", previous);
    else delete globalThis.sessionStorage;
  });
  const storage = new Map();
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
  });
  let now = Date.parse("2026-12-27T00:00:00Z");
  t.mock.method(Date, "now", () => now);
  const fetch = t.mock.method(globalThis, "fetch", async (url, options) => {
    const query = new URL(url).searchParams.get("q");
    return reply(query.includes("is:merged"), options);
  });
  return { storage, fetch, advance: minutes => { now += minutes * 60_000; } };
}

test("merged wins a race with open, and only genuine public PR links survive", async (t) => {
  browser(t, merged => response(merged ? [
    { ...pr, state: "closed" },
    pull("org/project", 23, { state: "closed", pull_request: { merged_at: null } }),
  ] : [
    pr, pull("org/project", 15), { ...pr, number: 20 },
    pull("org/project", 16, { pull_request: null }),
    pull("org/project", 17, { user: { login: "other" } }),
    pull("org/project", 18, { html_url: "https://malicious.invalid/org/project/pull/18" }),
    pull("org/project", 19, { state: "closed" }),
    pull("org/project", 20, { draft: true }),
    pull("org/..", 21), pull("org/project", -2), pull("-/sample", 22),
  ]));
  const { items } = await loadActivity();
  assert.deepEqual(items.map(({ repo, number, status }) => [repo, number, status]).sort(), [
    ["kornia/kornia-rs", 1352, "merged"], ["org/project", 15, "open"],
  ]);
});

test("filter by status before choosing the latest entry per repository, up to four", () => {
  const items = ["a", "b", "c", "d", "e", "E"].map((repo, i) => ({
    repo: `org/${repo}`, updatedAt: `2026-12-0${i + 1}T10:00:00Z`, status: i === 5 ? "merged" : "open",
  }));
  const repos = filter => selectActivity(items, filter).map(item => item.repo);
  assert.deepEqual(repos("recent"), ["org/E", "org/d", "org/c", "org/b"]);
  assert.deepEqual(repos("open"), ["org/e", "org/d", "org/c", "org/b"]);
  assert.deepEqual(repos("merged"), ["org/E"]);
});

test("concurrent readers share two public searches and cache only normalized data for 15 minutes", async (t) => {
  const { storage, fetch, advance } = browser(t, merged => response(merged ? [] : [pr]));
  const [a, b] = await Promise.all([loadActivity(), loadActivity()]);
  assert.deepEqual(a, b);
  assert.equal(a.source, "recent");
  assert.equal(fetch.mock.callCount(), 2);
  for (const { arguments: [url, options] } of fetch.mock.calls) {
    const { origin, pathname, searchParams } = new URL(url);
    assert.equal(origin + pathname, "https://api.github.com/search/issues");
    assert.match(searchParams.get("q"), /^author:kg290 is:pr is:public (is:merged|is:open draft:false)$/);
    assert.deepEqual(["sort", "order", "per_page"].map(key => searchParams.get(key)), ["updated", "desc", "12"]);
    assert.equal(options.credentials, "omit");
    assert.ok(options.signal instanceof AbortSignal);
  }
  assert.doesNotMatch([...storage.values()].join(""), /pull_request|html_url/);
  advance(14);
  assert.deepEqual(await loadActivity(), a);
  assert.equal(fetch.mock.callCount(), 2);
  advance(2);
  assert.notEqual((await loadActivity()).checkedAt, a.checkedAt);
  assert.equal(fetch.mock.callCount(), 4);
});

test("a failed or incomplete half preserves the last complete pair and its date", async (t) => {
  let failure;
  const { advance } = browser(t, merged => !merged && failure ? failure() : response(merged ? [] : [pr]));
  const saved = await loadActivity();
  advance(16);
  for (failure of [
    () => new Response(null, { status: 403 }),
    () => new Response(null, { status: 429 }),
    () => Response.json({ items: [], incomplete_results: true }),
    () => Response.json({ items: [] }),
    () => new Response("Invalid JSON"),
    () => { throw new DOMException("Timed out", "TimeoutError"); },
  ]) {
    assert.deepEqual(await loadActivity(), { ...saved, source: "saved" });
  }
});

test("a corrupt cache cannot supply invalid destinations to the UI", async (t) => {
  const { storage, fetch } = browser(t, merged => response(merged ? [] : [pr]));
  const fresh = await loadActivity();
  const [key] = storage.keys();
  storage.set(key, JSON.stringify({ ...fresh, items: [{ ...fresh.items[0], repo: "a/../owner/project" }] }));
  assert.deepEqual(await loadActivity(), fresh);
  assert.equal(fetch.mock.callCount(), 4);
});

test("an offline first visit shows selected PRs, a successful empty search stays empty even without storage", async (t) => {
  let offline = true;
  browser(t, () => offline ? Response.error() : response([]));
  Object.defineProperty(globalThis, "sessionStorage", { get() { throw new Error("blocked"); } });
  const selected = await loadActivity();
  assert.equal(selected.source, "selected");
  assert.equal(selected.checkedAt, null);
  assert.deepEqual(selected.items.map(item => item.number), [2005, 2122, 10679]);
  offline = false;
  const fresh = await loadActivity();
  assert.equal(fresh.source, "recent");
  assert.deepEqual(fresh.items, []);
});
