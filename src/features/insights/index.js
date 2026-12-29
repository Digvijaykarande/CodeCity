export function findCycles(files) {
  const graph = new Map(files.map((f) => [f.path, f.imports]));
  const done = new Set(), stack = [], found = new Map();
  const visit = (path) => {
    const at = stack.indexOf(path);
    if (at >= 0) {
      const cycle = stack.slice(at);
      found.set([...cycle].sort().join(), cycle);
      return;
    }
    if (done.has(path) || !graph.has(path)) return;
    stack.push(path);
    graph.get(path).forEach(visit);
    stack.pop();
    done.add(path);
  };
  graph.forEach((_, path) => visit(path));
  return [...found.values()];
}

// Files that frameworks or tools load without an import
const ENTRY = /(^|\/)(index|main|app|server|page|layout|route|loading|error|not-found|middleware)\.[cm]?[jt]sx?$|\.(config|test|spec)\.|(^|\/)(pages|app|api|scripts|public|tests?)\//i;

export function findDead(files) {
  const used = new Set(files.flatMap((f) => f.imports));
  return files.filter((f) => f.status !== "removed" && /\.[cm]?[jt]sx?$/.test(f.path) && !used.has(f.path) && !ENTRY.test(f.path));
}

export function detectArchitecture(files) {
  const has = (folder) => files.some((f) => new RegExp(`(^|/)(${folder})/`, "i").test(f.path));
  const services = new Set(files.map((f) => f.path.match(/(?:^|\/)(?:services|apps)\/([^/]+)\/(?:src\/)?(?:index|server|main)\./)?.[1]).filter(Boolean));
  return [
    [has("models") && has("controllers") && has("views|routes"), "MVC"],
    [has("controllers") && has("services") && has("models|repositories|dao"), "Layered"],
    [services.size > 1, "Microservices"],
    [has("client|frontend") && has("server|backend"), "Client and server"],
    [has("components"), "Component-based UI"],
    [has("features|modules"), "Feature-based modules"],
  ].filter(([match]) => match).map(([, name]) => name);
}
