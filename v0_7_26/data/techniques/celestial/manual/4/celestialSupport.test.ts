import { beforeAll, describe, expect, it } from 'vitest';
import { Buff, CombatEntity, Technique } from '../../../../../types';
import { CurrentCombatState } from '../../../../../types/combat';
import { createDefaultEntity } from '../../../../../util/buffTooltipHelpers';
import { createBuff } from '../../../../../combat/effects/createBuff';
import { registerTriggerEffectFunc } from '../../../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../../../combat/effects/triggerEffectsImpl';
import { executeTechnique } from '../../../../../combat/executeTechnique';
import { doEndOfRoundBuffs } from '../../../../../combat/roundHandling';
import { celestialRotation, frozenStars, moonlight, sunlight } from '../../celestial';
import { celestialCharge, celestialReservoir, celestialReservoirBuff } from './celestialReservoir';
import { celestialWard, orbitingWard, orbitingWardBuff } from './orbitingWard';

beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

const setup = () => {
  const source = createDefaultEntity();
  const target = createDefaultEntity();
  source.realm = target.realm = 'coreFormation';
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
    noCrit: true,
  };
  const add = (buff: Buff, amount: number) =>
    createBuff(buff, amount, source, target, [], 0, state, false, []);
  const use = (technique: Technique) =>
    executeTechnique(
      technique,
      source,
      target,
      { techniques: [], used: [], doneUltimate: false },
      state,
      'test',
    );
  return { source, target, state, add, use };
};

const stacks = (entity: CombatEntity, buff: Buff) =>
  entity.buffs.find((candidate) => candidate.name === buff.name)?.stacks ?? 0;

const action = (effects: Technique['effects'] = []): Technique => ({
  name: 'Test technique',
  icon: '',
  type: 'none',
  effects,
});
const gain = (...lights: Buff[]): Technique =>
  action(
    lights.map((buff) => ({
      kind: 'buffSelf',
      buff,
      amount: { value: 2, stat: undefined },
    })),
  );
const convert = (from = sunlight, to = moonlight): Technique =>
  action([
    {
      kind: 'convertSelf',
      source: from,
      target: to,
      triggerKey: celestialRotation,
      amount: { value: 1, stat: undefined, scaling: from.name },
    },
  ]);

describe('Celestial Reservoir', () => {
  it('starts charging on its own activation', () => {
    const { source, use } = setup();
    use(celestialReservoir);
    expect(stacks(source, celestialReservoirBuff)).toBeGreaterThan(0);
    expect(stacks(source, celestialCharge)).toBe(1);
  });

  it('banks charges and pays once for each light, then grants one new charge', () => {
    const { source, add, use } = setup();
    add(celestialReservoirBuff, 3);
    use(action());
    use(action());
    use(action());
    expect(stacks(source, celestialCharge)).toBe(3);
    use(gain(sunlight, sunlight, moonlight));
    expect(stacks(source, sunlight)).toBe(7);
    expect(stacks(source, moonlight)).toBe(5);
    expect(stacks(source, celestialCharge)).toBe(1);
    use(gain(moonlight));
    expect(stacks(source, sunlight)).toBe(7);
    expect(stacks(source, moonlight)).toBe(8);
    expect(stacks(source, celestialCharge)).toBe(1);
  });

  it('pays charges on conversion without generating a new charge', () => {
    const { source, add, use } = setup();
    add(celestialReservoirBuff, 3);
    add(celestialCharge, 3);
    add(sunlight, 2);
    use(convert());
    expect(stacks(source, sunlight)).toBe(0);
    expect(stacks(source, moonlight)).toBe(5);
    expect(stacks(source, celestialCharge)).toBe(0);
  });

  it('counts conversion and light gained from post-technique buffs', () => {
    const { source, add, use } = setup();
    add(celestialReservoirBuff, 3);
    add(celestialCharge, 3);
    add(sunlight, 2);
    add(
      {
        name: 'Late conversion',
        icon: '',
        canStack: false,
        stats: undefined,
        stacks: 1,
        priority: -100,
        afterTechniqueEffects: [
          {
            kind: 'convertSelf',
            source: sunlight,
            target: moonlight,
            triggerKey: celestialRotation,
            amount: { value: 1, stat: undefined, scaling: sunlight.name },
          },
        ],
      },
      1,
    );
    use(action());
    expect(stacks(source, sunlight)).toBe(0);
    expect(stacks(source, moonlight)).toBe(5);
    expect(stacks(source, celestialCharge)).toBe(0);
  });

  it('ignores light gained outside the current technique and zero-stack gains', () => {
    const { source, add, use } = setup();
    add(celestialReservoirBuff, 3);
    add(celestialCharge, 3);
    add(sunlight, 2);
    use(action([{ kind: 'buffSelf', buff: moonlight, amount: { value: 0, stat: undefined } }]));
    expect(stacks(source, sunlight)).toBe(2);
    expect(stacks(source, moonlight)).toBe(0);
    expect(stacks(source, celestialCharge)).toBe(4);
  });

  it('keeps stored charges when the reservoir expires', () => {
    const { source, state, add, use } = setup();
    add(celestialReservoirBuff, 1);
    add(celestialCharge, 3);
    doEndOfRoundBuffs(state);
    expect(stacks(source, celestialReservoirBuff)).toBe(0);
    expect(stacks(source, celestialCharge)).toBe(3);
    use(gain(sunlight));
    expect(stacks(source, sunlight)).toBe(5);
    expect(stacks(source, celestialCharge)).toBe(0);
  });
});

