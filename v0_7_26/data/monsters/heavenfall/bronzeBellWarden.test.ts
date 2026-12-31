import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { CurrentCombatState } from '../../../types/combat';
import type { Technique } from '../../../types/technique';
import { createDefaultEntity } from '../../../util/buffTooltipHelpers';
import { createEnemyCombatEntity } from '../../../util/createEnemyCombatEntity';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { getExpandedTemplate } from '../../../util/translation';
import { mutateCombatEntity } from '../../../util/mutateCombatEntity';
import { executeTechnique } from '../../../combat/executeTechnique';
import { updateEnemyStance } from '../../../combat/enemyBehaviour';
import { doEndOfRoundBuffs, doStartOfRoundBuffs, endRound } from '../../../combat/roundHandling';
import { cloneCombatState } from '../../../combat/cloneCombatState';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { bronzeBellWarden } from './bronzeBellWarden';
import { corruptRegeneration } from '../../techniques/blood/manual/4/corruptRegeneration';

// Other Heavenfall entries are being rebuilt. Keep their unfinished roster
// modules out of these tests while using the real combat engine and Warden.
vi.mock('../coreFormation/coreFormationMonsters', () => ({ coreFormationMonsters: [] }));
vi.mock('../pillarCreation/pillarCreationMonsters', () => ({ pillarCreationMonsters: [] }));
vi.mock('../lifeFlourishing/lifeFlourishingMonsters', () => ({ lifeFlourishingMonsters: [] }));
beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

const restoration = (amount: number): Technique => ({
  name: 'Test Healing',
  icon: '',
  type: 'fist',
  effects: [{ kind: 'heal', amount: { value: amount, stat: undefined } }],
});

