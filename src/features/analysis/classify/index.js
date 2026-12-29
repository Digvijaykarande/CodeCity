// Order matters: auth and database win over the general frontend/backend folders.
const RULES = [
  ["auth", /auth|login|token|session|passport/i],
  ["database", /(^|\/)(models?|db|database|schemas?|migrations|prisma)(\/|\.)/i],
  ["utils", /(^|\/)(utils?|helpers?|lib|shared)\//i],
  ["frontend", /(^|\/)(client|frontend|components|pages)\/|\.(jsx|tsx|css)$/i],
  ["backend", /(^|\/)(server|backend|api|routes|controllers|services)\//i],
];

export function classify(path) {
  return RULES.find(([, pattern]) => pattern.test(path))?.[0] ?? "other";
}
