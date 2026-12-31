import { beforeAll, describe, expect, it } from 'vitest';
import { Buff, Technique } from '../../../../../types';
import { CurrentCombatState } from '../../../../../types/combat';
import { createDefaultEntity } from '../../../../../util/buffTooltipHelpers';
import { createBuff } from '../../../../../combat/effects/createBuff';
import { registerTriggerEffectFunc } from '../../../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../../../combat/effects/triggerEffectsImpl';
import { executeTechnique } from '../../../../../combat/executeTechnique';
import { doEndOfRoundBuffs } from '../../../../../combat/roundHandling';
import { getActualStat } from '../../../../../util/getActualStat';
import { getBuffTooltipString } from '../../../../../util/getBuffTooltipString';
import { moonlight, sunlight } from '../../celestial';
import { moonrise } from '../../1/moonrise';
import { celestialMagnificationBuff } from './celestialMagnification';
import { unbrokenRadianceBuff } from './unbrokenRadiance';
beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));
const setup = () => {
  const source = createDefaultEntity();
  const target = createDefaultEntity();
  source.realm = target.realm = 'pillarCreation';
  source.stats.hp = source.stats.maxhp = target.stats.hp = target.stats.maxhp = 100000;
  const state: CurrentCombatState = {
    player: undefined,
    playerState: source,
    breakthrough: undefined,
    playerStanceData: undefined,
    enemies: [],
    foughtEnemies: [],
    enemyState: target,
    lastEnemyStance: undefined,
    currentPhase: 0,
    allPhases: [],
    phaseTransitioning: false,
    roundNum: 1,
    roundState: undefined,
    consumedPills: 0,
    playerEffectTracking: {},
    enemyEffectTracking: {},
    stanceTracking: {},
    partyStanceTracking: {},
    pillTracking: {},
    autoUseRowTracking: {},
    loot: [],
    kills: [],
    qi: 0,
    combatState: undefined,
    combatLog: [],
    gameFlags: {},
    precalculatedLoot: [],
    lootBurstTriggered: false,
    lootBurstQueue: [],
  };
  const add = (buff: Buff, amount: number, enhancement = 0) =>
    createBuff(buff, amount, source, target, [], enhancement, state, false, []);
  const use = (technique: Technique) =>
    executeTechnique(
      technique,
      source,
      target,
      { techniques: [], used: [], doneUltimate: false },
      state,
      'test',
    );
  const stacks = (buff: Buff) =>
    source.buffs.find((candidate) => candidate.name === buff.name)?.stacks ?? 0;
  const damage = (name: string) => source.effectTracking[name]?.damage ?? 0;
  return { source, target, state, add, use, stacks, damage };
};

const action = (effects: Technique['effects'] = []): Technique => ({
  name: 'Test action',
  type: 'celestial',
  icon: '',
  effects,
});

describe('LF Celestial manuals', () => {
  it.each([
    [5, 0],
    [0, 5],
    [5, 5],
    [0, 0],
  ])('grows only the sole light (%i, %i)', (sun, moon) => {
    const { add, use, stacks } = setup();
    if (sun) add(sunlight, sun);
    if (moon) add(moonlight, moon);
    add(unbrokenRadianceBuff, 3);
    use(action());
    if (sun > 0 && moon === 0) expect(stacks(sunlight)).toBeGreaterThan(sun);
    else expect(stacks(sunlight)).toBe(sun);
    if (moon > 0 && sun === 0) expect(stacks(moonlight)).toBeGreaterThan(moon);
    else expect(stacks(moonlight)).toBe(moon);
  });
  it('grows the destination light after a conversion', () => {
    const { add, use, stacks } = setup();
    add(sunlight, 5);
    add(unbrokenRadianceBuff, 3);
    use(moonrise);
    expect(stacks(sunlight)).toBe(0);
    const baseline = setup();
    baseline.add(sunlight, 5);
    baseline.use(moonrise);
    expect(stacks(moonlight)).toBeGreaterThan(baseline.stacks(moonlight));
  });
  it('adds Celestial Boost from current light stacks up to 300%', () => {
    const { source, add } = setup();
    source.stats.celestialBoost = 20;
    const boost = () => getActualStat('celestialBoost', source, source.stats);
    add(celestialMagnificationBuff, 1);
    expect(boost()).toBe(20);
    add(sunlight, 1);
    expect(boost()).toBe(20.5);
    add(moonlight, 598);
    expect(boost()).toBe(319.5);
    add(sunlight, 1);
    expect(boost()).toBe(320);
    add(moonlight, 100);
    expect(boost()).toBe(320);
  });
  it('expires Magnification and decays Radiance at round end', () => {
    const { add, state, stacks } = setup();
    add(celestialMagnificationBuff, 1);
    add(unbrokenRadianceBuff, 3);
    doEndOfRoundBuffs(state);
    expect(stacks(celestialMagnificationBuff)).toBe(0);
    expect(stacks(unbrokenRadianceBuff)).toBe(2);
  });
  it('renders both buff tooltips without unresolved placeholders', () => {
    for (const buff of [unbrokenRadianceBuff, celestialMagnificationBuff]) {
      expect(getBuffTooltipString(buff).tooltip).not.toMatch(/\{[^}]+\}/);
    }
  });
});
