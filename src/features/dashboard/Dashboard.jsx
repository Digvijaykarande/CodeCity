export default function Dashboard({ buildings, onPick }) {
  const total = buildings.reduce((sum, b) => sum + b.loc, 0);
  const folders = new Set(buildings.flatMap((b) => {
    const parts = b.path.split("/").slice(0, -1);
    return parts.map((_, i) => parts.slice(0, i + 1).join("/"));
  }));
  const languages = {};
  for (const b of buildings) {
    const ext = b.path.split(".").pop().toLowerCase();
    languages[ext] = (languages[ext] ?? 0) + b.loc;
  }
  const top = (score) => [...buildings].filter((b) => score(b) > 0).sort((a, b) => score(b) - score(a)).slice(0, 5);

  const sections = [
    ["Hotspots", top((b) => (b.hot ? b.complexity * b.dependents : 0)), (b) => `complexity ${b.complexity}, used by ${b.dependents}`],
    ["Largest files", top((b) => b.loc), (b) => `${b.loc} lines`],
    ["Most connected", top((b) => b.dependencies + b.dependents), (b) => `${b.dependencies + b.dependents} links`],
    ["Most complex", top((b) => b.complexity ?? 0), (b) => `complexity ${b.complexity}`],
  ];

  return (
    <div className="text-sm">
      <p>{buildings.length} files, {folders.size} folders, {total} lines</p>
      <p className="opacity-70">
        {Object.entries(languages).sort((a, b) => b[1] - a[1]).map(([ext, n]) => `${ext} ${Math.round((n / (total || 1)) * 100)}%`).join(", ")}
      </p>
      {sections.map(([title, list, describe]) => (
        <section key={title} className="mt-3">
          <h3 className="font-semibold">{title}</h3>
          {list.map((b) => (
            <button key={b.path} onClick={() => onPick(b)} className="block w-full cursor-pointer text-left break-all hover:underline">
              {b.path} <span className="opacity-60">({describe(b)})</span>
            </button>
          ))}
          {!list.length && <p className="opacity-60">None found.</p>}
        </section>
      ))}
    </div>
  );
}
