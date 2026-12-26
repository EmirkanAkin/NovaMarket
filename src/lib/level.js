const LEVELS = [
  { name: "Bronz", from: 0 },
  { name: "Gümüş", from: 25_000 },
  { name: "Altın", from: 100_000 },
  { name: "Platin", from: 250_000 },
];

/** Seviye yalnız teslim edilen siparişlerin tutarına bakar. */
export function levelFor(spent) {
  const index = LEVELS.findLastIndex((level) => spent >= level.from);
  const current = LEVELS[Math.max(index, 0)];
  const next = LEVELS[index + 1] ?? null;
  return { level: current.name, next, progress: next ? (spent - current.from) / (next.from - current.from) : 1 };
}
