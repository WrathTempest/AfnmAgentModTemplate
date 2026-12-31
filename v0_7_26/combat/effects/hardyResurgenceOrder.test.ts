import { transformativePetals } from '../../data/items/combatConsumables/formationParts/auctionParts/transformativePetals';
import { rampantRose } from '../../data/techniques/blossom/6/seedRampantRose';
import { radiantRoseSeed } from '../../data/techniques/blossom/manual/3/seedRadiantRose';
import { venomousGerminationBuff } from '../../data/techniques/blossom/manual/5/venomousGermination';
import { describe, it, expect, beforeAll } from 'vitest';
import { registerTriggerEffectFunc } from './triggerEffects';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { doStartOfRoundBuffs } from '../roundHandling';
import { hibernatingFragrantBuff } from '../../data/techniques/blossom/3/hardyResurgence';
import { seedFragrantRose } from '../../data/techniques/blossom/2/seedFragrantRose';
import { seedCycle } from '../../data/techniques/blossom/2/seedCycle';
import type { Technique } from '../../types/technique';
import { undyingBudRobe } from '../../data/items/clothing/undyingBudRobe';
import { fragrantBlossom, seedBloom, seedBuffType } from '../../data/techniques/blossom/blossom';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const MAXHP = 1_000_000;

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const techniqueBuff = (technique: Technique, stacks: number): Buff => {
  const effect = technique.effects.find((effect) => effect.kind === 'buffSelf');
  if (!effect) throw new Error(`Expected a buff on ${technique.name}`);
  return { ...effect.buff, stacks };
};

/**
 * Hibernating Fragrant mirror with explicit priority, used to demonstrate
 * the bug when the priority is the default (0 / undefined). The real buff
 * now ships with priority 1.
 */
const makeHibernatingMirror = (stacks: number, priority: number | undefined): Buff => ({
  ...hibernatingFragrantBuff,
  stacks,
  priority,
});

const makeEntity = (buffs: Buff[]): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'lifeFlourishing',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: MAXHP, maxhp: MAXHP, power: 0 },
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

const makeEnemy = (): CombatEntity =>
  ({
    entityType: 'Enemy',
    image: '',
    realm: 'lifeFlourishing',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: MAXHP, maxhp: MAXHP, power: 0 },
    stance: { name: 'enemy', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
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
    player: {
      stances: [],
      knownTechniques: [],
      forename: 'Test',
      surname: 'Player',
    } as unknown as CurrentCombatState['player'],
  }) as unknown as CurrentCombatState;

const hibernatingStacks = (state: CurrentCombatState): number =>
  state.playerState!.buffs.find((b) => b.name === hibernatingFragrantBuff.name)?.stacks ?? 0;

const fragrantStacks = (state: CurrentCombatState): number =>
  state.playerState!.buffs.find((b) => b.name === fragrantBlossom.name)?.stacks ?? 0;

const seedPresent = (state: CurrentCombatState): boolean =>
  state.playerState!.buffs.some((b) => b.buffType === seedBuffType);

const bloomCounter: Buff = {
  name: 'Test: Bloom Counter',
  icon: '',
  canStack: true,
  stats: undefined,
  stacks: 1,
  triggeredBuffEffects: [
    {
      trigger: seedBloom,
      effects: [{ kind: 'add', amount: { value: 1, stat: undefined } }],
    },
  ],
};

