/**
 * Regression test for issue #8655: when an effect's `customScaling.scaling`
 * resolves to a flag whose name contains a space (e.g. "Formation Part"),
 * the combat-log breakdown displays `(0)` for the count instead of the real
 * aggregated stack count. The player's `formationPartFlag` ("Formation Part")
 * is stored on the variable scope under `flag("Formation Part")` =
 * `"Formation_Part"`, but the log lookup only reads the raw name and never
 * the flag-normalised spelling. The actual damage calculation is unaffected
 * (`evaluateScaling` falls back to the flagged spelling); only the displayed
 * `(...)` count is wrong.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechniqueEffect } from './executeTechniqueEffect';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { executeBuff } from './executeBuff';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff, BuffEffect } from '../../types/buff';
import type { TechniqueEffect } from '../../types/technique';
import type { CurrentCombatState } from '../../types/combat';
import { scars, strikeScar } from '../../data/life/essence/scarEssence';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = [], overrides: Partial<CombatStatsMap> = {}): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000, power: 100, artefactpower: 100, ...overrides },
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
  } as unknown as CombatEntity);

const makeState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    gameFlags: {},
  } as unknown as CurrentCombatState);

/**
 * A formation-part-shaped buff: `flag` is the literal "Formation Part" string
 * (matching `formationPartFlag` in src/data/items/combatConsumables/formationParts/formationFlag.ts),
 * which the buff aggregator stores under `flag("Formation Part")` = "Formation_Part".
 * 13 distinct instances mirror the player's "I have 13 formation parts" scenario.
 */
const makeFormationPartBuff = (name: string): Buff =>
  ({
    name,
    icon: '',
    canStack: false,
    stats: undefined,
    stacks: 1,
    flag: 'Formation Part',
    buffType: 'Formation',
  } as unknown as Buff);

const healWithFormationPartScaling: BuffEffect = {
  kind: 'heal',
  amount: {
    value: 0.05,
    stat: 'artefactpower',
    customScaling: { multiplier: 0.1, scaling: 'Formation Part' },
  },
} as unknown as BuffEffect;

describe('customScaling log breakdown: flag-spaced scaling resolves in the log (issue #8655)', () => {
  it('executeTechniqueEffect: reports the real formation-part count, not 0', () => {
    const formationPartBuffs: Buff[] = [];
    for (let i = 0; i < 13; i++) {
      formationPartBuffs.push(makeFormationPartBuff(`Formation: Bead ${i}`));
    }
    const source = makeEntity(formationPartBuffs, { artefactpower: 100 });
    const target = makeEntity();
    const combatState = makeState(source, target);

    executeTechniqueEffect(
      healWithFormationPartScaling as unknown as TechniqueEffect,
      0,
      getVariablesFromEntity(source, target),
      source,
      target,
      source.animations,
      combatState,
      [],
      undefined,
      [],
      'Technique',
      undefined,
      undefined,
      'p',
    );

    const logged = JSON.stringify(combatState.combatLog);
    // The bug: the breakdown says `(0)` even though the player has 13 formation parts.
    // The fix must surface the 13 in the displayed count.
    expect(logged).not.toMatch(/per Formation Part[^0-9]*0/);
    expect(logged).toMatch(/"val":"13"/);
  });

  it('executeBuff: reports the real formation-part count, not 0', () => {
    const formationPartBuffs: Buff[] = [];
    for (let i = 0; i < 13; i++) {
      formationPartBuffs.push(makeFormationPartBuff(`Formation: Bead ${i}`));
    }
    const source = makeEntity(formationPartBuffs, { artefactpower: 100 });
    const target = makeEntity();
    const combatState = makeState(source, target);

    // Pick any one buff to host the effect; the lookups read entity-level buffs.
    executeBuff(
      [healWithFormationPartScaling],
      formationPartBuffs[0],
      source,
      target,
      combatState,
      [],
      undefined,
      'p',
    );

    const logged = JSON.stringify(combatState.combatLog);
    expect(logged).not.toMatch(/per Formation Part[^0-9]*0/);
    expect(logged).toMatch(/"val":13/);
  });

  it('Strike Scar: reports and applies the target Scars stack scaling', () => {
    const source = makeEntity();
    const target = makeEntity([{ ...scars, stacks: 2, stats: {} }]);
    const combatState = makeState(source, target);
    const startingHp = target.stats.hp;

    executeTechniqueEffect(
      strikeScar.effects[0],
      0,
      getVariablesFromEntity(source, target),
      source,
      target,
      source.animations,
      combatState,
      [],
      strikeScar,
      [],
      strikeScar.name,
      strikeScar.icon,
      undefined,
      'p',
    );

    expect(startingHp - target.stats.hp).toBe(320);
    expect(JSON.stringify(combatState.combatLog)).toMatch(/"val":"2"/);
  });
});
