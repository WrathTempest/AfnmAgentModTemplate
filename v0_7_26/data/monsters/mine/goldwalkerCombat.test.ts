import { beforeAll, describe, expect, test } from 'vitest';
import type { EnemyEntity, Technique } from '../../../types';
import type { CurrentCombatState } from '../../../types/combat';
import '../../../combat/effects/executeBuff';
import { executeBuff } from '../../../combat/effects/executeBuffRef';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { getTechniqueTooltipString } from '../../../util/getTechniqueTooltipString';
import { updateEnemyStance } from '../../../combat/enemyBehaviour';
import { executeTechniqueEffect } from '../../../combat/effects/executeTechniqueEffect';
import { createEnemyCombatEntity } from '../../../util/createEnemyCombatEntity';
import { getVariablesFromEntity } from '../../../util/getVariablesFromEntity';
import { mutateCombatEntity } from '../../../util/mutateCombatEntity';
import { goldwalkerCastellan } from './goldwalkerCastellan';
import { goldwalkerPlatekeeper } from './goldwalkerPlatekeeper';
import { goldwalkerFurnaceGuardian } from './goldwalkerFurnaceGuardian';
import { goldwalkerGateGuardian } from './goldwalkerGateGuardian';

beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

const setup = (enemy: EnemyEntity) => {
  const target = createEnemyCombatEntity(goldwalkerCastellan, {});
  target.entityType = 'Player';
  const source = createEnemyCombatEntity(enemy, {});
  const state: CurrentCombatState = {
    player: undefined,
    playerState: target,
    breakthrough: undefined,
    playerStanceData: undefined,
    enemies: [enemy],
    foughtEnemies: [],
    enemyState: source,
    lastEnemyStance: undefined,
    currentPhase: 0,
    allPhases: [enemy],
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
  const use = (technique: Technique) => {
    for (const effect of technique.effects) {
      executeTechniqueEffect(
        effect,
        0,
        getVariablesFromEntity(source, target),
        source,
        target,
        [],
        state,
        ['none'],
        technique,
      );
    }
  };
  for (const buff of source.buffs) {
    executeBuff(buff.onCombatStartEffects ?? [], buff, source, target, state, []);
  }
  const hit = (amount = 1) => {
    const technique: Technique = {
      name: 'Test attack',
      icon: '',
      type: 'none',
      effects: [{ kind: 'damage', amount: { value: amount, stat: undefined } }],
    };
    executeTechniqueEffect(
      technique.effects[0],
      0,
      getVariablesFromEntity(target, source),
      target,
      source,
      [],
      state,
      ['none'],
      technique,
    );
  };
  const nextStance = () => {
    updateEnemyStance(enemy, source, target, state);
    return source.stance.name;
  };
  return { state, source, target, use, hit, nextStance };
};

describe('Goldwalker stronghold combat mechanics', () => {
  test('platekeeper repairs damage up to its starting barrier without accumulating more', () => {
    const { source, use, hit, nextStance } = setup(goldwalkerPlatekeeper);
    expect(nextStance()).toBe('Press Forward');
    const start = source.stats.barrier;
    expect(start).toBe(Math.floor(source.stats.maxhp * 0.5));
    const repair = source.stance.techniques[3];
    const repairTooltip = getTechniqueTooltipString(repair, { entity: source });
    expect(repairTooltip).toContain('Layered Gold Plates');
    expect(repairTooltip).toContain('barrier');
    use(repair);
    expect(source.stats.barrier).toBe(start);
    hit(10);
    expect(source.stats.barrier).toBe(start - 10);
    use(repair);
    expect(source.stats.barrier).toBe(start);
    hit(start / 2);
    const damaged = source.stats.barrier;
    use(repair);
    expect(source.stats.barrier - damaged).toBe(Math.floor(source.stats.maxhp * 0.0625));
  });

  test('plating loses the same durability to one large hit or several smaller hits', () => {
    const single = setup(goldwalkerPlatekeeper);
    const multiple = setup(goldwalkerPlatekeeper);
    single.hit(100);
    for (let i = 0; i < 10; i++) multiple.hit(10);
    expect(multiple.source.stats.barrier).toBe(single.source.stats.barrier);
    expect(multiple.source.buffs.find((buff) => buff.name === 'Layered Gold Plates')).toBeDefined();
  });

  test('gate repeats two guarded rounds, an assault and an exposed recovery', () => {
    const { state, source, target, use, nextStance } = setup(goldwalkerGateGuardian);
    source.stanceRotationIndex = 0;
    for (let cycle = 0; cycle < 2; cycle++) {
      for (const stance of [
        'Guard the Gate',
        'Guard the Gate',
        'Leave the Guard',
        'Recover the Blades',
      ]) {
        expect(nextStance()).toBe(stance);
        if (stance === 'Recover the Blades') {
          expect(getVariablesFromEntity(source).get('vulnerability')).toBe(40);
          source.stance.techniques.slice(0, 3).forEach(use);
          expect(getVariablesFromEntity(source).get('vulnerability')).toBe(40);
          use(source.stance.techniques[3]);
          expect(source.buffs.find((buff) => buff.name === 'Overextended Blades')).toBeUndefined();
        } else {
          source.stance.techniques.forEach(use);
        }
        for (const buff of [...source.buffs]) {
          executeBuff(buff.onRoundEffects ?? [], buff, source, target, state, []);
        }
        expect(source.buffs.find((buff) => buff.name === 'Barbed Gold Guard')).toBeUndefined();
      }
    }
  });

  test('furnace builds heat through incoming hits, then discharges and rebuilds', () => {
    const { source, target, use, hit, nextStance } = setup(goldwalkerFurnaceGuardian);
    const initialPower = getVariablesFromEntity(source).get('power') ?? 0;
    for (let cycle = 0; cycle < 2; cycle++) {
      for (let round = 1; round <= 2; round++) {
        expect(nextStance()).toBe('Heat Furnace');
        source.stance.techniques.forEach(use);
        hit();
        expect(source.buffs.find((buff) => buff.name === 'Furnace Heat')?.stacks).toBe(
          round * 2 + (cycle === 0 ? 1 : 0),
        );
      }
      expect(getVariablesFromEntity(source).get('power')).toBeGreaterThan(initialPower);
      expect(nextStance()).toBe('Roaring Furnace');
      const beforeStrikes = target.stats.hp;
      source.stance.techniques.slice(0, 3).forEach(use);
      const strikeDamage = beforeStrikes - target.stats.hp;
      expect(source.buffs.find((buff) => buff.name === 'Furnace Heat')?.stacks).toBe(
        cycle === 0 ? 5 : 4,
      );
      const barrage = source.stance.techniques[3];
      expect(getTechniqueTooltipString(barrage, { entity: source })).not.toMatch(/\{[^}]+\}/);
      const beforeBarrage = target.stats.hp;
      use(barrage);
      expect(beforeBarrage - target.stats.hp).toBeGreaterThan(strikeDamage);
      expect(source.buffs.find((buff) => buff.name === 'Furnace Heat')).toBeUndefined();
      expect(getVariablesFromEntity(source).get('power')).toBeLessThan(initialPower);
    }
  });

  test('gate retaliation expires before the unguarded round and its tooltip resolves', () => {
    const { state, source, target, use } = setup(goldwalkerGateGuardian);
    use(goldwalkerGateGuardian.stances[0].techniques[0]);
    const guard = source.buffs.find((buff) => buff.name === 'Barbed Gold Guard');
    if (!guard) throw new Error('Guard was not applied');
    const tooltip = getBuffTooltipString(guard, { entity: source }).tooltip;
    expect(tooltip).toContain('attacker');
    expect(tooltip).not.toMatch(/\{[^}]+\}/);
    const before = target.stats.hp;
    const hit: Technique = {
      name: 'Test hit',
      icon: '',
      type: 'none',
      effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
    };
    executeTechniqueEffect(
      hit.effects[0],
      0,
      getVariablesFromEntity(target, source),
      target,
      source,
      [],
      state,
      ['none'],
      hit,
    );
    expect(target.stats.hp).toBeLessThan(before);
    executeBuff(guard.onRoundEffects ?? [], guard, source, target, state, []);
    expect(source.buffs.find((buff) => buff.name === guard.name)).toBeUndefined();
    const after = target.stats.hp;
    executeTechniqueEffect(
      hit.effects[0],
      0,
      getVariablesFromEntity(target, source),
      target,
      source,
      [],
      state,
      ['none'],
      hit,
    );
    expect(target.stats.hp).toBe(after);
  });

  test('platekeeper tooltip explains permanent armour loss', () => {
    const { source } = setup(goldwalkerPlatekeeper);
    const plate = goldwalkerPlatekeeper.spawnCondition?.buffs[0];
    if (!plate) throw new Error('Missing plates');
    const plateTooltip = getBuffTooltipString(plate, { entity: source }).tooltip;
    expect(plateTooltip).toContain('At the start of combat');
    expect(plateTooltip).toContain('rest of combat');
    expect(plateTooltip).not.toMatch(/\{[^}]+\}/);
  });

  test('breaking plating immediately halves the slam and permanently disables repair', () => {
    const { source, target, use, hit, nextStance } = setup(goldwalkerPlatekeeper);
    const slam = source.stance.techniques[2];
    const repair = source.stance.techniques[3];
    const hp = target.stats.hp;
    use(slam);
    const platedDamage = hp - target.stats.hp;
    expect(platedDamage).toBeGreaterThan(0);
    hit(source.stats.barrier);
    expect(source.stats.barrier).toBe(0);
    expect(source.buffs.find((buff) => buff.name === 'Layered Gold Plates')).toBeUndefined();
    const before = target.stats.hp;
    use(slam);
    expect(platedDamage / (before - target.stats.hp)).toBeCloseTo(2, 1);
    for (let i = 0; i < 3; i++) {
      use(repair);
      expect(source.stats.barrier).toBe(0);
      expect(nextStance()).toBe('Press Forward');
    }
    // Regaining barrier from an unrelated source cannot restore the broken plating.
    mutateCombatEntity(source, (entity) => {
      entity.stats.barrier = 10;
    });
    use(repair);
    expect(source.stats.barrier).toBe(10);
  });

  test('Castellan shell break immediately stops petrification and starts its attack cycle', () => {
    const { source, target, use, hit, nextStance } = setup(goldwalkerCastellan);
    const petrify = goldwalkerCastellan.stances[0].techniques[0];
    expect(source.stats.barrier).toBe(Math.floor(source.stats.maxhp * 0.1875));
    const shell = source.buffs.find((buff) => buff.name === 'Castellan Gold Shell');
    if (!shell) throw new Error('Missing Castellan shell');
    const tooltip = getBuffTooltipString(shell, { entity: source }).tooltip;
    expect(tooltip).toContain('When your barrier breaks');
    expect(tooltip).not.toMatch(/\{[^}]+\}/);
    expect(nextStance()).toBe('Petrifying Shell');
    expect(nextStance()).toBe('Petrifying Slam');
    expect(nextStance()).toBe('Petrifying Shell');
    use(petrify);
    use(petrify);
    expect(target.buffs.find((buff) => buff.name === 'Golden Petrification')?.stacks).toBe(2);
    expect(getVariablesFromEntity(target).get('vulnerability')).toBe(20);
    expect(getVariablesFromEntity(target).get('weakness')).toBeCloseTo(100 * (1 - 0.97 ** 2));
    // Remove the test attacker's weakness so an exact barrier-sized hit breaks it.
    mutateCombatEntity(target, (entity) => {
      entity.buffs = [];
    });
    hit(source.stats.barrier);
    expect(source.stats.barrier).toBe(0);
    expect(source.buffs.find((buff) => buff.name === 'Castellan Gold Shell')).toBeUndefined();
    expect(source.buffs.find((buff) => buff.name === 'Exposed Castellan Core')).toBeUndefined();
    use(petrify);
    expect(target.buffs.find((buff) => buff.name === 'Golden Petrification')).toBeUndefined();
    expect(nextStance()).toBe('Chain Assault');
    // An unrelated barrier cannot restore the shell or its debuff application.
    mutateCombatEntity(source, (entity) => {
      entity.stats.barrier = 100;
    });
    use(petrify);
    expect(target.buffs.find((buff) => buff.name === 'Golden Petrification')).toBeUndefined();
    expect(nextStance()).toBe('Chain Assault');
  });

  test('Castellan petrification stops growing after shell loss but existing stacks remain', () => {
    const { state, source, target, use, hit, nextStance } = setup(goldwalkerCastellan);
    const petrify = goldwalkerCastellan.stances[0].techniques[0];
    use(petrify);
    hit(source.stats.barrier * 1.1);
    use(petrify);
    for (let round = 1; round <= 8; round++) {
      expect(nextStance()).toBe(
        round % 4 === 0
          ? 'Exposed Core'
          : round % 4 === 3
            ? 'Heavy Chain Assault'
            : 'Chain Assault',
      );
      source.stance.techniques.forEach(use);
      expect(target.buffs.find((buff) => buff.name === 'Golden Petrification')?.stacks).toBe(1);
      const exposed = source.buffs.find((buff) => buff.name === 'Exposed Castellan Core');
      if (round % 4 === 0) {
        expect(exposed).toBeDefined();
        expect(getVariablesFromEntity(source).get('vulnerability')).toBe(50);
      } else {
        expect(exposed).toBeUndefined();
      }
      if (exposed) executeBuff(exposed.onRoundEffects ?? [], exposed, source, target, state, []);
      expect(source.buffs.find((buff) => buff.name === 'Exposed Castellan Core')).toBeUndefined();
    }
  });
  test('Castellan health exceeds every guardian without inflating its opening shell', () => {
    const { source } = setup(goldwalkerCastellan);
    for (const guardian of [
      goldwalkerPlatekeeper,
      goldwalkerFurnaceGuardian,
      goldwalkerGateGuardian,
    ]) {
      expect(source.stats.maxhp).toBeGreaterThan(setup(guardian).source.stats.maxhp);
    }
    const previous = setup({ ...goldwalkerCastellan, statMultipliers: { power: 0.72 } });
    expect(source.stats.barrier).toBe(Math.floor(previous.source.stats.maxhp * 0.75));
  });

  test('furnace burns through its own barrier and resistance but discharging stops the burn', () => {
    const { state, source, target, use } = setup(goldwalkerFurnaceGuardian);
    const stoke = goldwalkerFurnaceGuardian.stances[0].techniques[0];
    mutateCombatEntity(source, (entity) => {
      entity.stats.barrier = 1000;
      entity.stats.dr = 100;
    });
    use(stoke);
    const heat = source.buffs.find((buff) => buff.name === 'Furnace Heat');
    if (!heat) throw new Error('Furnace heat disappeared');
    const before = source.stats.hp;
    executeBuff(heat.onRoundEffects ?? [], heat, source, target, state, []);
    expect(before - source.stats.hp).toBe(Math.floor(source.stats.maxhp * 0.005));
    expect(getBuffTooltipString(heat, { entity: source }).tooltip).not.toMatch(/\{[^}]+\}/);
    expect(source.stats.barrier).toBe(1000);
    use(goldwalkerFurnaceGuardian.stances[1].techniques[3]);
    const after = source.stats.hp;
    for (const buff of [...source.buffs]) {
      executeBuff(buff.onRoundEffects ?? [], buff, source, target, state, []);
    }
    expect(source.stats.hp).toBe(after);
  });
});
