import { readCache, writeCache } from "./cache.js";
import { analyze } from "../analysis/parsers/index.js";

const CODE = /\.(jsx?|tsx?|mjs|cjs|java|py|css|html)$/i;
const SKIP = /(^|\/)(node_modules|dist|build|target|coverage|vendor)\/|\.min\./;
const LIMIT = 300;

export function parseRepoUrl(input) {
  const match = input.trim().match(/^(?:https?:\/\/)?(?:www\.)?(?:github\.com\/)?([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/);
  if (!match) throw new Error("Enter a link like https://github.com/owner/repo");
  return { owner: match[1], repo: match[2] };
}

export async function api(path, token, accept = "application/vnd.github+json") {
  const headers = { Accept: accept, ...(token && { Authorization: `Bearer ${token}` }) };
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (res.status === 401) throw new Error("GitHub rejected the token. Check it or clear the field.");
  if (res.status === 404) throw new Error("Repository not found. Check the link and that it is public.");
  if (res.status === 403 || res.status === 429) throw new Error("GitHub request limit reached. Try again later.");
  if (!res.ok) throw new Error(`GitHub returned error ${res.status}.`);
  return accept.includes("raw") ? res.text() : res.json();
}

export async function loadRepo(url, token, ref) {
  const { owner, repo } = parseRepoUrl(url);
  const key = `${owner}/${repo}${ref ? `@${ref}` : ""}`.toLowerCase();
  const cached = await readCache(key);
  if (cached) return { ...cached, note: `${cached.note} Loaded from cache.` };

  const info = await api(`/repos/${owner}/${repo}`, token);
  const branch = ref || info.default_branch;
  const data = await api(`/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`, token);

  const all = data.tree.filter(
    (f) => f.type === "blob" && CODE.test(f.path) && !SKIP.test(f.path) && f.size < 200_000
  );
  const picked = all.slice(0, LIMIT);
  if (!picked.length) throw new Error("No supported code files found.");

  const sources = [];
  for (let i = 0; i < picked.length; i += 10) {
    const batch = picked.slice(i, i + 10).map(async ({ path, sha }) => {
      if (info.private) {
        const text = await api(`/repos/${owner}/${repo}/git/blobs/${sha}`, token, "application/vnd.github.raw+json");
        return { path, text };
      }
      const file = path.split("/").map(encodeURIComponent).join("/");
      const res = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(branch)}/${file}`);
      return res.ok ? { path, text: await res.text() } : null;
    });
    sources.push(...(await Promise.all(batch)).filter(Boolean));
  }

  const partial = data.truncated || all.length > LIMIT;
  const result = { owner, repo, files: analyze(sources), note: `Showing ${sources.length} files${partial ? " (partial repo)" : ""}.` };
  if (!info.private) await writeCache(key, result); // never store private code
  return result;
}

const COMMITS = 20;

// Costs one request for the list plus one per commit.
export async function loadActivity({ owner, repo }, token) {
  const commits = await api(`/repos/${owner}/${repo}/commits?per_page=${COMMITS}`, token);
  const activity = {};
  for (let i = 0; i < commits.length; i++) {
    const { files = [] } = await api(`/repos/${owner}/${repo}/commits/${commits[i].sha}`, token);
    for (const { filename } of files) {
      activity[filename] ??= { changes: 0, recent: false };
      activity[filename].changes += 1;
      if (i < 5) activity[filename].recent = true;
    }
  }
  return activity;
}
