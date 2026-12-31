// Regression for issue #9845: Corroding Shroud's Corroding buff tooltip showed
// "1" instead of the actual per-stack damage because the damageSelf eqn was
// stripped during tooltip rendering.
import { describe, expect, it, beforeAll } from 'vitest';
import { registerExecuteBuffFunc } from './effects/executeBuffRef';
import { executeBuff } from './effects/executeBuff';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { applyDamageInterceptors } from './effects/applyDamageInterceptors';
import { getBuffTooltipString } from '../util/getBuffTooltipString';
import type { Buff } from '../types/buff';
import type { CombatEntity } from '../types/entity';
import type { CurrentCombatState } from '../types/combat';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = []): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 100 },
    stance: { name: '', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    defenseFactor: 1,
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
  }) as unknown as CurrentCombatState;

const loadShroudBuffDef = async (): Promise<Buff> => {
  const mod = await import('../data/techniques/none/shadow/6/corrodingShroud');
  const shroudEffect = mod.corrodingShroud.effects[0];
  if (shroudEffect.kind !== 'buffSelf') throw new Error('expected buffSelf');
  return (shroudEffect as { buff: Buff }).buff;
};

const loadCorrodingBuffDef = async (): Promise<Buff> => {
  const shroudBuffDef = await loadShroudBuffDef();
  const interceptEffect = shroudBuffDef.damageInterceptorEffects![0].effects![0];
  if (interceptEffect.kind !== 'buffSelf') throw new Error('expected buffSelf');
  if (!('name' in interceptEffect.buff)) throw new Error('expected concrete buff');
  return interceptEffect.buff;
};

describe('issue #9845: Corroding buff tooltip should reflect actual per-stack damage', () => {
  it('after a 1000 damage hit, the Corroding tooltip shows the actual per-stack damage', async () => {
    const shroudBuffDef = await loadShroudBuffDef();
    const player = makeEntity([{ ...shroudBuffDef, stacks: 1 }]);
    const enemy = makeEntity();

    applyDamageInterceptors(
      1000,
      player,
      enemy,
      makeCombatState(player, enemy),
      [],
      getVariablesFromEntity(player, enemy),
      'p',
      'preBarrier',
      undefined,
    );

    const corroding = player.buffs.find((b) => b.name === 'Corroding');
    expect(corroding).toBeDefined();
    expect(corroding!.internalState?.damage).toBe(33);

    const tooltip = getBuffTooltipString(corroding!).tooltip;

    expect(tooltip).not.toContain('tooltip-num">1</span>');
    expect(tooltip).toContain('tooltip-num">33</span>');
  });

  it('with internalState.damage = 1.1, the Corroding tooltip shows "1.1", not "1"', async () => {
    const corrodingBuffDef = await loadCorrodingBuffDef();
    const instance: Buff = {
      ...corrodingBuffDef,
      stacks: 9,
      internalState: { damage: 1.1 },
    };

    const tooltip = getBuffTooltipString(instance).tooltip;

    expect(tooltip).not.toContain('tooltip-num">1</span>');
    expect(tooltip).toContain('tooltip-num">1.1</span>');
  });
});
