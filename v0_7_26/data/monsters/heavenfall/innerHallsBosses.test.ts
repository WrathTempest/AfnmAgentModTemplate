import { beforeAll, describe, expect, it } from 'vitest';
import type { EnemyEntity, Technique } from '../../../types';
import type { CurrentCombatState } from '../../../types/combat';
import { executeTechnique } from '../../../combat/executeTechnique';
import { updateEnemyStance } from '../../../combat/enemyBehaviour';
import { doEndOfRoundBuffs, doStartOfRoundBuffs, endRound } from '../../../combat/roundHandling';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { createDefaultEntity } from '../../../util/buffTooltipHelpers';
import { createEnemyCombatEntity } from '../../../util/createEnemyCombatEntity';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { getExpandedTemplate } from '../../../util/translation';
import { mutateCombatEntity } from '../../../util/mutateCombatEntity';
import { formatNumber } from '../../../util/formatNumber';
import { sanctuarySentinel } from './sanctuarySentinel';
import { graftTender } from './graftTender';
import { sealExecutioner } from './sealExecutioner';

beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

const strike = (amount: number, trueDamage = false): Technique => ({
  name: 'Test Strike',
  icon: '',
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: amount, stat: undefined },
      damageType: trueDamage ? 'true' : undefined,
    },
  ],
});

function setup(definition: EnemyEntity) {
  const player = createDefaultEntity();
  player.realm = 'lifeFlourishing';
  player.stats.hp = player.stats.maxhp = 100000;
  const enemy = createEnemyCombatEntity(definition, {});
  enemy.stats.power = 100;
  enemy.stats.hp = enemy.stats.maxhp = 100000;
  const state: CurrentCombatState = {
    player: undefined,
    playerState: player,
    breakthrough: undefined,
    playerStanceData: undefined,
    enemies: [definition],
    foughtEnemies: [],
    enemyState: enemy,
    lastEnemyStance: undefined,
    currentPhase: 0,
    allPhases: [definition, ...(definition.phases ?? [])],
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
  updateEnemyStance(definition, enemy, player, state);
  const currentEnemy = () => {
    if (!state.enemyState) throw new Error('Missing enemy');
    return state.enemyState;
  };
  const act = (technique: Technique, playerActs = false) => {
    executeTechnique(
      technique,
      playerActs ? player : currentEnemy(),
      playerActs ? currentEnemy() : player,
      { techniques: [], used: [], doneUltimate: false },
      state,
      'test',
    );
  };
  const finishRound = () => {
    doEndOfRoundBuffs(state);
    endRound(state);
    doStartOfRoundBuffs(state);
  };
  return { player, state, enemy: currentEnemy, act, finishRound };
}

describe.each([sanctuarySentinel, graftTender, sealExecutioner])('$name health bars', (boss) => {
  it('refills each subsequent bar through the real phase transition without ending the encounter', () => {
    const fight = setup(boss);
    const bars = fight.state.allPhases;
    for (let bar = 1; bar < bars.length; bar++) {
      const previousStance = fight.enemy().stance;
      const playerHealth = fight.player.stats.hp;
      fight.act(strike(1e12, true), true);
      expect(fight.state.currentPhase).toBe(bar);
      expect(fight.state.enemies[0]).toBe(bars[bar]);
      expect(fight.enemy().stats.hp).toBe(fight.enemy().stats.maxhp);
      expect(fight.enemy().stats.hp).toBeGreaterThan(0);
      expect(fight.enemy().stance).toBe(previousStance);
      expect(fight.player.stats.hp).toBe(playerHealth);
      expect(fight.state.loot).toEqual([]);
      expect(fight.state.kills).toEqual([]);
    }
    fight.act(strike(1e12, true), true);
    expect(fight.state.currentPhase).toBe(bars.length - 1);
    expect(fight.enemy().stats.hp).toBeLessThanOrEqual(0);
  });

  it('runs every phase through two complete rotations without combat errors', () => {
    for (const bar of [boss, ...(boss.phases ?? [])]) {
      const fight = setup(bar);
      for (let round = 0; round < bar.stanceRotation.length * 2; round++) {
        const stance = fight.enemy().stance;
        stance.techniques.forEach((technique) => fight.act(technique));
        fight.finishRound();
      }
      expect(
        fight.state.combatLog.some((entry) =>
          getExpandedTemplate(entry.message).includes('[ERROR]'),
        ),
      ).toBe(false);
    }
  });
});

describe('Sanctuary Sentinel wards', () => {
  const raise = sanctuarySentinel.stances[0].techniques[0];
  const discharge = sanctuarySentinel.stances[1].techniques[7];
  const reassemble = sanctuarySentinel.stances[2].techniques[0];

  it('keeps wards against chip damage instead of losing one per hit', () => {
    const fight = setup(sanctuarySentinel);
    fight.act(raise);
    const before = fight.enemy().stats.hp;
    for (let hit = 0; hit < 20; hit++) fight.act(strike(100), true);
    const wards = fight.enemy().buffs.find((buff) => buff.name === 'Orbiting Wards');
    expect(wards?.stacks).toBe(8);
    const healthLost = before - fight.enemy().stats.hp;
    expect(wards?.internalState?.wardDamage).toBe(healthLost);
    expect(healthLost).toBeLessThan(4000);
    if (!wards) throw new Error('Missing wards');
    const tooltip = getBuffTooltipString(wards, { entity: fight.enemy() }).tooltip;
    expect(tooltip).toContain(formatNumber(healthLost));
    expect(tooltip).not.toMatch(/\{[^}]+\}/);
  });

  it('counts the same cumulative health loss across large and small hits', () => {
    const large = setup(sanctuarySentinel);
    const small = setup(sanctuarySentinel);
    large.act(raise);
    small.act(raise);
    large.act(strike(4000, true), true);
    for (let hit = 0; hit < 20; hit++) small.act(strike(200, true), true);
    for (const fight of [large, small]) {
      const wards = fight.enemy().buffs.find((buff) => buff.name === 'Orbiting Wards');
      expect(wards?.stacks).toBe(7);
      expect(wards?.internalState?.wardDamage).toBe(0);
    }
  });

  it('weakens the discharge by breaking wards and clears the charge afterwards', () => {
    const charged = setup(sanctuarySentinel);
    const broken = setup(sanctuarySentinel);
    charged.act(raise);
    broken.act(raise);
    broken.act(strike(32000, true), true);
    const chargedBefore = charged.player.stats.hp;
    const brokenBefore = broken.player.stats.hp;
    charged.act(discharge);
    broken.act(discharge);
    expect(chargedBefore - charged.player.stats.hp).toBe(1180);
    expect(brokenBefore - broken.player.stats.hp).toBe(300);
    expect(charged.enemy().buffs.some((buff) => buff.name === 'Orbiting Wards')).toBe(false);
    charged.act(raise);
    charged.act(reassemble);
    expect(charged.enemy().buffs.some((buff) => buff.name === 'Orbiting Wards')).toBe(false);
    const before = charged.enemy().stats.hp;
    charged.act(strike(1000), true);
    expect(before - charged.enemy().stats.hp).toBe(1400);
  });
});

