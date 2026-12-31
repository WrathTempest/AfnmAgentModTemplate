/**
 * Regression test for issue #8259: Myriad Genesis + Hemorrhagic Overload (last
 * action of the round) granted Aspect of Blood but not Aspect of Fist, even
 * though Hemorrhagic Overload is both `fist` and `blood`.
 *
 * The set-completion branch in Myriad Genesis' `use.<school>` listeners used to
 * both grant the Aspect AND spend the marks in the same trigger. When a
 * dual-school technique (Hemorrhagic Overload, type: ['fist', 'blood']) fired
 * both `use.fist` and `use.blood`, the first listener saw
 * `unique_myriadMark >= 6`, granted its Aspect, and consumed the marks; the
 * second listener then saw `unique_myriadMark < 6` and fell into the
 * BUILDING_CONDITION branch, granting a fresh `Mark of <school>` instead of
 * the second Aspect.
 *
 * Fix: the mark spend moved to the Myriad Genesis buff's
 * `afterTechniqueEffects`, which runs after BOTH `use.<school>` triggers of
 * the completing technique have fired. Now the second `use.<school>` listener
 * still observes the full set, and a dual-school completing technique grants
 * one Aspect per school.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { doStartOfRoundBuffs } from '../../../combat/roundHandling';
import { myriadGenesis } from './myriadGenesis';
import { hemorrhagicOverload } from '../dual/4/masterTrial/hemorrhagicOverload';
import { moonlight } from '../celestial/celestial';
import type { Buff, Technique } from '../../../types';
import type { CombatEntity } from '../../../types/entity';
import type { CurrentCombatState, EntityRoundState } from '../../../types/combat';
import { combatStatistics } from '../../../types/stat';
import type { CombatStatsMap } from '../../../types/stat';
import { bloodCorruption } from '../blood/blood';

// Minimal neutral (type: 'none') technique used purely as a trigger source for
// the neutral-technique edge case. Has no listeners and fires no `use.<school>`
// triggers, so it should never consume the Myriad Genesis mark set.
const neutralTechnique: Technique = {
  name: 'Neutral Test Technique',
  icon: '',
  type: 'none',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Neutral Test Buff',
        icon: '',
        canStack: false,
        stats: undefined,
        stacks: 1,
      },
      amount: { value: 1, stat: undefined },
    },
  ],
};

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'lifeFlourishing',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 1000 },
    stance: { name: 'test', techniques: [] },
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
    player: undefined,
    playerState: player,
    enemyState: enemy,
    breakthrough: undefined,
    enemies: [],
    foughtEnemies: [],
    allPhases: [],
    currentPhase: 0,
    phaseTransitioning: false,
    playerStanceData: {
      playerStanceIndex: 0,
      usedPlayerStanceOpeners: [],
      lastPlayerStance: '',
      lastCycleKey: undefined,
    },
    lastEnemyStance: undefined,
    roundNum: 1,
    consumedPills: 0,
    pillTracking: {},
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
    playerEffectTracking: {},
    enemyEffectTracking: {},
    stanceTracking: {},
    partyStanceTracking: {},
    combatLog: [],
    loot: [],
    kills: [],
    qi: 0,
    precalculatedLoot: [],
    lootBurstTriggered: false,
    lootBurstQueue: [],
    combatState: undefined,
    permanentStatChanges: {},
  }) as unknown as CurrentCombatState;

const makeRoundState = (): EntityRoundState => ({
  techniques: [],
  used: [],
  doneUltimate: false,
});

const buffStacks = (player: CombatEntity, name: string): number =>
  player.buffs.find((b) => b.name === name)?.stacks ?? 0;

const makeMyriadGenesisBuff = (): Buff => {
  const def = myriadGenesis.effects.find(
    (e): e is { kind: 'buffSelf'; buff: Buff } & typeof e => e.kind === 'buffSelf',
  );
  if (!def) throw new Error('Myriad Genesis buff not found');
  return { ...def.buff, stacks: 1, uniqueId: 'myriad-genesis-test' };
};

const getCelestialAspect = (): Buff => {
  const genesisBuff = myriadGenesis.effects.find(
    (effect): effect is { kind: 'buffSelf'; buff: Buff } & typeof effect =>
      effect.kind === 'buffSelf',
  )?.buff;
  const listener = genesisBuff?.triggeredBuffEffects?.find(
    (trigger) => trigger.trigger === 'use.celestial',
  );
  const aspectEffect = listener?.effects.find(
    (effect) =>
      effect.kind === 'buffSelf' &&
      'name' in effect.buff &&
      effect.buff.name === 'Aspect of Celestial',
  );
  if (!aspectEffect || aspectEffect.kind !== 'buffSelf' || !('name' in aspectEffect.buff)) {
    throw new Error('Myriad Genesis Celestial Aspect not found');
  }
  return aspectEffect.buff;
};

const makeMark = (name: string, markFlag: string): Buff => ({
  name,
  displayName: name,
  icon: '',
  canStack: false,
  stats: undefined,
  flag: markFlag,
  stacks: 1,
  uniqueId: `mark-${name}`,
});

const seedAllMarks = (player: CombatEntity) => {
  const MARK_FLAG = 'myriadMark';
  // Distinct names but shared flag so `unique_myriadMark` is 6.
  for (const name of [
    'Mark of Fist',
    'Mark of Blood',
    'Mark of Weapon',
    'Mark of Celestial',
    'Mark of Cloud',
    'Mark of Blossom',
  ]) {
    player.buffs.push(makeMark(name, MARK_FLAG));
  }
};

const runTechnique = (player: CombatEntity, technique: Technique) => {
  const enemy = makeEntity();
  const combatState = makeCombatState(player, enemy);
  executeTechnique(
    technique,
    player,
    enemy,
    makeRoundState(),
    combatState,
    'combat.round.1.player',
  );
};

describe('Myriad Genesis: dual-school last action (issue #8259)', () => {
  it('Hemorrhagic Overload (fist+blood) as the completing action grants BOTH Aspect of Fist AND Aspect of Blood', () => {
    const player = makeEntity();
    player.buffs.push(makeMyriadGenesisBuff());
    // Hemorrhagic Overload requires 5 Blood Corruption to fire.
    player.buffs.push({ ...bloodCorruption, stacks: 5, uniqueId: 'blood-corrupt-test' });
    seedAllMarks(player);

    runTechnique(player, hemorrhagicOverload);

    expect(buffStacks(player, 'Aspect of Fist')).toBe(1);
    expect(buffStacks(player, 'Aspect of Blood')).toBe(1);
  });

  it('All six Marks are consumed after the completing technique', () => {
    const player = makeEntity();
    player.buffs.push(makeMyriadGenesisBuff());
    player.buffs.push({ ...bloodCorruption, stacks: 5, uniqueId: 'blood-corrupt-test' });
    seedAllMarks(player);

    runTechnique(player, hemorrhagicOverload);

    for (const name of [
      'Mark of Fist',
      'Mark of Blood',
      'Mark of Weapon',
      'Mark of Celestial',
      'Mark of Cloud',
      'Mark of Blossom',
    ]) {
      expect(buffStacks(player, name)).toBe(0);
    }
  });
});

describe('Myriad Genesis: neutral technique edge case (review #8304)', () => {
  it('A neutral technique (type: none) with a complete set does NOT consume the Marks', () => {
    const player = makeEntity();
    player.buffs.push(makeMyriadGenesisBuff());
    seedAllMarks(player);

    runTechnique(player, neutralTechnique);

    // None of the school Marks are consumed, since the technique does not
    // match any `use.<school>` trigger.
    for (const name of [
      'Mark of Fist',
      'Mark of Blood',
      'Mark of Weapon',
      'Mark of Celestial',
      'Mark of Cloud',
      'Mark of Blossom',
    ]) {
      expect(buffStacks(player, name)).toBe(1);
    }
    // No Aspect was granted either.
    expect(buffStacks(player, 'Aspect of Fist')).toBe(0);
    expect(buffStacks(player, 'Aspect of Blood')).toBe(0);
  });
});

describe('Myriad Genesis: Celestial Aspect stack scaling', () => {
  it('grants three Sunlight stacks per Aspect of Celestial stack at round start', () => {
    const player = makeEntity();
    const enemy = makeEntity();
    player.buffs.push({ ...getCelestialAspect(), stacks: 2, uniqueId: 'celestial-aspect-test' });
    const combatState = makeCombatState(player, enemy);

    doStartOfRoundBuffs(combatState);

    expect(buffStacks(player, 'Sunlight')).toBe(6);
    expect(buffStacks(player, 'Moonlight')).toBe(0);
  });

  it('grants three Moonlight stacks per Aspect stack when Moonlight is higher', () => {
    const player = makeEntity();
    const enemy = makeEntity();
    player.buffs.push({ ...getCelestialAspect(), stacks: 2, uniqueId: 'celestial-aspect-test' });
    player.buffs.push({ ...moonlight, stacks: 5, uniqueId: 'moonlight-test' });
    const combatState = makeCombatState(player, enemy);

    doStartOfRoundBuffs(combatState);

    expect(buffStacks(player, 'Sunlight')).toBe(0);
    expect(buffStacks(player, 'Moonlight')).toBe(11);
  });
});
