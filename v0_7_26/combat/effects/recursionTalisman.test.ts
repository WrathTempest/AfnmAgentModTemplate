/**
 * The Recursion Talisman makes a bargain: every Formation activation runs again,
 * as long as the wielder keeps the formation small. Both halves of that bargain
 * run through the combat engine here rather than being read off the data.
 *
 * The activations are counted with a stand-in Formation Part that banks a stack
 * each time the Formation fires, so "doubled" is a number the engine produced.
 * The gate is checked by running the real end-of-round buff step and looking for
 * the talisman's buff afterwards.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { doEndOfRoundBuffs } from '../roundHandling';
import { applyHarmonyAugment } from '../../util/harmonyAugment';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../../data/items/combatConsumables/formationParts/formationFlag';
import { recursionTalismanS } from '../../data/items/talisman/recursionTalisman';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';
import type { RecipeHarmonyType } from '../../types/crafting';
import type { TalismanItem } from '../../types';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const ACTIVATIONS = 'Activations';
const RECURSION = 'Recursion S';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = [], entityType: 'Player' | 'Enemy' = 'Player'): CombatEntity =>
  ({
    entityType,
    image: 'img',
    realm: 'lifeFlourishing',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1e9, maxhp: 1e9, power: 100 },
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
  }) as unknown as CombatEntity;

const makeState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

/** Banks one stack per Formation activation, so the count is the engine's. */
const activationCounter: Buff = {
  name: ACTIVATIONS,
  icon: 'img',
  canStack: true,
  stats: {},
  stacks: 1,
};

/** A Formation Part that does nothing but record that the Formation fired.
 *  Each part is a separate name so several can sit on one entity. */
const makePart = (index: number): Buff => ({
  name: `Test Part ${index}`,
  icon: 'img',
  canStack: false,
  stats: {},
  flag: formationPartFlag,
  buffType: formationCoreFlag,
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'buffSelf',
          buff: activationCounter,
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
  stacks: 1,
});

const parts = (count: number): Buff[] =>
  Array.from({ length: count }, (_, index) => makePart(index + 1));

const talismanBuff = (item: TalismanItem): Buff => cloneDeep(item.buffs![0].buff);

const augmented = (type: RecipeHarmonyType, quality: number): TalismanItem => {
  const built = cloneDeep(recursionTalismanS);
  built.harmonyAugment = { type, quality };
  applyHarmonyAugment(built);
  return built;
};

const stacksOf = (entity: CombatEntity, name: string): number =>
  entity.buffs.filter((b) => b.name === name).reduce((total, b) => total + (b.stacks ?? 0), 0);

const hasRecursion = (entity: CombatEntity): boolean =>
  entity.buffs.some((b) => b.name === RECURSION && b.stacks > 0);

/** Fires the Formation once and reports how many times it actually ran. */
const activateFormation = (buffs: Buff[]): number => {
  const player = makeEntity(buffs);
  const enemy = makeEntity([], 'Enemy');
  triggerEffectsImpl(
    formationCoreFlag,
    player,
    enemy,
    makeState(player, enemy),
    [],
    undefined,
    undefined,
    'p',
  );
  return stacksOf(player, ACTIVATIONS);
};

/** Ends a round with `partCount` parts on the field and reports whether the
 *  talisman's buff survived it. */
const survivesRound = (buff: Buff, partCount: number): boolean => {
  const player = makeEntity([buff, ...parts(partCount)]);
  const enemy = makeEntity([], 'Enemy');
  doEndOfRoundBuffs(makeState(player, enemy));
  return hasRecursion(player);
};

describe('Recursion Talisman: the Formation runs again', () => {
  it('fires the Formation once with no talisman', () => {
    expect(activateFormation(parts(1))).toBe(1);
  });

  it('doubles the activation while the talisman is held', () => {
    expect(activateFormation([talismanBuff(recursionTalismanS), ...parts(1)])).toBe(2);
  });

  it('triples the activation at 13 stars of Alchemical Arts', () => {
    expect(
      activateFormation([talismanBuff(augmented('alchemical', 13)), ...parts(1)]),
    ).toBe(3);
  });

  it('leaves the doubling alone below the Alchemical threshold', () => {
    expect(
      activateFormation([talismanBuff(augmented('alchemical', 12)), ...parts(1)]),
    ).toBe(2);
  });

  it('doubles every part in the formation, not just the first', () => {
    // Two parts, each banking a stack, so a doubled activation banks four.
    expect(activateFormation([talismanBuff(recursionTalismanS), ...parts(2)])).toBe(4);
  });
});

describe('Recursion Talisman: the Formation Part gate', () => {
  it('survives the round on a single Formation Part', () => {
    expect(survivesRound(talismanBuff(recursionTalismanS), 1)).toBe(true);
  });

  it('falls off at the end of a round spent over the limit', () => {
    expect(survivesRound(talismanBuff(recursionTalismanS), 2)).toBe(false);
    expect(survivesRound(talismanBuff(recursionTalismanS), 5)).toBe(false);
  });

  it('holds on for a second part once Enhancing Echo lifts the limit', () => {
    const echoed = talismanBuff(augmented('enhancingEcho', 13));
    expect(survivesRound(echoed, 2)).toBe(true);
    expect(survivesRound(echoed, 3)).toBe(false);
  });

  it('keeps the base limit below the Enhancing Echo threshold', () => {
    expect(survivesRound(talismanBuff(augmented('enhancingEcho', 12)), 2)).toBe(false);
  });
});
