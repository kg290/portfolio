const CACHE_KEY = "portfolio.githubActivity.v1";
const MAX_AGE = 15 * 60_000;
const SELECTED = [
  { repo: "kornia/kornia-rs", number: 2005, title: "Speed up reflect padding for thin images" },
  { repo: "fossasia/visdom", number: 2122, title: "Fix clipped LaTeX legend labels in Firefox" },
  { repo: "OpenMS/OpenMS", number: 10679, title: "Keep mzML spectra when skipping chromatograms" },
].map(item => ({ ...item, status: "merged", updatedAt: null }));

function validItem(item) {
  return typeof item?.repo === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*\/(?!\.{1,2}$)[\w.-]+$/i.test(item.repo)
    && Number.isSafeInteger(item.number) && item.number > 0
    && typeof item.title === "string" && item.title.trim().length > 0
    && (item.status === "open" || item.status === "merged")
    && (item.updatedAt === null || (typeof item.updatedAt === "string" && Number.isFinite(Date.parse(item.updatedAt))));
}

async function search(status, signal) {
  const merged = status === "merged";
  const params = new URLSearchParams({
    q: `author:kg290 is:pr is:public ${merged ? "is:merged" : "is:open draft:false"}`,
    sort: "updated", order: "desc", per_page: "12",
  });
  const response = await fetch(`https://api.github.com/search/issues?${params}`, { credentials: "omit", signal });
  if (!response.ok) throw new Error("GitHub search failed");
  const data = await response.json();
  if (data.incomplete_results !== false || !Array.isArray(data.items)) throw new Error("Incomplete GitHub search");

  const items = [];
  for (const pr of data.items) {
    if (!pr?.pull_request || pr.draft || pr.user?.login !== "kg290" || pr.state !== (merged ? "closed" : "open")) continue;
    if (merged && pr.pull_request.merged_at === null) continue;
    const link = /^https:\/\/github\.com\/([^/]+\/[^/]+)\/pull\/(\d+)$/.exec(pr.html_url);
    if (!link || link[2] !== String(pr.number)) continue;
    const item = { repo: link[1], number: pr.number, title: pr.title, status, updatedAt: pr.updated_at ?? null };
    if (validItem(item)) items.push(item);
  }
  return items;
}

function readCache() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(CACHE_KEY));
    if (Array.isArray(saved?.items) && saved.items.every(validItem) && Date.parse(saved.checkedAt) <= Date.now()) {
      return saved;
    }
  } catch {
    // Session storage may be blocked or contain unreadable data.
  }
}

async function readActivity() {
  const saved = readCache();
  if (saved && Date.now() - Date.parse(saved.checkedAt) < MAX_AGE) return { ...saved, source: "recent" };

  let items;
  try {
    const signal = AbortSignal.timeout(4000);
    const [open, merged] = await Promise.all([search("open", signal), search("merged", signal)]);
    // A PR can merge between searches. Its merged record takes precedence.
    const unique = new Map();
    for (const item of [...open, ...merged]) unique.set(`${item.repo.toLowerCase()}#${item.number}`, item);
    items = [...unique.values()];
  } catch {
    return saved ? { ...saved, source: "saved" } : { items: SELECTED, checkedAt: null, source: "selected" };
  }

  const result = { items, checkedAt: new Date(Date.now()).toISOString() };
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(result));
  } catch {
    // A failed cache write must not hide a successful response.
  }
  return { ...result, source: "recent" };
}

let pending;
export function loadActivity() {
  pending ??= readActivity().finally(() => { pending = null; });
  return pending;
}

export function selectActivity(items, filter = "recent") {
  const matches = items.filter(item => filter === "recent" || item.status === filter);
  matches.sort((a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0));
  const repos = new Map();
  for (const item of matches) {
    const key = item.repo.toLowerCase();
    if (!repos.has(key)) repos.set(key, item);
    if (repos.size === 4) break;
  }
  return [...repos.values()];
}
