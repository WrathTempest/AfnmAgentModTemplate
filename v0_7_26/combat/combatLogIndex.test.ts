import { describe, expect, it } from 'vitest';
import type { CombatLogEntry } from '../types/combat';
import { combatLogRanges, registerCombatLog } from './combatLogIndex';

describe('recorded combat log index', () => {
  it('preserves earlier cursor results while seeking and extending a long round', () => {
    const log: CombatLogEntry[] = [];
    const index = registerCombatLog(log);
    const plain: CombatLogEntry = { entity: 'Player', path: 'combat', message: '' };
    function append(entry: CombatLogEntry) {
      index.append(entry, log.length);
      log.push(entry);
    }
    append({ ...plain, meta: { roundEnd: true } });
    for (let i = 0; i < 1800; i++) {
      append(i === 511 ? { ...plain, meta: { techniqueName: 'Hit' } } : plain);
    }
    const first = combatLogRanges(log, 900);
    const expected = combatLogRanges(log.slice(0, 900));
    append({ ...plain, state: { enemy: { hp: 0, maxHp: 10, barrier: 0 } } });
    append({ ...plain, meta: { roundEnd: true } });
    append({ ...plain, path: 'combat.nextEnemy' });
    for (const length of [1802, 514, 513, 512, 1025, 1790, 2, 1803, 1804]) {
      expect(combatLogRanges(log, length)).toEqual(combatLogRanges(log.slice(0, length)));
    }
    expect(first).toEqual(expected);
  });

  it('matches standalone logs at every replay boundary including empty rounds and revivals', () => {
    const log: CombatLogEntry[] = [];
    const index = registerCombatLog(log);
    const plain: CombatLogEntry = { entity: 'Player', path: 'combat', message: '' };
    const end = { ...plain, meta: { roundEnd: true } };
    const entries = [
      end,
      plain,
      { ...plain, meta: { techniqueName: 'Hit' } },
      { ...plain, state: { enemy: { hp: 0, maxHp: 10, barrier: 0 } } },
      end,
      { ...plain, path: 'combat.nextEnemy' },
      plain,
      end,
      end,
      plain,
    ];
    for (const entry of entries) {
      index.append(entry, log.length);
      log.push(entry);
    }
    for (let length = 0; length <= entries.length; length++)
      expect(combatLogRanges(log, length)).toEqual(combatLogRanges(log.slice(0, length)));
  });
});
