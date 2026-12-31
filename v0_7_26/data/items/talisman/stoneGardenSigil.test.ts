import { describe, expect, test, beforeAll } from 'vitest';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { executeTechnique } from '../../../combat/executeTechnique';
import { fragrantBlossom } from '../../techniques/blossom/blossom';
import { metalFragment, metalShard } from '../../techniques/weapon/weapon';
import {
  stoneGardenSigil,
  stoneGardenSigilPlus,
  stoneGardenSigilS,
  stoneGardenSigilUVI,
} from './stoneGardenSigil';
import { combatStatistics } from '../../../types/stat';
import type { CombatStatsMap } from '../../../types/stat';
import type { Buff } from '../../../types/buff';
import type { TalismanItem } from '../../../types';
import type { CombatEntity } from '../../../types/entity';
import type { CurrentCombatState } from '../../../types/combat';
import type { Technique } from '../../../types/technique';

// ---------------------------------------------------------------------------
// Harness (mirrors forgeDancingKukri.test.ts)
// ---------------------------------------------------------------------------

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = []): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'pillarCreation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 100 },
    stance: { name: 'test', techniques: [] },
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
  }) as unknown as CombatEntity;

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

const makeRoundState = () => ({ techniques: [], used: [], doneUltimate: false });

/** A live copy of a sigil's buff, seeded with its internal counters like createBuff would. */
const sigilBuff = (item: TalismanItem): Buff => {
  const buff = item.buffs[0].buff;
  const internalState: Record<string, number> = {};
  for (const [key, expr] of Object.entries(buff.initialState ?? {})) {
    internalState[key] = Number(expr);
  }
  return { ...buff, internalState };
};

/** A no-effect technique that consumes the given resource buffs when executed. */
const consumeTechnique = (consumes: { buff: Buff; amount: number }[]): Technique => ({
  name: 'Test Consume',
  icon: '',
  type: 'weapon',
  realm: 'pillarCreation',
  effects: consumes.map((c) => ({
    kind: 'consumeSelf',
    buff: c.buff,
    amount: { value: c.amount, stat: undefined },
  })),
});

const noopTechnique: Technique = {
  name: 'Test Noop',
  icon: '',
  type: 'weapon',
  realm: 'pillarCreation',
  effects: [],
};

const stacksOf = (player: CombatEntity, name: string) =>
  player.buffs.find((b) => b.name === name)?.stacks ?? 0;

const pending = (player: CombatEntity, sigilName: string, key: string) =>
  player.buffs.find((b) => b.name === sigilName)?.internalState?.[key] ?? 0;

/** Build a scenario with the sigil plus a set of resource buffs, and a `run` helper. */
const buildScenario = (item: TalismanItem, resources: { buff: Buff; stacks: number }[]) => {
  const player = makeEntity([
    sigilBuff(item),
    ...resources.map((r) => ({ ...r.buff, stacks: r.stacks })),
  ]);
  const enemy = makeEntity();
  const combatState = makeCombatState(player, enemy);
  const run = (tech: Technique) =>
    executeTechnique(tech, player, enemy, makeRoundState(), combatState, 'combat.round.1.player');
  return { player, enemy, combatState, run };
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('Stone Garden Sigil (base)', () => {
  const name = 'Stone Garden Sigil';

  test('batches one Fragrant Blossom per consumed Metal Shard after the technique', () => {
    const { player, run } = buildScenario(stoneGardenSigil, [{ buff: metalShard, stacks: 10 }]);

    run(consumeTechnique([{ buff: metalShard, amount: 4 }]));

    expect(stacksOf(player, metalShard.name)).toBe(6);
    expect(stacksOf(player, fragrantBlossom.name)).toBe(4);
    // Counter flushed back to zero so the next technique starts clean.
    expect(pending(player, name, 'pendingBlossom')).toBe(0);
  });

  test('grants nothing when no Metal Shards were consumed', () => {
    const { player, run } = buildScenario(stoneGardenSigil, [{ buff: metalShard, stacks: 10 }]);

    run(noopTechnique);

    expect(stacksOf(player, fragrantBlossom.name)).toBe(0);
    expect(pending(player, name, 'pendingBlossom')).toBe(0);
  });

  test('accumulates across techniques without re-flushing prior counts', () => {
    const { player, run } = buildScenario(stoneGardenSigil, [{ buff: metalShard, stacks: 10 }]);

    run(consumeTechnique([{ buff: metalShard, amount: 3 }]));
    run(noopTechnique); // consumes nothing: must not re-grant the previous 3
    run(consumeTechnique([{ buff: metalShard, amount: 2 }]));

    // 3 + 2, not 3 + 3 + 2 (proves the counter resets each technique).
    expect(stacksOf(player, fragrantBlossom.name)).toBe(5);
    expect(stacksOf(player, metalShard.name)).toBe(5);
  });
});

describe('Stone Garden Sigil+ (both chains)', () => {
  test('batches both Fragrant Blossom and Metal Fragment gains after the technique', () => {
    const { player, run } = buildScenario(stoneGardenSigilPlus, [
      { buff: metalShard, stacks: 10 },
      { buff: fragrantBlossom, stacks: 2 },
    ]);

    run(
      consumeTechnique([
        { buff: metalShard, amount: 4 },
        { buff: fragrantBlossom, amount: 2 },
      ]),
    );

    // 4 shards -> 4 blossoms; the 2 blossoms consumed are gone, so net blossom = 4.
    expect(stacksOf(player, fragrantBlossom.name)).toBe(4);
    // 2 blossoms consumed -> 2 fragments (below the 3-stack merge threshold).
    expect(stacksOf(player, metalFragment.name)).toBe(2);
    expect(stacksOf(player, metalShard.name)).toBe(6);
    expect(pending(player, 'Stone Garden Sigil+', 'pendingBlossom')).toBe(0);
    expect(pending(player, 'Stone Garden Sigil+', 'pendingFragment')).toBe(0);
  });
});

describe('Stone Garden Sigil S (2x blossom)', () => {
  test('grants two Fragrant Blossom per consumed Metal Shard', () => {
    const { player, run } = buildScenario(stoneGardenSigilS, [
      { buff: metalShard, stacks: 10 },
      { buff: fragrantBlossom, stacks: 2 },
    ]);

    run(
      consumeTechnique([
        { buff: metalShard, amount: 3 },
        { buff: fragrantBlossom, amount: 2 },
      ]),
    );

    // 3 shards -> 6 blossoms; 2 blossoms consumed -> net 6.
    expect(stacksOf(player, fragrantBlossom.name)).toBe(6);
    // 2 blossoms consumed -> 2 fragments (1x for the S variant).
    expect(stacksOf(player, metalFragment.name)).toBe(2);
  });
});

describe('Stone Garden Sigil U (VI) (3x blossom, 2x fragment)', () => {
  test('applies the upgraded multipliers to both batched chains', () => {
    const { player, run } = buildScenario(stoneGardenSigilUVI, [
      { buff: metalShard, stacks: 5 },
      { buff: fragrantBlossom, stacks: 1 },
    ]);

    run(
      consumeTechnique([
        { buff: metalShard, amount: 2 },
        { buff: fragrantBlossom, amount: 1 },
      ]),
    );

    // 2 shards -> 6 blossoms; 1 blossom consumed -> net 6.
    expect(stacksOf(player, fragrantBlossom.name)).toBe(6);
    // 1 blossom consumed -> 2 fragments (2x, below the 3-stack merge threshold).
    expect(stacksOf(player, metalFragment.name)).toBe(2);
    expect(stacksOf(player, metalShard.name)).toBe(3);
  });
});
