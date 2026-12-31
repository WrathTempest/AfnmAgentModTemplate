import { describe, expect, it, vi } from 'vitest';
import type { BreakthroughState } from '../types/breakthrough';
import type { PlayerEntity } from '../types/entity';

vi.mock('../data/items/items', () => ({
  itemMap: {
    'Adaptive Test Shard': {
      kind: 'pillar_shard',
      variants: [
        { combatBuffs: [{ buff: { name: 'First Branch Buff' } }] },
        { combatBuffs: [{ buff: { name: 'Second Branch Buff' } }] },
      ],
    },
  },
}));

import { collectRealmConditionBuffs } from './realmBuffSources';

describe('collectRealmConditionBuffs', () => {
  const player = { realm: 'pillarCreation' } satisfies Pick<PlayerEntity, 'realm' | 'monthBuffs'>;

  const getPillarBreakthrough = (
    variantIndex?: number,
  ): Pick<BreakthroughState, 'pillarCreation' | 'qiCondensation'> => ({
    pillarCreation: {
      grid: [],
      shards: [
        {
          shard: 'Adaptive Test Shard',
          pos: { x: 0, y: 0, rotation: 0 },
          variantIndex,
        },
      ],
      activatedShards: [],
    },
  });

  it('includes only the selected pillar shard branch buffs', () => {
    const buffs = collectRealmConditionBuffs(player, getPillarBreakthrough(1));

    expect(buffs.map((buff) => buff.name)).toEqual(['Second Branch Buff']);
  });

  it('defaults legacy pillar shard selections to their first branch', () => {
    const buffs = collectRealmConditionBuffs(player, getPillarBreakthrough());

    expect(buffs.map((buff) => buff.name)).toEqual(['First Branch Buff']);
  });
});