function setup() {
  const player = createDefaultEntity();
  player.realm = 'coreFormation';
  player.stats.maxhp = 100000;
  player.stats.hp = 50000;
  const enemy = createEnemyCombatEntity(bronzeBellWarden, {});
  enemy.stats.power = 100;
  enemy.stats.hp = enemy.stats.maxhp = 100000;
  const state: CurrentCombatState = {
    player: undefined,
    playerState: player,
    breakthrough: undefined,
    playerStanceData: undefined,
    enemies: [bronzeBellWarden],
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
  updateEnemyStance(bronzeBellWarden, enemy, player, state);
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
  const debt = () => player.buffs.find((buff) => buff.name === 'Bell Debt');
  const bands = () => debt()?.stacks ?? 0;
  const bind = () => act(bronzeBellWarden.stances[0].techniques[0]);
  const finishRound = () => {
    doEndOfRoundBuffs(state);
    endRound(state);
    doStartOfRoundBuffs(state);
  };
  return { player, enemy, state, act, debt, bands, bind, finishRound };
}

describe('Bronze Bell Warden', () => {
  it('executes two stance rotations without combat errors', () => {
    const fight = setup();
    for (let cycle = 0; cycle < 2; cycle++) {
      for (const stance of bronzeBellWarden.stances) {
        expect(fight.enemy.stance.name).toBe(stance.name);
        fight.enemy.stance.techniques.forEach((technique) => fight.act(technique));
        fight.finishRound();
      }
    }
    expect(
      fight.state.combatLog.some((entry) => getExpandedTemplate(entry.message).includes('[ERROR]')),
    ).toBe(false);
  });

  it('charges damage for each band at round end and caps accumulated debt', () => {
    const fight = setup();
    fight.bind();
    expect(fight.bands()).toBe(3);
    const before = fight.player.stats.hp;
    doEndOfRoundBuffs(fight.state);
    expect(before - fight.player.stats.hp).toBe(150);
    for (let i = 0; i < 5; i++) fight.bind();
    expect(fight.bands()).toBe(9);
  });

  it('counts restored health equally across one large heal and many small heals', () => {
    const large = setup();
    const small = setup();
    large.bind();
    small.bind();
    large.act(restoration(25000), true);
    for (let i = 0; i < 20; i++) small.act(restoration(1250), true);
    expect(large.bands()).toBe(2);
    expect(small.bands()).toBe(2);
    expect(large.enemy.stats.hp).toBe(98000);
    expect(small.enemy.stats.hp).toBe(98000);
    expect(small.debt()?.internalState?.healingProgress).toBe(25000);
  });

  it('keeps partial healing credit when another three bands are applied', () => {
    const fight = setup();
    fight.bind();
    fight.act(restoration(2000), true);
    expect(fight.bands()).toBe(3);
    fight.bind();
    expect(fight.debt()?.internalState?.healingProgress).toBe(2000);
    fight.act(restoration(23000), true);
    expect(fight.bands()).toBe(5);
    expect(fight.enemy.stats.hp).toBe(98000);
  });

  it('counts actual restoration and gives no repayment for overhealing', () => {
    const fight = setup();
    fight.bind();
    mutateCombatEntity(fight.player, (entity) => {
      entity.stats.hp = entity.stats.maxhp;
    });
    fight.act(restoration(50000), true);
    expect(fight.bands()).toBe(3);
    expect(fight.enemy.stats.hp).toBe(100000);
    mutateCombatEntity(fight.player, (entity) => {
      entity.stats.hp -= 1000;
    });
    fight.act(restoration(50000), true);
    expect(fight.bands()).toBe(3);
    expect(fight.debt()?.internalState?.healingProgress).toBe(1000);
  });

  it('allows only one repayment per round, even for large or repeated healing', () => {
    const fight = setup();
    fight.bind();
    fight.act(restoration(50000), true);
    expect(fight.bands()).toBe(2);
    expect(fight.enemy.stats.hp).toBe(98000);
    mutateCombatEntity(fight.player, (entity) => {
      entity.stats.hp -= 25000;
    });
    fight.act(restoration(25000), true);
    expect(fight.bands()).toBe(2);
    expect(fight.enemy.stats.hp).toBe(98000);
    for (let i = 0; i < 2; i++) {
      fight.finishRound();
      mutateCombatEntity(fight.player, (entity) => {
        entity.stats.hp -= 25000;
      });
      fight.act(restoration(25000), true);
    }
    expect(fight.bands()).toBe(0);
    expect(fight.enemy.stats.hp).toBe(94000);
    fight.bind();
    expect(fight.debt()?.internalState?.healingProgress).toBe(0);
  });

  it('does not let routine five-percent healing repay debt', () => {
    const fight = setup();
    fight.bind();
    fight.act(restoration(5000), true);
    expect(fight.bands()).toBe(3);
    expect(fight.enemy.stats.hp).toBe(100000);
    fight.finishRound();
    expect(fight.debt()?.internalState?.healingProgress).toBe(0);
    fight.act(restoration(20000), true);
    expect(fight.bands()).toBe(3);
  });

  it('limits a full round of Corrupt Regeneration to one repayment', () => {
    const fight = setup();
    fight.act(corruptRegeneration, true);
    fight.bind();
    const wait: Technique = { name: 'Wait', type: 'blood', icon: '', effects: [] };
    for (let i = 0; i < 6; i++) fight.act(wait, true);
    expect(fight.bands()).toBe(2);
    expect(fight.enemy.stats.hp).toBe(98000);
  });

  it('resets the healing total before regeneration that runs earlier at round start', () => {
    const fight = setup();
    fight.bind();
    fight.act(restoration(5000), true);
    doEndOfRoundBuffs(fight.state);
    endRound(fight.state);
    mutateCombatEntity(fight.player, (entity) => {
      entity.buffs.unshift({
        name: 'Dawn Recovery',
        icon: '',
        canStack: false,
        stacks: 1,
        stats: undefined,
        onRoundStartEffects: [{ kind: 'heal', amount: { value: 20000, stat: undefined } }],
      });
    });
    doStartOfRoundBuffs(fight.state);
    expect(fight.bands()).toBe(3);
    expect(fight.debt()?.internalState?.healingProgress).toBe(20000);
  });

  it('does not refresh the repayment limit when new bands are applied', () => {
    const fight = setup();
    fight.bind();
    fight.act(restoration(25000), true);
    fight.bind();
    mutateCombatEntity(fight.player, (entity) => {
      entity.stats.hp -= 25000;
    });
    fight.act(restoration(25000), true);
    expect(fight.bands()).toBe(5);
    expect(fight.enemy.stats.hp).toBe(98000);
  });

  it('keeps the round limit after the last stack is repaid and debt is applied again', () => {
    const fight = setup();
    fight.bind();
    for (let i = 0; i < 3; i++) {
      if (i > 0) fight.finishRound();
      mutateCombatEntity(fight.player, (entity) => {
        entity.stats.hp -= 25000;
      });
      fight.act(restoration(25000), true);
    }
    expect(fight.bands()).toBe(0);
    fight.bind();
    mutateCombatEntity(fight.player, (entity) => {
      entity.stats.hp -= 25000;
    });
    fight.act(restoration(25000), true);
    expect(fight.bands()).toBe(3);
    expect(fight.enemy.stats.hp).toBe(94000);
  });

  it('makes paying the debt weaken both the collection strike and later pulses', () => {
    const unpaid = setup();
    const paid = setup();
    unpaid.bind();
    paid.bind();
    paid.act(restoration(25000), true);
    const collection = bronzeBellWarden.stances[1].techniques[5];
    const unpaidBefore = unpaid.player.stats.hp;
    const paidBefore = paid.player.stats.hp;
    unpaid.act(collection);
    paid.act(collection);
    expect(unpaidBefore - unpaid.player.stats.hp).toBe(600);
    expect(paidBefore - paid.player.stats.hp).toBe(450);
    const paidAfter = paid.player.stats.hp;
    doEndOfRoundBuffs(paid.state);
    expect(paidAfter - paid.player.stats.hp).toBe(100);
  });

  it('uses muffling to reduce its pressure and removes its guard at round end', () => {
    const fight = setup();
    fight.bind();
    const before = fight.player.stats.hp;
    fight.act(bronzeBellWarden.stances[2].techniques[0]);
    doEndOfRoundBuffs(fight.state);
    expect(before - fight.player.stats.hp).toBeLessThan(150);
    expect(fight.enemy.buffs.some((buff) => buff.name === 'Muffled Bell')).toBe(false);
  });

  it('keeps repayment progress independent across combat clones', () => {
    const fight = setup();
    fight.bind();
    fight.act(restoration(2000), true);
    const clone = cloneCombatState(fight.state);
    if (!clone.playerState || !clone.enemyState) throw new Error('Missing cloned combatant');
    executeTechnique(
      restoration(23000),
      clone.playerState,
      clone.enemyState,
      { techniques: [], used: [], doneUltimate: false },
      clone,
      'test.clone',
    );
    expect(clone.playerState.buffs.find((buff) => buff.name === 'Bell Debt')?.stacks).toBe(2);
    expect(fight.bands()).toBe(3);
    expect(fight.debt()?.internalState?.healingProgress).toBe(2000);
  });

  it('renders the band damage, healing threshold, backlash and partial repayment', () => {
    const fight = setup();
    fight.bind();
    fight.act(restoration(1500), true);
    const debt = fight.debt();
    if (!debt) throw new Error('Missing debt');
    const tooltip = getBuffTooltipString(debt, { entity: fight.player }).tooltip;
    expect(tooltip).toContain('1.5K');
    expect(tooltip).not.toMatch(/\{[^}]+\}/);
  });
});
