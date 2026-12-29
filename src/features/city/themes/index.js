export const THEMES = {
  night: { sky: "#0c1530", ground: "#3a4764", water: "#0d3152", mist: "#6f8fd0", ambient: 0.45, sun: 1.3, sunColor: "#a9c1ff", glow: 1.7, stars: true },
  day: { sky: "#a9cdee", ground: "#b3bdc4", water: "#2f83ad", mist: "#ffffff", ambient: 0.8, sun: 2.4, sunColor: "#fff0d2", glow: 0, stars: false },
};

export const LANGUAGE = { js: "#f2d14e", jsx: "#4ec9e0", ts: "#3f7fd6", tsx: "#5aa0f0", java: "#e07b39", py: "#5fbf77", css: "#b07ce8", html: "#e0605a" };

export function colorOf(building, mode, districtColor) {
  if (mode === "language") return LANGUAGE[building.path.split(".").pop().toLowerCase()] ?? "#9aa8b8";
  if (mode === "complexity") {
    const c = building.complexity ?? 0;
    return c > 30 ? "#e0453a" : c > 12 ? "#f08c2e" : "#7f93ab";
  }
  if (mode === "activity") {
    if (building.recent) return "#ffe45c"; // changed in the last 5 commits
    return building.changes ? "#f08c2e" : "#46536a"; // older change, or quiet
  }
  if (mode === "compare") return { added: "#3ddc84", changed: "#ffd23f", removed: "#ff4d4d" }[building.status] ?? "#46536a";
  return districtColor;
}
