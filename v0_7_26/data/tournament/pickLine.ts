// A line picker that avoids repeating what it just said. The announcer and crowd draw from
// pools that are sometimes small (a few of the build-state pools hold only three or four
// lines), and plain random picking spams the same call over and over, sometimes twice running.
//
// createLinePicker keeps a rolling memory of the last `memory` lines it returned (across every
// pool it is asked about) and filters those out before choosing. When a pool is smaller than
// the memory it naturally cycles through all of its lines before any repeat; and it never
// returns the immediately-previous line while any alternative exists. Instantiate ONE picker
// per speaker (module scope) so its memory persists across the whole run.
export const createLinePicker = (memory = 16) => {
  // `recent` is the eviction queue (oldest first); `recentCounts` is the same contents keyed for
  // O(1) membership tests. A line can sit in the queue more than once when the fallback below
  // re-picks something already remembered, so this counts occurrences rather than using a Set.
  const recent: string[] = [];
  const recentCounts = new Map<string, number>();

  return (pool: readonly string[]): string => {
    if (pool.length === 0) return '';
    if (pool.length === 1) return pool[0] ?? '';

    let choices = pool.filter((line) => !recentCounts.has(line));
    if (choices.length === 0) {
      // Everything's been said lately; at least don't say the very last line twice running.
      const last = recent[recent.length - 1];
      choices = pool.filter((line) => line !== last);
      if (choices.length === 0) choices = [...pool];
    }

    const chosen = choices[Math.floor(Math.random() * choices.length)] ?? '';
    recent.push(chosen);
    recentCounts.set(chosen, (recentCounts.get(chosen) ?? 0) + 1);
    while (recent.length > memory) {
      const evicted = recent.shift() ?? '';
      const remaining = (recentCounts.get(evicted) ?? 1) - 1;
      if (remaining > 0) recentCounts.set(evicted, remaining);
      else recentCounts.delete(evicted);
    }
    return chosen;
  };
};
