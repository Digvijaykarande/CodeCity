import { DISTRICTS } from "../../../shared/constants/districts.js";
import { colorOf } from "../../city/themes/index.js";

export const METRICS = {
  loc: "Lines of code",
  functions: "Functions",
  classes: "Classes",
  dependencies: "Imports",
  complexity: "Complexity",
};

export function decorate(buildings, metric, colorMode, activity) {
  const dependents = {};
  for (const b of buildings)
    for (const path of b.imports) dependents[path] = (dependents[path] ?? 0) + 1;

  const list = buildings.map((b) => ({
    ...b,
    dependents: dependents[b.path] ?? 0,
    dependencies: b.imports.length,
    changes: activity?.[b.path]?.changes ?? 0,
    recent: activity?.[b.path]?.recent ?? false,
  }));

  const max = Math.max(1, ...list.map((b) => b[metric] ?? 0));
  const hot = new Set(
    list
      .filter((b) => b.complexity * b.dependents > 0)
      .sort((a, b) => b.complexity * b.dependents - a.complexity * a.dependents)
      .slice(0, 5)
      .map((b) => b.path)
  );

  return list.map((b) => ({
    ...b,
    height: 0.5 + ((b[metric] ?? 0) / max) * 14,
    color: colorOf(b, colorMode, DISTRICTS[b.district].color),
    hot: hot.has(b.path),
  }));
}
