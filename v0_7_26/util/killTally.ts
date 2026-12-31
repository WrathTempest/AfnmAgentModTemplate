/**
 * Sums kill tally entries for all enemy name variants containing `enemy` as a substring.
 * e.g. enemy="Rat" matches "Rat", "Alpha Rat", "Rat+", "Super Rat".
 */
export function getKillCount(killTally: Record<string, number>, enemy: string): number {
  const lower = enemy.toLowerCase();
  let total = 0;
  for (const [key, count] of Object.entries(killTally)) {
    if (key.toLowerCase().includes(lower)) {
      total += count;
    }
  }
  return total;
}
