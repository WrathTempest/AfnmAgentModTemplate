import { describe, it, expect } from 'vitest';
import { simulateEnemyMatch } from './simulateEnemyMatch';
import { tournamentMonsters } from '../data/monsters/tournament/tournament';

// Regression guard for the player-slot initiative bias: the combat engine lets the
// player slot win priority ties, so before randomising the slot the first-argument
// fighter won ~76% of even matchups (and identical fighters deterministically, 100%).
// simulateEnemyMatch now randomises the slot, so identical fighters must split roughly
// evenly. If someone reintroduces a fixed slot this snaps back to 0 or N and fails.
describe('simulateEnemyMatch fairness', () => {
  it('identical fighters win about half each (no slot bias)', () => {
    const f = tournamentMonsters.find((m) => (m.stances?.length ?? 0) > 0);
    if (!f) return;

    const originalRandom = Math.random;
    let randomState = 4242;
    Math.random = () => {
      randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
      return randomState / 4294967296;
    };

    const N = 20;
    let aWins = 0;
    try {
      for (let i = 0; i < N; i++) {
        const r = simulateEnemyMatch({ ...f, name: 'A' }, { ...f, name: 'B' }, {});
        if (r.winner === 'a') aWins++;
      }
    } finally {
      Math.random = originalRandom;
    }
    expect(aWins).toBeGreaterThanOrEqual(4);
    expect(aWins).toBeLessThanOrEqual(16);
  }, 90000);
});
