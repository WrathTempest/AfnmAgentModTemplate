import { describe, expect, it } from 'vitest';
import { bloodedHeartShard } from './bloodedHeartShard';
import { getActualStat } from '../../../../../../util/getActualStat';
import type { CombatEntity } from '../../../../../../types/entity';
import type { CombatStatsMap } from '../../../../../../types/stat';
import { combatStatistics } from '../../../../../../types/stat';
import type { Buff } from '../../../../../../types/buff';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  statOverrides: Partial<CombatStatsMap> = {},
  buffs: Buff[] = [],
): CombatEntity => ({
  entityType: 'Player',
  image: '',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  stats: { ...zeroStats(), ...statOverrides },
  stance: { name: '', techniques: [] },
  stanceRotationIndex: 0,
  stanceRotation: [],
  usedOverrides: [],
  usedPills: [],
  buffs,
  artefacts: [],
  messages: [],
  animations: [],
  renderScale: 1,
  effectTracking: {},
});

describe('bloodedHeartShard - Blooded Death Shard low HP power scaling', () => {
  const variant = bloodedHeartShard.variants?.[0];
  const combatBuff = variant?.combatBuffs?.[0]?.buff;

  it('scales power additively based on missing HP: +0 at full, +100% at half, +200% at empty', () => {
    if (!combatBuff?.stats?.power) throw new Error('buff power scaling missing');

    // Clone the buff and inject into entity.stats.hp (so hp/maxhp resolve)
    const buff: Buff = {
      ...combatBuff,
      name: 'Blooded Death Shard',
      stacks: 1,
    };

    const actualMax = { maxhp: 1000, maxtoxicity: 100, maxbarrier: 500 };
    const basePower = 200;

    // Full HP: +0% power → power = 200
    const fullHp = makeEntity({ power: basePower, hp: 1000, maxhp: 1000 }, [buff]);
    expect(getActualStat('power', fullHp, actualMax)).toBe(200);

    // 50% HP: +100% power (value=2 * 0.5 = +1, so power = 200 + 200 = 400)
    const halfHp = makeEntity({ power: basePower, hp: 500, maxhp: 1000 }, [buff]);
    expect(getActualStat('power', halfHp, actualMax)).toBe(400);

    // 0 HP: +200% power (value=2 * 1 = +2, so power = 200 + 400 = 600)
    const zeroHp = makeEntity({ power: basePower, hp: 0, maxhp: 1000 }, [buff]);
    expect(getActualStat('power', zeroHp, actualMax)).toBe(600);
  });
});