describe('Orbiting Ward', () => {
  it('generates wards in both directions and decays while preserving earned wards', () => {
    const { source, state, add, use } = setup();
    use(orbitingWard);
    const duration = stacks(source, orbitingWardBuff);
    add(sunlight, 2);
    use(convert());
    use(convert(moonlight, sunlight));
    expect(stacks(source, orbitingWardBuff)).toBe(duration);
    expect(stacks(source, celestialWard)).toBe(2);
    doEndOfRoundBuffs(state);
    expect(stacks(source, orbitingWardBuff)).toBe(duration - 1);
    expect(stacks(source, celestialWard)).toBe(2);
  });

  it('does not reward a blocked or empty conversion and lets the reservoir charge', () => {
    const { source, add, use } = setup();
    add(orbitingWardBuff, 3);
    add(celestialReservoirBuff, 3);
    use(convert());
    expect(stacks(source, celestialWard)).toBe(0);
    expect(stacks(source, celestialCharge)).toBe(1);
    add(sunlight, 2);
    add(frozenStars, 1);
    use(convert());
    expect(stacks(source, celestialWard)).toBe(0);
    expect(stacks(source, celestialCharge)).toBe(2);
    expect(stacks(source, sunlight)).toBe(2);
  });

  it('consumes one ward per hit and stops reducing damage when wards run out', () => {
    const { source, target, state, add } = setup();
    add(celestialWard, 2);
    const hit = () =>
      executeTechnique(
        action([{ kind: 'damage', amount: { value: 100, stat: undefined } }]),
        target,
        source,
        { techniques: [], used: [], doneUltimate: false },
        state,
        'test',
      );
    const before = source.stats.hp;
    hit();
    const firstDamage = before - source.stats.hp;
    expect(firstDamage).toBeGreaterThan(0);
    expect(stacks(source, celestialWard)).toBe(1);
    const afterFirst = source.stats.hp;
    hit();
    const secondDamage = afterFirst - source.stats.hp;
    const afterSecond = source.stats.hp;
    expect(stacks(source, celestialWard)).toBe(0);
    hit();
    const unprotectedDamage = afterSecond - source.stats.hp;
    expect(secondDamage).toBe(firstDamage);
    expect(unprotectedDamage).toBeGreaterThan(firstDamage);
    const afterThird = source.stats.hp;
    hit();
    expect(afterThird - source.stats.hp).toBe(unprotectedDamage);
    expect(stacks(source, celestialWard)).toBe(0);
  });
});
