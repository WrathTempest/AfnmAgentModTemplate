import { describe, expect, it } from 'vitest';
import { defaultBattleLoadout } from './content';
import { getBattleRoster } from './roster';

describe('battle testing roster', () => {
  it('keeps saved equipment restricted to the two testing slots with stable identities', () => {
    const original = getBattleRoster({});
    const loadout = defaultBattleLoadout('fist', 1);
    const roster = getBattleRoster({ [original[0].id]: loadout });
    expect(roster.map((entry) => entry.id)).toEqual(original.map((entry) => entry.id));
    expect(roster[0].unit.arts).toEqual({
      martial: loadout.martial,
      special: loadout.special,
    });
    expect(roster[1]).toEqual(original[1]);
  });
});
