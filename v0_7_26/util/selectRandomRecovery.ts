export interface RecoveryCandidate<T> {
  key: string;
  item: T;
  count: number;
}

/** Randomly draws from every consumed copy, weighted naturally by how many copies were used. */
export const selectRandomRecovery = <T>(
  candidates: readonly RecoveryCandidate<T>[],
  maximum: number,
  random: () => number = Math.random,
): RecoveryCandidate<T>[] => {
  const pool: RecoveryCandidate<T>[] = [];
  for (const candidate of candidates) {
    if (!Number.isFinite(candidate.count) || candidate.count <= 0) continue;
    for (let copy = 0; copy < Math.floor(candidate.count); copy++) {
      pool.push({ key: candidate.key, item: candidate.item, count: 1 });
    }
  }

  const selected = new Map<string, RecoveryCandidate<T>>();
  const requested = Number.isFinite(maximum) ? Math.max(0, Math.floor(maximum)) : 0;
  let remainingSelections = Math.min(requested, pool.length);

  while (remainingSelections > 0 && pool.length > 0) {
    const sample = Math.min(Math.max(random(), 0), 1 - Number.EPSILON);
    const randomIndex = Math.floor(sample * pool.length);
    const selectedCandidate = pool.splice(randomIndex, 1)[0];
    if (!selectedCandidate) break;

    const existing = selected.get(selectedCandidate.key);
    if (existing) {
      existing.count += 1;
    } else {
      selected.set(selectedCandidate.key, {
        key: selectedCandidate.key,
        item: selectedCandidate.item,
        count: 1,
      });
    }

    remainingSelections -= 1;
  }

  return [...selected.values()];
};
