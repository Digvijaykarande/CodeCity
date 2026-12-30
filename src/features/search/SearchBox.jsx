import { useState } from "react";

export default function SearchBox({ buildings, onPick }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const results = q
    ? buildings
        .map((b) => ({ b, symbol: b.symbols?.find((s) => s.toLowerCase().includes(q)) }))
        .filter(({ b, symbol }) => symbol || b.path.toLowerCase().includes(q))
        .slice(0, 8)
    : [];

  function pick(building) {
    setQuery("");
    onPick(building);
  }

  return (
    <div className="relative z-30 w-full text-sm">
      <input
        className="w-full rounded border border-slate-500 bg-slate-900 text-slate-100 px-2 py-1"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && results[0] && pick(results[0].b)}
        placeholder="Search file, folder, function or class"
        aria-label="Search the city"
      />
      <div className="absolute inset-x-0 mt-1 overflow-hidden rounded-lg shadow-2xl">
      {results.map(({ b, symbol }) => (
        <button key={b.path} onClick={() => pick(b)} className="block w-full cursor-pointer bg-slate-900 text-slate-100 px-2 py-1 text-left break-all hover:bg-slate-700">
          {b.path}
          {symbol && <span className="opacity-60"> ({symbol})</span>}
        </button>
      ))}
      {q && !results.length && <p className="bg-slate-900 p-2">No matches.</p>}
      </div>
    </div>
  );
}
