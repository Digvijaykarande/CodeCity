import { api, loadRepo } from "../github/index.js";

export async function listCommits({ owner, repo }, token) {
  const list = await api(`/repos/${owner}/${repo}/commits?per_page=30`, token);
  return list.reverse().map((c) => ({ sha: c.sha, message: c.commit.message.split("\n")[0], date: c.commit.author.date.slice(0, 10) }));
}

export const snapshot = async ({ owner, repo }, sha, token) => (await loadRepo(`${owner}/${repo}`, token, sha)).files;

export function diffFiles(before, after) {
  const old = new Map(before.map((f) => [f.path, f]));
  const now = new Set(after.map((f) => f.path));
  return [
    ...after.map((f) => ({ ...f, status: !old.has(f.path) ? "added" : old.get(f.path).text !== f.text ? "changed" : "same" })),
    ...before.filter((f) => !now.has(f.path)).map((f) => ({ ...f, status: "removed", loc: 0, functions: 0, classes: 0, complexity: 0, imports: [] })),
  ];
}
