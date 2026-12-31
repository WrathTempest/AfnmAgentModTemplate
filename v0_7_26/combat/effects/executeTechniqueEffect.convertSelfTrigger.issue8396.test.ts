/**
 * Regression test for issue #8396: when a technique's `effects` array contains
 * a `convertSelf` that turns Sunlight into Moonlight, the Sunlight buff's
 * heal-on-conversion does NOT fire. The player reports "when I convert from
 * sunlight to moonlight I am not healing".
 *
 * The `convertSelf` effect is implemented twice:
 *   - in executeBuff (as an afterTechniqueEffect / buffSelf path) - fires the
 *     `convert.<source>.<target>` trigger before consuming, so listeners on
 *     the source buff react. ✓
 *   - in executeTechniqueEffect (as a direct technique effect) - consumes the
 *     source and creates the target WITHOUT firing the trigger. ✗
 *
 * Every Sunlight/Moonlight-converting technique (Sun Strike, Moonrise,
 * Searing Lance, Heavenly Blast, Dawning Rage, Descending Star, Solar Flare,
 * Sun Blast, Sunlight Infusion, Eternal Heavens, ...) hits the broken path.
 * Twisting Heavens routes through afterTechniqueEffects and so worked by
 * accident.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechniqueEffect } from './executeTechniqueEffect';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { TechniqueEffect } from '../../types/technique';
import type { CurrentCombatState } from '../../types/combat';
import { sunlight, sunlightToMoonlight } from '../../data/techniques/celestial/celestial';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (overrides: Partial<{ buffs: Buff[]; hp: number; power: number }> = {}): CombatEntity => {
  const buffs = (overrides.buffs ?? []).map((b) => ({ ...b, uniqueId: b.name + '_' + (b.stacks ?? 0) }));
  return {
    entityType: 'Player',
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: overrides.hp ?? 100000, maxhp: 100000, power: overrides.power ?? 100 },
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
  } as unknown as CombatEntity;
};

const makeState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    gameFlags: {},
  }) as unknown as CurrentCombatState;

/** Mirrors the real Sunlight buff: a triggeredBuffEffects entry on
 *  `convert.Sunlight.Moonlight` that emits a heal. The heal is large enough
 *  (1000 base * power) that any failure to fire is visible as a 0 HP delta. */
const makeHealListenerBuff = (healBase: number): Buff => ({
  ...sunlight,
  stacks: 1,
  triggeredBuffEffects: [
    {
      trigger: sunlightToMoonlight,
      effects: [
        {
          kind: 'heal',
          amount: { value: healBase, stat: 'power' },
        },
      ],
    },
  ],
});

const runConvertSelf = (
  sourceBuffs: Buff[],
  opts: { hp?: number; power?: number } = {},
): { beforeHp: number; afterHp: number; source: CombatEntity } => {
  const source = makeEntity({ buffs: sourceBuffs, hp: opts.hp ?? 500, power: opts.power ?? 100 });
  const target = makeEntity();
  const combatState = makeState(source, target);
  const beforeHp = source.stats.hp;

  executeTechniqueEffect(
    {
      kind: 'convertSelf',
      source: makeHealListenerBuff(1000),
      target: { name: 'Moonlight', icon: '', canStack: true, stats: undefined, stacks: 1 } as Buff,
      amount: { value: 1, stat: undefined },
    } as unknown as TechniqueEffect,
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
  return { beforeHp, afterHp: source.stats.hp, source };
};

describe('executeTechniqueEffect.convertSelf: fires convert.<source>.<target> trigger (issue #8396)', () => {
  it('heals the source when converting Sunlight to Moonlight via technique effects', () => {
    // The Sunlight buff carries a triggeredBuffEffects heal on
    // convert.Sunlight.Moonlight. The convertSelf effect in executeTechniqueEffect
    // must fire that trigger before consuming the source so the heal lands.
    const beforeHp = 500;
    const { afterHp, source } = runConvertSelf(
      [{ ...makeHealListenerBuff(1000), stacks: 1 } as Buff],
      { hp: beforeHp, power: 100 },
    );

    // The heal is 1000 base * 100 power = 100000; HP is 500 + 100000 = 100500,
    // capped at maxhp 100000. So expected after = 100000 (full HP).
    expect(afterHp).toBeGreaterThan(beforeHp);
    expect(afterHp).toBe(source.stats.maxhp);
  });

  it('fires the convert.Sunlight.Moonlight trigger exactly once per convertSelf', () => {
    // With Sunlight stacks = 1 the technique consumes one stack and the heal
    // should land exactly once. Before the fix the heal never lands, so
    // afterHp === beforeHp.
    const { afterHp } = runConvertSelf(
      [{ ...makeHealListenerBuff(1000), stacks: 1 } as Buff],
      { hp: 500, power: 100 },
    );
    expect(afterHp).toBe(100000);
  });

  it('does not fire the trigger when the source has no stacks (no-op conversion)', () => {
    // No Sunlight stacks: nothing to convert, so the heal must NOT land either
    // (mirroring executeBuff.convertSelf which guards `sourceBuffInstance &&
    // sourceBuffInstance.stacks > 0`).
    const { beforeHp, afterHp } = runConvertSelf([], { hp: 500, power: 100 });
    expect(afterHp).toBe(beforeHp);
  });
});
