import { beforeAll, describe, expect, it } from 'vitest';
import type { CurrentCombatState } from '../../../types/combat';
import type { EnemyEntity, Technique } from '../../../types';
import { executeTechnique } from '../../../combat/executeTechnique';
import { updateEnemyStance } from '../../../combat/enemyBehaviour';
import { doEndOfRoundBuffs, doStartOfRoundBuffs, endRound } from '../../../combat/roundHandling';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { cloneCombatState } from '../../../combat/cloneCombatState';
import { createDefaultEntity } from '../../../util/buffTooltipHelpers';
import { createEnemyCombatEntity } from '../../../util/createEnemyCombatEntity';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { getTechniqueTooltipString } from '../../../util/getTechniqueTooltipString';
import { getExpandedTemplate } from '../../../util/translation';
import { mutateCombatEntity } from '../../../util/mutateCombatEntity';
import { pavilionSentinel } from './pavilionSentinel';
import { vaultCustodian } from './vaultCustodian';

beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

const strike = (amount: number): Technique => ({
  name: 'Test Strike',
  icon: '',
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: amount, stat: undefined } }],
});

function setup(definition: EnemyEntity) {
  const player = createDefaultEntity();
  player.realm = 'pillarCreation';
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
  updateEnemyStance(definition, enemy, player, state);
  const act = (technique: Technique, playerActs = false) => {
    executeTechnique(
      technique,
      playerActs ? player : enemy,
      playerActs ? enemy : player,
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
  const force = () => enemy.buffs.find((buff) => buff.name === 'Driving Force');
  const wing = () => enemy.buffs.find((buff) => buff.name === 'Jade Wing');
  return { player, enemy, state, act, finishRound, force, wing };
}

describe.each([pavilionSentinel, vaultCustodian])('$name', (definition) => {
  it('executes two stance rotations without combat errors', () => {
    const fight = setup(definition);
    for (let cycle = 0; cycle < 2; cycle++) {
      for (const stance of definition.stances) {
        expect(fight.enemy.stance.name).toBe(stance.name);
        stance.techniques.forEach((technique) => fight.act(technique));
        fight.finishRound();
      }
    }
    expect(
      fight.state.combatLog.some((entry) => getExpandedTemplate(entry.message).includes('[ERROR]')),
    ).toBe(false);
  });
});

describe('Pavilion Sentinel', () => {
  const takeFlight = pavilionSentinel.stances[0].techniques[0];
  const dive = pavilionSentinel.stances[1].techniques[6];
  const land = pavilionSentinel.stances[2].techniques[0];

  it('makes the dive depend on a breakable health pool, independent of hit count', () => {
    const large = setup(pavilionSentinel);
    const small = setup(pavilionSentinel);
    for (const fight of [large, small]) fight.act(takeFlight);
    expect(large.wing()?.guardianHp).toBe(20000);
    large.act(strike(6000), true);
    for (let hit = 0; hit < 20; hit++) small.act(strike(300), true);
    expect(large.wing()?.guardianHp).toBe(17000);
    expect(small.wing()?.guardianHp).toBe(17000);
    expect(large.enemy.stats.hp).toBe(97000);
    expect(small.enemy.stats.hp).toBe(97000);
    large.act(strike(34000), true);
    small.act(strike(34000), true);
    for (const fight of [large, small]) {
      expect(fight.wing()).toBeUndefined();
      expect(fight.enemy.buffs.some((buff) => buff.name === 'Grounded Crane')).toBe(true);
      const healthBefore = fight.player.stats.hp;
      fight.act(dive);
      expect(fight.player.stats.hp).toBe(healthBefore);
    }
  });

  it('delivers the full dive when its wing survives', () => {
    const fight = setup(pavilionSentinel);
    fight.act(takeFlight);
    fight.act(strike(39999), true);
    const before = fight.player.stats.hp;
    fight.act(dive);
    expect(before - fight.player.stats.hp).toBe(800);
  });

  it('keeps early grounding through recovery and restores flight on the next cycle', () => {
    const fight = setup(pavilionSentinel);
    fight.act(takeFlight);
    fight.act(strike(40000), true);
    fight.finishRound();
    expect(fight.enemy.buffs.some((buff) => buff.name === 'Grounded Crane')).toBe(true);
    const before = fight.player.stats.hp;
    fight.act(pavilionSentinel.stances[1].techniques[0]);
    expect(before - fight.player.stats.hp).toBe(168);
    fight.act(land);
    fight.finishRound();
    fight.act(takeFlight);
    expect(fight.enemy.buffs.some((buff) => buff.name === 'Grounded Crane')).toBe(false);
    expect(fight.wing()?.guardianHp).toBe(20000);
  });

  it('lands and exposes itself even if its wing was never broken', () => {
    const fight = setup(pavilionSentinel);
    fight.act(takeFlight);
    fight.act(land);
    expect(fight.wing()).toBeUndefined();
    const before = fight.enemy.stats.hp;
    fight.act(strike(1000), true);
    expect(before - fight.enemy.stats.hp).toBe(1350);
  });

  it('renders the wing health and the conditional dive without raw placeholders', () => {
    const fight = setup(pavilionSentinel);
    fight.act(takeFlight);
    const wing = fight.wing();
    if (!wing) throw new Error('Missing wing');
    const tooltip = getBuffTooltipString(wing, { entity: fight.enemy }).tooltip;
    expect(tooltip).toContain('20K');
    expect(tooltip).toContain('Grounded Crane');
    expect(tooltip).not.toMatch(/\{[^}]+\}/);
    const diveTooltip = getTechniqueTooltipString(dive, { entity: fight.enemy });
    expect(diveTooltip).toContain('Jade Wing');
    expect(diveTooltip).toContain('800');
    expect(diveTooltip).not.toMatch(/\{[^}]+\}/);
  });
});

