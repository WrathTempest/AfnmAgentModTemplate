/**
 * Damage interceptors: the three remaining hooks in dealDamage's defensive
 * chain. The same call runs at each of the three phases, selected by the `phase`
 * argument.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { applyDamageInterceptors } from './applyDamageInterceptors';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';
import type { DamageType } from '../../types/DamageType';
import type { InterceptorPhase } from '../../types';
import { nightmareLayer } from '../../data/life/forms/tier2/illusionist/nightmareWeaver';
import { nightmareAbsorption } from '../../data/life/forms/tier3/nightmareWeaver/undyingNightmare';
import { breathOfPower } from '../../data/life/essence/breathEssence';
import { dreamLayer, dreamLayerConsumedTrigger } from '../../data/life/forms/tier1/illusionist';
import { deepenedDreams } from '../../data/life/forms/tier2/illusionist/phantasmalBastion';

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
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 100 },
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

const state = (player: CombatEntity, enemy: CombatEntity) =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
  }) as unknown as CurrentCombatState;

type Interceptor = NonNullable<Buff['damageInterceptorEffects']>[number];

const interceptorBuff = (name: string, entries: Interceptor[], stacks = 1): Buff =>
  ({
    name,
    icon: '',
    canStack: true,
    stats: undefined,
    stacks,
    damageInterceptorEffects: entries,
  }) as unknown as Buff;

const halve = (extra: Partial<Interceptor> = {}): Interceptor =>
  ({ damageModifier: { kind: 'multiply', value: 0.5 }, ...extra }) as Interceptor;

const intercept = (
  damage: number,
  buffs: Buff[],
  opts: {
    phase?: InterceptorPhase;
    damageType?: DamageType;
    parentBuffs?: string[];
  } = {},
): { damage: number; target: CombatEntity } => {
  const target = makeEntity(buffs);
  const source = makeEntity();
  const r = applyDamageInterceptors(
    damage,
    target,
    source,
    state(target, source),
    opts.parentBuffs ?? [],
    getVariablesFromEntity(target, source),
    'p',
    opts.phase ?? 'preBarrier',
    opts.damageType,
  );
  return { damage: r.modifiedDamage, target };
};

describe('applyDamageInterceptors', () => {
  it.each([0, -100])('does not trigger Nightmare Layer healing at %s HP (issue #14210)', (hp) => {
    const target = makeEntity([
      { ...nightmareLayer, stacks: 2 },
      { ...nightmareAbsorption },
      { ...breathOfPower },
    ]);
    target.stats.hp = hp;
    const source = makeEntity();
    const combatState = state(target, source);
    const result = applyDamageInterceptors(
      100,
      target,
      source,
      combatState,
      [],
      getVariablesFromEntity(target, source),
      'combat.test',
      'preBarrier',
      undefined,
    );

    expect(result.modifiedDamage).toBe(100);
    expect(target.stats.hp).toBe(hp);
    expect(source.stats.hp).toBe(100000);
    expect(target.buffs.find((buff) => buff.name === nightmareLayer.name)?.stacks).toBe(2);
    expect(combatState.combatLog).toEqual([]);
  });

  it('passes damage through with no interceptors (case 1)', () => {
    expect(intercept(100, []).damage).toBe(100);
  });

  it('rounds damage up only once a buff is present to intercept it (case 2)', () => {
    expect(intercept(100.9, []).damage).toBe(100.9);
    expect(intercept(101.9, [interceptorBuff('Ward', [halve()])]).damage).toBe(51);
  });

  it('applies a multiply modifier, rounded up (case 3)', () => {
    expect(intercept(101, [interceptorBuff('Ward', [halve()])]).damage).toBe(51);
  });

  it('applies a reduce modifier as a percentage (case 4)', () => {
    const reduce = { damageModifier: { kind: 'reduce', percent: 25 } } as Interceptor;
    expect(intercept(100, [interceptorBuff('Ward', [reduce])]).damage).toBe(75);
  });

  it('scales a reduce percentage by percentScaling (case 5)', () => {
    // 10% base scaled by 3 stacks = 30%.
    const reduce = {
      damageModifier: {
        kind: 'reduce',
        percent: 10,
        percentScaling: { value: 1, stat: undefined, scaling: 'stacks' },
      },
    } as Interceptor;
    expect(intercept(100, [interceptorBuff('Ward', [reduce], 3)]).damage).toBe(70);
  });

  it('applies an expression modifier, rounded up (case 6)', () => {
    const expr = {
      damageModifier: { kind: 'expression', expression: 'damage - 30' },
    } as Interceptor;
    expect(intercept(100, [interceptorBuff('Ward', [expr])]).damage).toBe(70);
  });

  it('selects interceptors by PHASE, defaulting to preBarrier (case 7)', () => {
    const untagged = [interceptorBuff('Ward', [halve()])];
    expect(intercept(100, untagged, { phase: 'preBarrier' }).damage).toBe(50);
    expect(intercept(100, untagged, { phase: 'postBarrier' }).damage).toBe(100);

    const tagged = [interceptorBuff('Late', [halve({ phase: 'postBarrier' })])];
    expect(intercept(100, tagged, { phase: 'postBarrier' }).damage).toBe(50);
    expect(intercept(100, tagged, { phase: 'preBarrier' }).damage).toBe(100);
  });

  it('does not trigger a removed Dream Layer interceptor a second time', () => {
    const deepenedEffect = deepenedDreams.effects[0];
    if (!deepenedEffect || deepenedEffect.kind !== 'buffSelf') {
      throw new Error('Deepened Dreams should apply its buff');
    }

    const triggerCounter: Buff = {
      name: 'Dream Trigger Counter',
      icon: '',
      canStack: true,
      stacks: 1,
      stats: undefined,
      triggeredBuffEffects: [
        {
          trigger: dreamLayerConsumedTrigger,
          effects: [
            {
              kind: 'add',
              amount: {
                value: 1,
                stat: undefined,
              },
            },
          ],
        },
      ],
    };

    const result = intercept(100, [
      { ...deepenedEffect.buff, stacks: 1 },
      { ...dreamLayer, stacks: 1 },
      triggerCounter,
    ]);

    expect(result.damage).toBe(50);
    expect(result.target.buffs.find((buff) => buff.name === 'Dream Layer')).toBeUndefined();
    expect(result.target.buffs.find((buff) => buff.name === triggerCounter.name)?.stacks).toBe(2);
  });

  it('filters by damage type, treating undefined as `normal` (case 8)', () => {
    const typed = [interceptorBuff('Ward', [halve({ damageTypes: ['corrupt'] })])];
    expect(intercept(100, typed, { damageType: 'corrupt' }).damage).toBe(50);
    expect(intercept(100, typed, {}).damage).toBe(100);

    const untyped = [interceptorBuff('Ward', [halve({ damageTypes: ['normal'] })])];
    expect(intercept(100, untyped, {}).damage).toBe(50);
  });

  it('skips a buff already on the parent chain (case 9)', () => {
    expect(
      intercept(100, [interceptorBuff('Ward', [halve()])], { parentBuffs: ['Ward'] }).damage,
    ).toBe(100);
  });

  it('applies only the FIRST matching interceptor per buff (case 10)', () => {
    // Both would halve; the loop breaks after the first.
    expect(intercept(100, [interceptorBuff('Ward', [halve(), halve()])]).damage).toBe(50);
  });

  it('does not let a non-matching entry consume the first-match slot (case 11)', () => {
    // Two shapes, because they exercise different code. A wrong PHASE is filtered
    // out before the loop body; a wrong DAMAGE TYPE is a `continue` inside it.
    // Only the second distinguishes continue from break.
    const byPhase = interceptorBuff('Ward', [halve({ phase: 'postBarrier' }), halve()]);
    expect(intercept(100, [byPhase]).damage).toBe(50);

    const byType = interceptorBuff('Ward', [halve({ damageTypes: ['corrupt'] }), halve()]);
    expect(intercept(100, [byType]).damage).toBe(50);
  });

  it('chains buffs, each on the previous result (case 12)', () => {
    const r = intercept(100, [interceptorBuff('A', [halve()]), interceptorBuff('B', [halve()])]);
    expect(r.damage).toBe(25);
  });

  it('runs the interceptor’s effects even when the damage did not change (case 13)', () => {
    // Contrast applyTechniqueAmplifiers, whose effects are gated on a
    // function-level wasAmplified flag. Here there is no such gate: a
    // multiply-by-1 interceptor still consumes itself.
    const noop = halve();
    (noop as { damageModifier: { value: number } }).damageModifier.value = 1;
    (noop as { effects?: unknown }).effects = [{ kind: 'negate' }];
    const r = intercept(100, [interceptorBuff('Ward', [noop])]);
    expect(r.damage).toBe(100);
    expect(r.target.buffs.find((b) => b.name === 'Ward')).toBeUndefined();
  });

  it('never returns a negative amount (case 14)', () => {
    const expr = {
      damageModifier: { kind: 'expression', expression: 'damage - 500' },
    } as Interceptor;
    expect(intercept(100, [interceptorBuff('Ward', [expr])]).damage).toBe(0);
  });

  /**
   * Trigger conditions use a narrower scope than damage modifiers: triggers get
   * the buff's internal state plus current damage, while reduce scaling and
   * expression modifiers get `child({ damage, stacks })`. Handing the trigger
   * the wider layer changes which interceptors fire.
   */
  it('gates an interceptor on its trigger (case 15)', () => {
    const gated = (condition: string): Interceptor =>
      ({
        damageModifier: { kind: 'multiply', value: 0.5 },
        trigger: { kind: 'condition', condition },
      }) as Interceptor;
    // `damage` is injected, so a threshold on it decides.
    expect(intercept(100, [interceptorBuff('Ward', [gated('damage - 50')])]).damage).toBe(50);
    expect(intercept(50, [interceptorBuff('Ward', [gated('damage - 50')])]).damage).toBe(50);
  });

  it('exposes the interceptor buff internal state to its trigger condition', () => {
    const gated = interceptorBuff('Ward', [
      halve({ trigger: { kind: 'condition', condition: 'cooldown == 0' } }),
    ]);
    gated.internalState = { cooldown: 3 };

    expect(intercept(100, [gated]).damage).toBe(100);

    gated.internalState.cooldown = 0;
    expect(intercept(100, [gated]).damage).toBe(50);
  });

  it('the trigger reads the RUNNING damage, not the incoming (case 16)', () => {
    // Ward A halves 100 to 50, so Ward B's `damage - 50` sees 50 and fails.
    // Reading the incoming 100 instead would pass and halve again to 25.
    const gated = {
      damageModifier: { kind: 'multiply', value: 0.5 },
      trigger: { kind: 'condition', condition: 'damage - 50' },
    } as Interceptor;
    const r = intercept(100, [interceptorBuff('A', [halve()]), interceptorBuff('B', [gated])]);
    expect(r.damage).toBe(50);
  });

  it('the trigger layer carries `damage` but NOT `stacks` (case 17)', () => {
    // A `buff: 'self'` trigger reads the holder's stacks through selfStacks, so
    // it sees 3 either way.
    const bySelf = {
      damageModifier: { kind: 'multiply', value: 0.5 },
      trigger: { kind: 'buff', buff: 'self', count: 3, mode: 'more' },
    } as Interceptor;
    expect(intercept(100, [interceptorBuff('Ward', [bySelf], 3)]).damage).toBe(50);
    expect(intercept(100, [interceptorBuff('Ward', [bySelf], 2)]).damage).toBe(100);

    // An EXPRESSION trigger naming `stacks` does not: the layer never wrote it,
    // so it resolves off the entity scope, where it is absent and reads 0.
    // Both amplifier files inject it here; this one does not.
    const byExpression = {
      damageModifier: { kind: 'multiply', value: 0.5 },
      trigger: { kind: 'condition', condition: 'stacks' },
    } as Interceptor;
    expect(intercept(100, [interceptorBuff('Ward', [byExpression], 3)]).damage).toBe(100);
  });

  it('the reduce scaling DOES see stacks through its own layer (case 18)', () => {
    // Same holder, same 3 stacks, and here the layer carries them: case 5 shows
    // the scaling reading `stacks`, which the trigger above cannot.
    const reduce = {
      damageModifier: {
        kind: 'reduce',
        percent: 10,
        percentScaling: { value: 1, stat: undefined, scaling: 'stacks' },
      },
    } as Interceptor;
    expect(intercept(100, [interceptorBuff('Ward', [reduce], 3)]).damage).toBe(70);
  });
});
