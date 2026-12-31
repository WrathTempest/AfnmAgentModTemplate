/**
 * Issue #10099: Curse of Directive's Spatial Ripples reduces barrier mitigation by
 * 10 per stack with no cap, letting a barrier-only playstyle get fully pinned.
 */
import { describe, expect, it } from 'vitest';
import { directiveBlessing } from './directive';
import { createBuff } from '../../../combat/effects/createBuff';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { combatStatistics } from '../../../types/stat';
import type { Buff } from '../../../types/buff';
import type { CombatEntity } from '../../../types/entity';
import type { CombatStatsMap } from '../../../types/stat';
import type { CurrentCombatState } from '../../../types/combat';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = []): CombatEntity => ({
  entityType: 'Player',
  image: 'img',
  realm: 'mundane',
  realmProgress: 'Early',
  stats: { ...zeroStats(), maxhp: 100, hp: 100 },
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

const state = () => ({ combatLog: [] }) as unknown as CurrentCombatState;

const spatialRipplesBuff = (): Buff => {
  const triggered = directiveBlessing.buff.triggeredBuffEffects;
  if (triggered === undefined) throw new Error('Directive buff has no triggered effects');
  for (const trigger of triggered) {
    for (const eff of trigger.effects) {
      if (eff.kind === 'buffTarget' && 'buff' in eff && eff.buff?.name === 'Spatial Ripples') {
        return eff.buff;
      }
    }
  }
  throw new Error("Directive blessing does not define 'Spatial Ripples'");
};

const applyStacks = (e: CombatEntity, buff: Buff, amount: number): void => {
  createBuff(
    buff,
    amount,
    e,
    makeEntity(),
    [],
    0,
    state(),
    true,
    [],
    undefined,
    undefined,
    'p',
    undefined,
    'add',
  );
};

describe('issue #10099 - Spatial Ripples stacking cap', () => {
  it("Curse of Directive's Spatial Ripples buff is defined with a maxStacks cap", () => {
    expect(spatialRipplesBuff().maxStacks).toBeDefined();
    expect(spatialRipplesBuff().maxStacks).toBeGreaterThan(0);
  });

  it('repeated applications clamp stacks at the configured maxStacks', () => {
    registerTriggerEffectFunc(triggerEffectsImpl);
    const buff = spatialRipplesBuff();
    const cap = buff.maxStacks;
    expect(cap).toBeDefined();

    const target = makeEntity();
    applyStacks(target, buff, 4);
    applyStacks(target, buff, 4);
    applyStacks(target, buff, 4);
    applyStacks(target, buff, 4);

    const live = target.buffs.find((b) => b.name === 'Spatial Ripples');
    expect(live).toBeDefined();
    expect(live?.stacks).toBeLessThanOrEqual(cap!);
    expect(live?.stacks).toBeLessThan(16);
  });
});