describe('Vault Custodian', () => {
  const close = vaultCustodian.stances[0].techniques[0];
  const ram = vaultCustodian.stances[1].techniques[6];
  const open = vaultCustodian.stances[2].techniques[0];

  it('charges only health damage, so barrier and temporary health prevent the charge', () => {
    const defenses: Array<'barrier' | 'temphp'> = ['barrier', 'temphp'];
    for (const defense of defenses) {
      const fight = setup(vaultCustodian);
      fight.act(close);
      mutateCombatEntity(fight.player, (entity) => {
        entity.stats[defense] = 10000;
      });
      fight.act(strike(10000));
      expect(fight.force()?.internalState?.storedDamage).toBe(0);
      fight.act(strike(10000));
      expect(fight.force()?.internalState?.storedDamage).toBe(10000);
    }
  });

  it('counts mitigated damage and does not charge from player self-damage', () => {
    const fight = setup(vaultCustodian);
    fight.act(close);
    mutateCombatEntity(fight.player, (entity) => {
      entity.stats.dr = 50;
    });
    fight.act(strike(10000));
    expect(fight.force()?.internalState?.storedDamage).toBe(5000);
    fight.act(
      {
        name: 'Test Self Damage',
        icon: '',
        type: 'none',
        effects: [{ kind: 'damageSelf', amount: { value: 10000, stat: undefined } }],
      },
      true,
    );
    expect(fight.force()?.internalState?.storedDamage).toBe(5000);
  });

  it('stores the same force from one large hit or many small hits and caps the total', () => {
    const large = setup(vaultCustodian);
    const small = setup(vaultCustodian);
    large.act(close);
    small.act(close);
    large.act(strike(20000));
    for (let hit = 0; hit < 20; hit++) small.act(strike(1000));
    expect(large.force()?.internalState?.storedDamage).toBe(20000);
    expect(small.force()?.internalState?.storedDamage).toBe(20000);
    large.act(strike(30000));
    expect(large.force()?.internalState?.storedDamage).toBe(40000);
  });

  it('keeps charge through healing, releases it once, and never charges itself from the ram', () => {
    const fight = setup(vaultCustodian);
    fight.act(close);
    fight.act(strike(10000));
    fight.act(
      {
        name: 'Test Healing',
        icon: '',
        type: 'none',
        effects: [{ kind: 'heal', amount: { value: 10000, stat: undefined } }],
      },
      true,
    );
    expect(fight.force()?.internalState?.storedDamage).toBe(10000);
    const before = fight.player.stats.hp;
    fight.act(ram);
    expect(before - fight.player.stats.hp).toBe(15200);
    expect(fight.force()).toBeUndefined();
    const after = fight.player.stats.hp;
    fight.act(ram);
    expect(after - fight.player.stats.hp).toBe(200);
  });

  it('lets a defensive stance mitigate the stored ram damage', () => {
    const fight = setup(vaultCustodian);
    fight.act(close);
    fight.act(strike(10000));
    mutateCombatEntity(fight.player, (entity) => {
      entity.stats.barrier = 15000;
    });
    const before = fight.player.stats.hp;
    fight.act(ram);
    expect(before - fight.player.stats.hp).toBe(200);
    expect(fight.force()).toBeUndefined();
  });

  it('opens a full recovery round with weaker attacks and vulnerability', () => {
    const fight = setup(vaultCustodian);
    fight.act(close);
    fight.act(strike(1000), true);
    expect(fight.enemy.stats.hp).toBe(99450);
    fight.act(open);
    expect(fight.enemy.buffs.some((buff) => buff.name === 'Braced Shell')).toBe(false);
    const before = fight.enemy.stats.hp;
    fight.act(strike(1000), true);
    expect(before - fight.enemy.stats.hp).toBe(1500);
    const playerBefore = fight.player.stats.hp;
    fight.act(vaultCustodian.stances[2].techniques[1]);
    expect(playerBefore - fight.player.stats.hp).toBe(117);
    fight.finishRound();
    expect(fight.enemy.buffs.some((buff) => buff.name === 'Exposed Vault')).toBe(false);
    fight.act(close);
    expect(fight.force()?.internalState?.storedDamage).toBe(0);
  });

  it('keeps stored force isolated in combat clones and renders the pending damage', () => {
    const fight = setup(vaultCustodian);
    fight.act(close);
    fight.act(strike(10000));
    const clone = cloneCombatState(fight.state);
    if (!clone.playerState || !clone.enemyState) throw new Error('Missing cloned combatant');
    executeTechnique(
      strike(10000),
      clone.enemyState,
      clone.playerState,
      { techniques: [], used: [], doneUltimate: false },
      clone,
      'test.clone',
    );
    expect(
      clone.enemyState.buffs.find((buff) => buff.name === 'Driving Force')?.internalState
        ?.storedDamage,
    ).toBe(20000);
    expect(fight.force()?.internalState?.storedDamage).toBe(10000);
    const force = fight.force();
    if (!force) throw new Error('Missing force');
    const tooltip = getBuffTooltipString(force, { entity: fight.enemy }).tooltip;
    expect(tooltip).toContain('15K');
    expect(tooltip).not.toMatch(/\{[^}]+\}/);
  });
});