describe('Hibernating Fragrant fires before the seed (issue #5265)', () => {
  it('replant works: Hibernating Fragrant converts first, armor replants the seed', () => {
    // 9 Hibernating Fragrant (priority 1) + 1 Fragrant Rose Seed + Undying Bud Robe
    const armorBuff = (undyingBudRobe.buffs?.[0] as { buff: Buff }).buff;
    const player = makeEntity([
      makeHibernatingMirror(9, hibernatingFragrantBuff.priority),
      techniqueBuff(seedFragrantRose, 1),
      { ...armorBuff, stacks: 1 },
    ]);
    const enemy = makeEnemy();
    const state = makeCombatState(player, enemy);

    expect(hibernatingStacks(state)).toBe(9);
    expect(seedPresent(state)).toBe(true);

    doStartOfRoundBuffs(state);

    // Hibernating Fragrant ran first (priority 1): it converted all 9 into
    // Fragrant Blossom and negated itself.
    expect(hibernatingStacks(state)).toBe(0);

    expect(seedPresent(state)).toBe(true);

    // Net Fragrant Blossom: 9 (Hibernating) + 8 (seed) - 6 (armor consume) = 11
    expect(fragrantStacks(state)).toBe(11);
  });

  it('regression: WITHOUT priority 1, Hibernating Fragrant runs after the seed', () => {
    const armorBuff = (undyingBudRobe.buffs?.[0] as { buff: Buff }).buff;
    const player = makeEntity([
      techniqueBuff(seedFragrantRose, 1),
      makeHibernatingMirror(9, undefined), // default priority = 0
      { ...armorBuff, stacks: 1 },
    ]);
    const enemy = makeEnemy();
    const state = makeCombatState(player, enemy);

    expect(hibernatingStacks(state)).toBe(9);
    expect(seedPresent(state)).toBe(true);

    doStartOfRoundBuffs(state);

    expect(seedPresent(state)).toBe(false);
    expect(hibernatingStacks(state)).toBe(0);
    expect(fragrantStacks(state)).toBe(17);
  });

  it('blooms once per seed stack while completing the seed type once', () => {
    const armorBuff = (undyingBudRobe.buffs?.[0] as { buff: Buff }).buff;
    const player = makeEntity([
      techniqueBuff(seedFragrantRose, 3),
      { ...fragrantBlossom, stacks: 6 },
      { ...bloomCounter },
      { ...armorBuff, stacks: 1 },
    ]);
    const enemy = makeEnemy();
    const state = makeCombatState(player, enemy);

    doStartOfRoundBuffs(state);

    expect(player.buffs.find((b) => b.name === bloomCounter.name)?.stacks).toBe(4);
    expect(fragrantStacks(state)).toBe(24);
    expect(player.buffs.find((buff) => buff.buffType === seedBuffType)?.stacks).toBe(1);
  });

  it.each([0, 7, 8])(
    'Seed Cycle checks the %i existing blossoms before the rose blooms',
    (existing) => {
      const player = makeEntity([
        techniqueBuff(seedFragrantRose, 1),
        techniqueBuff(seedCycle, 1),
        ...(existing ? [{ ...fragrantBlossom, stacks: existing }] : []),
      ]);
      const state = makeCombatState(player, makeEnemy());

      doStartOfRoundBuffs(state);

      expect(seedPresent(state)).toBe(existing === 8);
      expect(fragrantStacks(state)).toBe(existing === 8 ? 8 : existing + 8);
    },
  );

  it('deferred effects inherit their parent chain and cannot recurse through themselves', () => {
    const loopingBuff: Buff = {
      name: 'Test: Deferred Loop',
      icon: '',
      canStack: false,
      stats: undefined,
      stacks: 1,
      triggeredBuffEffects: [
        {
          trigger: 'testDeferredLoop',
          effects: [
            {
              kind: 'defer',
              effects: [
                {
                  kind: 'trigger',
                  triggerKey: 'testDeferredLoop',
                  amount: { value: 1, stat: undefined },
                },
              ],
            },
          ],
        },
      ],
    };
    const player = makeEntity([loopingBuff]);
    const enemy = makeEnemy();
    const state = makeCombatState(player, enemy);

    expect(() => triggerEffectsImpl('testDeferredLoop', player, enemy, state, [])).not.toThrow();
  });
});

it('resolves seed blossoms, then each Germination reward, then Transformative Petals', () => {
  const array = transformativePetals.effects.find((effect) => effect.kind === 'buffSelf');
  if (!array) throw new Error('Missing Transformative Petals Array');
  const player = makeEntity([
    { ...array.buff },
    { ...venomousGerminationBuff },
    { ...rampantRose, stacks: 2 },
    { ...radiantRoseSeed },
  ]);
  doStartOfRoundBuffs(makeCombatState(player, makeEnemy()));
  const stacks = (name: string) => player.buffs.find((buff) => buff.name === name)?.stacks ?? 0;
  expect(stacks('Fatal Flora (Radiant)')).toBe(1);
  expect(stacks('Fatal Flora (Razor)')).toBe(2);
  expect(stacks('Fatal Flora (Toxic)')).toBe(1);
  expect(stacks('Fatal Flora (Iron)')).toBe(0);
  expect(stacks('Razor Blossom')).toBe(10);
  expect(stacks('Toxic Blossom')).toBe(6);
  expect(stacks('Iron Blossom')).toBe(4);
});
