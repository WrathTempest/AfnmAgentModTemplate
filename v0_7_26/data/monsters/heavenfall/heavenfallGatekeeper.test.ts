import { beforeAll, describe, expect, it } from 'vitest';
import type { CurrentCombatState } from '../../../types/combat';
import type { Technique } from '../../../types/technique';
import type { CombatEntity } from '../../../types/entity';
import { createDefaultEntity } from '../../../util/buffTooltipHelpers';
import { createEnemyCombatEntity } from '../../../util/createEnemyCombatEntity';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { getTechniqueTooltipString } from '../../../util/getTechniqueTooltipString';
import { getExpandedTemplate } from '../../../util/translation';
import { mutateCombatEntity } from '../../../util/mutateCombatEntity';
import { executeTechnique } from '../../../combat/executeTechnique';
import { beginRound } from '../../../combat/combatActions';
import { cloneCombatState } from '../../../combat/cloneCombatState';
import { updateEnemyStance } from '../../../combat/enemyBehaviour';
import { doEndOfRoundBuffs, doEnemyTechnique, endRound } from '../../../combat/roundHandling';
import { executeBuff } from '../../../combat/effects/executeBuff';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { heavenfallGatekeeper } from './heavenfallGatekeeper';

beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

const wardOf = (entity: CombatEntity) => {
  const ward = entity.buffs.find((buff) => buff.name === 'Reprisal Ward');
  if (!ward) throw new Error('Missing Reprisal Ward');
  return ward;
};

const attack = (damage = 100, hits = 1): Technique => ({
  name: 'Test Strike',
  type: 'weapon',
  icon: '',
  effects: [
    {
      kind: 'damage',
      amount: { value: damage, stat: undefined },
      hits: { value: hits, stat: undefined },
    },
  ],
});

