// Approximate, regex-based. A real parser (@babel/parser) replaces this later.
const IMPORT = /(?:from\s+|import\s+|import\(\s*|require\(\s*)["']((?:\.{1,2}|@)\/[^"']+)["']/g;
const FUNCTION = /\bfunction\b|=>|\bdef\s+\w+/g;
const SYMBOL = /\b(?:function|class|def|interface)\s+([A-Za-z_$][\w$]*)|\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[\w$]+)\s*=>/g;
const ENDINGS = ["", ".js", ".jsx", ".ts", ".tsx", "/index.js", "/index.jsx", "/index.ts"];

// "@/x" usually means "src/x" (or the project root) in the importing file's own project.
function resolveAlias(from, rest, paths) {
  const folders = from.split("/").slice(0, -1);
  for (let i = folders.length; i >= 0; i--) {
    const root = folders.slice(0, i).map((f) => `${f}/`).join("");
    for (const base of [`${root}src/${rest}`, `${root}${rest}`]) {
      const found = ENDINGS.map((end) => base + end).find((p) => paths.has(p));
      if (found) return found;
    }
  }
}

function resolve(from, spec, paths) {
  if (spec.startsWith("@/")) return resolveAlias(from, spec.slice(2), paths);
  const base = new URL(spec, `file:///${from.split("/").map(encodeURIComponent).join("/")}`);
  const target = decodeURIComponent(base.pathname.slice(1));
  return ENDINGS.map((end) => target + end).find((p) => paths.has(p));
}

export function analyze(sources) {
  const paths = new Set(sources.map((s) => s.path));
  return sources.map(({ path, text }) => ({
    path,
    text,
    symbols: [...text.matchAll(SYMBOL)].map((m) => m[1] ?? m[2]),
    loc: text.split("\n").filter((line) => line.trim()).length,
    classes: (text.match(/\bclass\s+[A-Za-z_$]/g) ?? []).length,
    complexity: (text.match(/\b(if|for|while|case|catch|elif)\b|&&|\|\||\s\?\s/g) ?? []).length,
    functions: (text.match(FUNCTION) ?? []).length,
    imports: /\.(jsx?|tsx?|mjs|cjs)$/i.test(path)
      ? [...new Set([...text.matchAll(IMPORT)].map((m) => resolve(path, m[1], paths)).filter(Boolean))]
      : [],
  }));
}
