import { useEffect, useRef, useState } from "react";
import { Button } from "../../shared/components/ui.jsx";
import { loadRepo, loadActivity } from "./index.js";

const field = "rounded-lg border border-white/15 bg-slate-900 px-3 py-1.5 focus:border-sky-400 outline-none";

export default function RepoForm({ onLoad, onActivity, more }) {
  const [url, setUrl] = useState(() => new URLSearchParams(location.hash.slice(1)).get("repo") ?? "");
  const [token, setToken] = useState(""); // kept in memory only, never saved
  const [repo, setRepo] = useState(null);
  const [status, setStatus] = useState("Showing sample data.");
  const [busy, setBusy] = useState(false);

  async function run(message, task) {
    setBusy(true);
    setStatus(message);
    try {
      setStatus(await task());
    } catch (err) {
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  }

  const load = () =>
    run("Loading repository...", async () => {
      const result = await loadRepo(url, token.trim());
      onLoad(result.files, result, token.trim());
      history.replaceState(null, "", `#repo=${result.owner}/${result.repo}`);
      setRepo(result);
      return result.note;
    });
  const submit = (e) => { e.preventDefault(); load(); };

  // Open a shared link such as #repo=owner/name
  const started = useRef(false);
  useEffect(() => {
    if (url && !started.current) load();
    started.current = true;
  }, []);

  const activity = () =>
    run("Reading recent commits...", async () => {
      onActivity(await loadActivity(repo, token.trim()));
      return "Yellow: changed recently. Orange: changed earlier. Grey: quiet in the last 20 commits.";
    });

  return (
    <form onSubmit={submit} className="flex w-full min-w-0 flex-wrap items-center gap-2 text-sm md:w-auto md:min-w-72 md:flex-1">
      <input className={`${field} min-w-0 flex-1`} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste a GitHub repo link" aria-label="GitHub repository link" />
      <Button disabled={busy || !url}>{busy ? "Working..." : "Build city"}</Button>
      <div className={`${more ? "flex" : "hidden"} w-full gap-2 md:flex md:w-auto`}>
      <input type="password" autoComplete="off" className={`${field} min-w-0 flex-1 md:w-36 md:flex-none`} value={token} onChange={(e) => setToken(e.target.value)} placeholder="Token (optional)" aria-label="GitHub token" />
      <Button type="button" variant="ghost" disabled={busy || !repo} onClick={activity}>Show activity</Button>
      </div>
      <p className="w-full text-xs text-slate-400" role="status">{status}</p>
    </form>
  );
}