function setup() {
  const player = createDefaultEntity();
  player.realm = 'coreFormation';
  player.stats.hp = player.stats.maxhp = 100000;
  const enemy = createEnemyCombatEntity(heavenfallGatekeeper, {});
  enemy.stats.power = 100;
  enemy.stats.hp = enemy.stats.maxhp = 100000;
  enemy.stats.barrier = 0;
  const state: CurrentCombatState = {
    player: undefined,
    playerState: player,
    breakthrough: undefined,
    playerStanceData: undefined,
    enemies: [heavenfallGatekeeper],
    foughtEnemies: [],
    enemyState: enemy,
    lastEnemyStance: undefined,
    currentPhase: 0,
    allPhases: [],
    phaseTransitioning: false,
    roundNum: 0,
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
  for (const buff of enemy.buffs) {
    executeBuff(buff.onCombatStartEffects ?? [], buff, enemy, player, state, []);
  }
  // initCombat selects the first stance at roundNum 0, displayed as round 1.
  updateEnemyStance(heavenfallGatekeeper, enemy, player, state);
  const act = (technique: Technique, playerActs = false) => {
    const source = playerActs ? player : enemy;
    const target = playerActs ? enemy : player;
    const before = target.stats.hp;
    executeTechnique(
      technique,
      source,
      target,
      { techniques: [], used: [], doneUltimate: false },
      state,
      'test',
    );
    return before - target.stats.hp;
  };
  const finishRound = () => {
    doEndOfRoundBuffs(state);
    endRound(state);
  };
  const stored = () => wardOf(enemy).internalState?.storedDamage ?? 0;
  const guard = heavenfallGatekeeper.stances[0].techniques;
  const release = heavenfallGatekeeper.stances[1].techniques;
  return { player, enemy, state, act, guard, release, stored, finishRound };
}

describe('Heavenfall Gatekeeper delayed retaliation', () => {
  it('guards the opening hit, drops its ward for the whole release round, and repeats', () => {
    const fight = setup();
    for (let cycle = 0; cycle < 2; cycle++) {
      expect(fight.enemy.stance.name).toBe('Receive the Blow');
      expect(fight.act(attack(), true)).toBe(50);
      expect(fight.stored()).toBe(50);
      fight.guard.forEach((technique) => fight.act(technique));
      fight.finishRound();
      expect(fight.enemy.stance.name).toBe('Return the Blow');
      // This hit lands before any of the enemy's release-round techniques.
      expect(fight.act(attack(), true)).toBe(100);
      expect(fight.stored()).toBe(50);
      fight.release.slice(0, -1).forEach((technique) => fight.act(technique));
      expect(fight.stored()).toBe(50);
      expect(fight.act(fight.release[5])).toBe(400);
      expect(fight.stored()).toBe(0);
      fight.finishRound();
    }
    expect(
      fight.state.combatLog.some((entry) => getExpandedTemplate(entry.message).includes('[ERROR]')),
    ).toBe(false);
  });

  it('stores the same damage from five or twenty hits with the same total damage', () => {
    const fiveHits = setup();
    const twentyHits = setup();
    expect(fiveHits.act(attack(200, 5), true)).toBe(500);
    expect(twentyHits.act(attack(50, 20), true)).toBe(500);
    expect(fiveHits.stored()).toBe(500);
    expect(twentyHits.stored()).toBe(500);
  });

  it('does not absorb or store True Damage', () => {
    const fight = setup();
    const trueStrike: Technique = {
      ...attack(),
      effects: [{ kind: 'damage', amount: { value: 100, stat: undefined }, damageType: 'true' }],
    };
    expect(fight.act(trueStrike, true)).toBe(100);
    expect(fight.stored()).toBe(0);
  });

  it('amplifies the stored damage once without multiplying it by power or rolling crit again', () => {
    const fight = setup();
    fight.act(attack(100, 20), true);
    expect(fight.stored()).toBe(1000);
    fight.finishRound();
    mutateCombatEntity(fight.enemy, (entity) => {
      entity.stats.power = 100000;
      entity.stats.critchance = 100;
      entity.stats.critmultiplier = 500;
      entity.stats.damageBoost = 300;
    });
    expect(fight.act(fight.release[5])).toBe(8000);
    expect(fight.stored()).toBe(0);
    expect(fight.act(fight.release[5])).toBe(0);
  });

  it('allows barrier and damage reduction to mitigate the retaliation', () => {
    const fight = setup();
    fight.act(attack(1000), true);
    fight.finishRound();
    mutateCombatEntity(fight.player, (entity) => {
      entity.stats.barrier = 200;
      entity.stats.dr = 50;
    });
    expect(fight.act(fight.release[5])).toBe(1900);
    expect(fight.player.stats.barrier).toBe(0);
    expect(fight.stored()).toBe(0);
  });

  it('lets setup during the guarded round avoid retaliation and preserves the damage window', () => {
    const aggressive = setup();
    const patient = setup();
    aggressive.act(attack(100, 6), true);
    aggressive.finishRound();
    patient.guard.forEach((technique) => patient.act(technique));
    patient.finishRound();
    expect(patient.act(attack(100, 6), true)).toBe(600);
    expect(patient.stored()).toBe(0);
    expect(patient.act(patient.release[5])).toBe(0);
    expect(aggressive.act(aggressive.release[5])).toBe(2400);
  });

  it('preserves the stored total across combat clones and starts new fights empty', () => {
    const fight = setup();
    fight.act(attack(700), true);
    fight.finishRound();
    const clone = cloneCombatState(fight.state);
    if (!clone.enemyState || !clone.playerState) throw new Error('Missing cloned combatants');
    expect(wardOf(clone.enemyState).internalState?.storedDamage).toBe(350);
    executeTechnique(
      fight.release[5],
      clone.enemyState,
      clone.playerState,
      { techniques: [], used: [], doneUltimate: false },
      clone,
      'test.clone',
    );
    expect(wardOf(clone.enemyState).internalState?.storedDamage).toBe(0);
    expect(fight.stored()).toBe(350);
    expect(setup().stored()).toBe(0);
  });

  it('cannot retaliate after being killed before the final technique', () => {
    const fight = setup();
    fight.act(attack(), true);
    fight.finishRound();
    const queued = beginRound(fight.state);
    if (!queued.enemyState || !queued.playerState || !queued.roundState)
      throw new Error('Missing queued round');
    queued.roundState.enemy.techniques = [fight.release[5]];
    mutateCombatEntity(queued.enemyState, (entity) => {
      entity.stats.hp = 0;
    });
    const before = queued.playerState.stats.hp;
    doEnemyTechnique(queued);
    expect(queued.playerState.stats.hp).toBe(before);
  });

  it('renders the actual absorption, stored total, and phase without unresolved placeholders', () => {
    const fight = setup();
    fight.act(attack(700), true);
    const ward = wardOf(fight.enemy);
    const raised = getBuffTooltipString(ward, { entity: fight.enemy }).tooltip;
    expect(raised).toContain('2.8K');
    expect(raised).toContain('Ward raised');
    expect(raised).not.toMatch(/\{[^}]+\}/);
    fight.finishRound();
    const lowered = getBuffTooltipString(ward, { entity: fight.enemy }).tooltip;
    expect(lowered).toContain('Ward lowered');
    const technique = getTechniqueTooltipString(fight.release[5], { entity: fight.enemy });
    expect(technique).toContain('Reprisal Ward');
    expect(technique).not.toContain('heavenfallGatekeeper');
    expect(technique).not.toMatch(/\{[^}]+\}/);
  });
});
