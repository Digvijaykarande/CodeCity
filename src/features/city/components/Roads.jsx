import { QuadraticBezierLine } from "@react-three/drei";

const top = (b) => [b.x, b.height + 0.1, b.z];
const MAX_ROADS = 400;

export default function Roads({ buildings, selected, showAll }) {
  const byPath = new Map(buildings.map((b) => [b.path, b]));
  const uses = {};
  const edges = [];
  for (const b of buildings) {
    for (const path of b.imports) {
      const target = byPath.get(path);
      if (!target) continue;
      uses[path] = (uses[path] ?? 0) + 1;
      edges.push([b, target]);
    }
  }

  const touches = ([a, b]) => a.path === selected?.path || b.path === selected?.path;
  const visible = showAll
    ? [...edges.filter(touches), ...edges.filter((e) => !touches(e))].slice(0, MAX_ROADS)
    : edges.filter(touches);

  return visible.map(([from, to]) => {
    const start = top(from);
    const end = top(to);
    const mid = [(from.x + to.x) / 2, Math.max(start[1], end[1]) + 4, (from.z + to.z) / 2];
    let color = "#8fa3bd";
    if (from.path === selected?.path) color = "#ffd23f"; // files it imports
    else if (to.path === selected?.path) color = "#38e1d6"; // files that import it

    return (
      <QuadraticBezierLine
        key={`${from.path}>${to.path}`}
        start={start}
        end={end}
        mid={mid}
        color={color}
        lineWidth={Math.min(6, 1 + uses[to.path] * 0.6)}
        transparent
        opacity={selected && !touches([from, to]) ? 0.2 : 0.9}
      />
    );
  });
}