describe('Graft Tender', () => {
  it('punishes repeated hits during pruning and exposes a retaliation-free burst window', () => {
    const fight = setup(graftTender);
    fight.act(graftTender.stances[0].techniques[0]);
    let before = fight.player.stats.hp;
    for (let hit = 0; hit < 20; hit++) fight.act(strike(100), true);
    expect(before - fight.player.stats.hp).toBe(1300);
    fight.act(graftTender.stances[1].techniques[0]);
    before = fight.player.stats.hp;
    const enemyBefore = fight.enemy().stats.hp;
    fight.act(strike(1000), true);
    expect(fight.player.stats.hp).toBe(before);
    expect(enemyBefore - fight.enemy().stats.hp).toBe(1500);
  });

  it('recovers a fixed share of its own bar during regrowth', () => {
    const fight = setup(graftTender);
    mutateCombatEntity(fight.enemy(), (enemy) => {
      enemy.stats.hp = 50000;
    });
    fight.act(graftTender.stances[2].techniques[0]);
    expect(fight.enemy().stats.hp).toBe(56000);
  });

  it('starts growing only on its second bar and caps its recurring regeneration', () => {
    const second = graftTender.phases?.[0];
    if (!second) throw new Error('Missing second bar');
    const fight = setup(second);
    mutateCombatEntity(fight.enemy(), (enemy) => {
      enemy.stats.hp = 10000;
    });
    for (let round = 0; round < 8; round++) doEndOfRoundBuffs(fight.state);
    const growth = fight.enemy().buffs.find((buff) => buff.name === 'Uncontrolled Growth');
    expect(growth?.stacks).toBe(6);
    expect(fight.enemy().stats.hp).toBe(43000);
    expect(
      setup(graftTender)
        .enemy()
        .buffs.some((buff) => buff.name === 'Uncontrolled Growth'),
    ).toBe(false);
  });
});

describe('Seal Executioner', () => {
  it('consumes all seals when execution resolves', () => {
    const bars = [sealExecutioner, ...(sealExecutioner.phases ?? [])];
    bars.forEach((bar) => {
      const fight = setup(bar);
      let executions = 0;
      for (let round = 0; round < bar.stanceRotation.length * 2; round++) {
        for (const technique of fight.enemy().stance.techniques) {
          if (technique.name === 'Sixfold Execution') {
            executions++;
          }
          fight.act(technique);
          if (technique.name === 'Sixfold Execution') {
            expect(fight.player.buffs.some((buff) => buff.name === 'Execution Seal')).toBe(false);
          }
        }
        fight.finishRound();
      }
      expect(executions).toBeGreaterThan(0);
    });
  });

  it('preserves the player seals across health bars and strips barrier before executing', () => {
    const fight = setup(sealExecutioner);
    fight.act(sealExecutioner.stances[0].techniques[1]);
    fight.act(strike(1e12, true), true);
    expect(fight.player.buffs.find((buff) => buff.name === 'Execution Seal')?.stacks).toBe(1);
    const second = fight.state.enemies[0];
    const attack = second.stances[1].techniques[6];
    mutateCombatEntity(fight.player, (player) => {
      player.stats.barrier = 1e9;
    });
    const before = fight.player.stats.hp;
    fight.act(attack);
    expect(fight.player.stats.barrier).toBeLessThan(1e9);
    expect(fight.player.stats.hp).toBe(before);
  });
});
