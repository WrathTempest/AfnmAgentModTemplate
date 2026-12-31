type Channel = 'clock' | 'ids' | 'expressions';
let source: ((channel: Channel) => number) | undefined;

export function combatInput(channel: Channel, next: () => number): number {
  return source ? source(channel) : next();
}

// The clock in combat is used only to name loot bursts and buff instances.
// Seeded actions use the action key and fight-local IDs for those names. The
// negative range keeps them separate from messages emitted outside simulation.
export function withCombatSeed<T>(key: number, ids: { next: number }, resolve: () => T): T {
  const previous = source;
  const random = Math.random;
  let seed = key;
  const draw = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  source = (channel) => {
    if (channel === 'ids') return --ids.next;
    if (channel === 'clock') return key >>> 0;
    return draw();
  };
  Math.random = draw;
  try {
    return resolve();
  } finally {
    Math.random = random;
    source = previous;
  }
}
