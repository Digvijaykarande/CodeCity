import { hierarchy, treemap } from "d3-hierarchy";
import { classify } from "../../analysis/classify/index.js";

export function buildCity(files) {
  const SIZE = Math.max(30, Math.sqrt(files.length) * 7);
  const groups = {};
  for (const file of files) (groups[classify(file.path)] ??= []).push(file);

  const root = hierarchy({
    children: Object.entries(groups).map(([id, children]) => ({ id, children })),
  }).sum((d) => (d.path ? 1 : 0));

  treemap().size([SIZE, SIZE]).paddingOuter(0.8).paddingInner(1)(root);

  const box = (n) => ({
    x: (n.x0 + n.x1) / 2 - SIZE / 2,
    z: (n.y0 + n.y1) / 2 - SIZE / 2,
    width: n.x1 - n.x0,
    depth: n.y1 - n.y0,
  });

  return {
    scale: 30 / SIZE,
    districts: root.children.map((n) => ({ id: n.data.id, ...box(n) })),
    buildings: root.leaves().map((n) => ({ ...n.data, district: n.parent.data.id, ...box(n) })),
  };
}
