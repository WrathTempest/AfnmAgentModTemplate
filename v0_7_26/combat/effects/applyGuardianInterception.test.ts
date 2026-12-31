/**
 * Guardian interception: the stage that lets a guardian buff take a share of
 * incoming damage on its own HP pool before the barrier sees it.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { applyGuardianInterception } from './applyGuardianInterception';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';
import { firmamentZhiwuLeaf } from '../../data/items/mount/zhiwuLeaf';
import { createBuff } from './createBuff';
import { doStartOfRoundBuffs } from '../roundHandling';
import { getBuffTooltipString } from '../../util/getBuffTooltipString';
import { getFlatHealth } from '../../util/battleLengthToTTK';
import { formatNumber } from '../../util/formatNumber';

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
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000, power: 100 },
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

const guardian = (
  name: string,
  percent: number,
  hp: number,
  extra: Record<string, unknown> = {},
): Buff =>
  ({
    name,
    icon: '',
    canStack: true,
    stats: undefined,
    stacks: 1,
    guardianHp: hp,
    guardianMaxHp: hp,
    guardianIntercept: {
      percent: { value: percent, stat: undefined },
      maxHp: { value: hp, stat: undefined },
      ...extra,
    },
  }) as unknown as Buff;

const intercept = (
  damage: number,
  buffs: Buff[],
  opts: { mode?: 'all' | 'healthOnly'; parentBuffs?: string[] } = {},
): { damage: number; target: CombatEntity } => {
  const target = makeEntity(buffs);
  const source = makeEntity();
  const r = applyGuardianInterception(
    damage,
    target,
    source,
    state(target, source),
    opts.parentBuffs ?? [],
    'p',
    undefined,
    opts.mode ?? 'all',
  );
  return { damage: r.modifiedDamage, target };
};

const hpOf = (e: CombatEntity, name: string): number | undefined =>
  e.buffs.find((b) => b.name === name)?.guardianHp;

describe('applyGuardianInterception', () => {
  it.each([1000, 2000])('matches the leaf tooltip numbers with %i player max health', (maxhp) => {
    const mountBuff = firmamentZhiwuLeaf.buffs?.[0].buff;
    if (!mountBuff) throw new Error('Missing mount buff');
    const canopyHealthBudget = getFlatHealth('pillarCreation', 'Late', 0.1);
    const initialCanopyHp = Math.floor(canopyHealthBudget);
    const player = makeEntity();
    player.stats.hp = maxhp;
    player.stats.maxhp = maxhp;
    const enemy = makeEntity();
    const combatState = state(player, enemy);
    const textOf = (buff: Buff) =>
      getBuffTooltipString(buff, { entity: player }).tooltip.replace(/<[^>]*>/g, '');
    const children: Buff[] = [];
    getBuffTooltipString(mountBuff, { entity: player, addBuff: (buff) => children.push(buff) });
    const canopyDefinition = children.find((buff) => buff.name === 'Unfurling Canopy');
    const ringsDefinition = children.find((buff) => buff.name === 'Canopy Growth Ring');
    if (!canopyDefinition || !ringsDefinition) throw new Error('Missing mount auxiliary tooltips');
    expect(textOf(canopyDefinition)).toContain('Intercepts 50% of incoming damage');
    expect(textOf(canopyDefinition)).toContain(
      `Health: ${formatNumber(initialCanopyHp)} / ${formatNumber(initialCanopyHp)}`,
    );
    expect(textOf(ringsDefinition)).toContain('50% per stack. Maximum 5 stacks.');

    createBuff(mountBuff, 1, player, enemy, [], 0, combatState, false, []);
    const controller = player.buffs.find((buff) => buff.name === mountBuff.name);
    if (!controller?.onCombatStartEffects) throw new Error('Missing canopy combat start effects');
    executeBuff(controller.onCombatStartEffects, controller, player, enemy, combatState, []);

    // Each ring adds 50% of INITIAL health, not 50% of the previous canopy.
    // Two additional breaks beyond five verify that both health and stacks cap.
    const healthFractions = [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.35, 0.35];
    for (const [breaks, fraction] of healthFractions.entries()) {
      const canopy = player.buffs.find((buff) => buff.name === canopyDefinition.name);
      if (!canopy) throw new Error('Missing active canopy');
      const expectedHp = Math.floor(canopyHealthBudget * (fraction / 0.1));
      expect(canopy.guardianHp).toBe(expectedHp);
      expect(canopy.guardianMaxHp).toBe(expectedHp);
      expect(textOf(canopy)).toContain(
        `Health: ${formatNumber(expectedHp)} / ${formatNumber(expectedHp)}`,
      );
      expect(player.buffs.find((buff) => buff.name === ringsDefinition.name)?.stacks ?? 0).toBe(
        Math.min(breaks, 5),
      );

      // 50% of an odd hit rounds up: absorb 21, pass through 20.
      expect(
        applyGuardianInterception(41, player, enemy, combatState, [], 'test').modifiedDamage,
      ).toBe(20);
      const damagedCanopy = player.buffs.find((buff) => buff.name === canopyDefinition.name);
      if (!damagedCanopy) throw new Error('Small hit unexpectedly destroyed canopy');
      expect(damagedCanopy.guardianHp).toBe(expectedHp - 21);
      expect(textOf(damagedCanopy)).toContain(
        `Health: ${formatNumber(expectedHp - 21)} / ${formatNumber(expectedHp)}`,
      );

      // A breaking hit can absorb only the health displayed as remaining.
      const breakingDamage = expectedHp * 2;
      expect(
        applyGuardianInterception(breakingDamage, player, enemy, combatState, [], 'test')
          .modifiedDamage,
      ).toBe(expectedHp + 21);
      expect(hpOf(player, canopyDefinition.name)).toBeUndefined();
      combatState.roundNum++;
      doStartOfRoundBuffs(combatState);
      expect(hpOf(player, canopyDefinition.name)).toBeUndefined();
      expect(
        applyGuardianInterception(41, player, enemy, combatState, [], 'test').modifiedDamage,
      ).toBe(41);
      combatState.roundNum++;
      doStartOfRoundBuffs(combatState);
    }
  });

  it('regrows the leaf canopy after a full round, strengthens it to its cap, and resets in a new fight', () => {
    const mountBuff = firmamentZhiwuLeaf.buffs?.[0].buff;
    if (!mountBuff) throw new Error('The leaf must grant its regrowth buff');
    const player = makeEntity();
    const enemy = makeEntity();
    const canopyHealthBudget = getFlatHealth('pillarCreation', 'Late', 0.1);
    const initialCanopyHp = Math.floor(canopyHealthBudget);
    const combatState = state(player, enemy);
    createBuff(mountBuff, 1, player, enemy, [], 0, combatState, false, []);
    const controller = player.buffs.find((buff) => buff.name === mountBuff.name);
    if (!controller?.onCombatStartEffects) throw new Error('Missing canopy combat start effects');
    executeBuff(controller.onCombatStartEffects, controller, player, enemy, combatState, []);
    expect(hpOf(player, 'Unfurling Canopy')).toBe(initialCanopyHp);

    // An intact canopy retains its damage; round starts do not refresh it.
    applyGuardianInterception(40, player, enemy, combatState, [], 'test');
    expect(hpOf(player, 'Unfurling Canopy')).toBe(initialCanopyHp - 20);
    doStartOfRoundBuffs(combatState);
    expect(hpOf(player, 'Unfurling Canopy')).toBe(initialCanopyHp - 20);

    for (let breaks = 1; breaks <= 7; breaks++) {
      const canopyHp = hpOf(player, 'Unfurling Canopy');
      if (canopyHp === undefined) throw new Error('Missing canopy before breaking hit');
      applyGuardianInterception(canopyHp * 2, player, enemy, combatState, [], 'test');
      expect(hpOf(player, 'Unfurling Canopy')).toBeUndefined();
      combatState.roundNum++;
      doStartOfRoundBuffs(combatState);
      expect(hpOf(player, 'Unfurling Canopy')).toBeUndefined();
      expect(
        applyGuardianInterception(100, player, enemy, combatState, [], 'test').modifiedDamage,
      ).toBe(100);
      combatState.roundNum++;
      doStartOfRoundBuffs(combatState);
      expect(hpOf(player, 'Unfurling Canopy')).toBe(
        Math.floor(canopyHealthBudget * (1 + Math.min(breaks, 5) * 0.5)),
      );
      expect(player.buffs.filter((buff) => buff.name === 'Unfurling Canopy')).toHaveLength(1);
    }

    const freshPlayer = makeEntity();
    const freshState = state(freshPlayer, enemy);
    createBuff(mountBuff, 1, freshPlayer, enemy, [], 0, freshState, false, []);
    const freshController = freshPlayer.buffs.find((buff) => buff.name === mountBuff.name);
    if (!freshController?.onCombatStartEffects) throw new Error('Missing fresh canopy');
    executeBuff(
      freshController.onCombatStartEffects,
      freshController,
      freshPlayer,
      enemy,
      freshState,
      [],
    );
    expect(hpOf(freshPlayer, 'Unfurling Canopy')).toBe(initialCanopyHp);
  });

  it('explains canopy regrowth and growth rings without unresolved placeholders', () => {
    const mountBuff = firmamentZhiwuLeaf.buffs?.[0].buff;
    if (!mountBuff) throw new Error('Missing mount buff');
    const children: Buff[] = [];
    const tooltip = getBuffTooltipString(mountBuff, {
      addBuff: (buff) => children.push(buff),
    }).tooltip;
    expect(tooltip).toContain('following round');
    expect(tooltip).toContain('Unfurling Canopy');
    expect(tooltip).not.toMatch(/\{[^}]+\}/);
    const rings = children.find((buff) => buff.name === 'Canopy Growth Ring');
    if (!rings) throw new Error('Missing growth ring tooltip');
    const ringTooltip = getBuffTooltipString(rings).tooltip;
    expect(ringTooltip).toContain('50%');
    expect(ringTooltip).toContain('5');
    expect(ringTooltip).not.toMatch(/\{[^}]+\}/);
  });

  it('passes damage through with no guardians (case 1)', () => {
    expect(intercept(100, []).damage).toBe(100);
  });

  it('absorbs its percentage, rounded up (case 2)', () => {
    // 101 * 50% = 50.5 -> 51 absorbed, 50 through.
    const r = intercept(101, [guardian('Shield', 50, 1000)]);
    expect(r.damage).toBe(50);
    expect(hpOf(r.target, 'Shield')).toBe(949);
  });

  it('clamps absorption to the guardian’s remaining HP (case 3)', () => {
    // Wants 50, only has 20.
    const r = intercept(100, [guardian('Shield', 50, 20)]);
    expect(r.damage).toBe(80);
  });

  it('destroys a guardian whose HP reaches zero (case 4)', () => {
    const r = intercept(100, [guardian('Shield', 50, 20)]);
    expect(r.target.buffs.find((b) => b.name === 'Shield')).toBeUndefined();
  });

  it('keeps a guardian that survives (case 5)', () => {
    const r = intercept(100, [guardian('Shield', 50, 1000)]);
    expect(r.target.buffs.find((b) => b.name === 'Shield')).toBeDefined();
  });

  it('filters by intercept mode (case 6)', () => {
    // A healthOnly guardian is invisible to the 'all' pass and vice versa.
    const healthOnly = [guardian('Late', 50, 1000, { target: 'healthOnly' })];
    expect(intercept(100, healthOnly, { mode: 'all' }).damage).toBe(100);
    expect(intercept(100, healthOnly, { mode: 'healthOnly' }).damage).toBe(50);

    const all = [guardian('Early', 50, 1000)];
    expect(intercept(100, all, { mode: 'all' }).damage).toBe(50);
    expect(intercept(100, all, { mode: 'healthOnly' }).damage).toBe(100);
  });

  it('skips a guardian already on the parent chain (case 7)', () => {
    expect(intercept(100, [guardian('Shield', 50, 1000)], { parentBuffs: ['Shield'] }).damage).toBe(
      100,
    );
  });

  it('chains guardians on the REMAINING damage, not the original (case 8)', () => {
    // 100 -> first takes 50 -> 50 -> second takes 25 -> 25 through.
    // Additive shares would leave 0.
    const r = intercept(100, [guardian('A', 50, 1000), guardian('B', 50, 1000)]);
    expect(r.damage).toBe(25);
    expect(hpOf(r.target, 'A')).toBe(950);
    expect(hpOf(r.target, 'B')).toBe(975);
  });

  it('stops once the damage is fully absorbed (case 9)', () => {
    // The first guardian eats everything, so the second is never touched.
    const r = intercept(100, [guardian('A', 100, 1000), guardian('B', 50, 1000)]);
    expect(r.damage).toBe(0);
    expect(hpOf(r.target, 'B')).toBe(1000);
  });

  it('skips a guardian whose share is zero (case 10)', () => {
    const r = intercept(1, [guardian('Shield', 0, 1000)]);
    expect(r.damage).toBe(1);
    expect(hpOf(r.target, 'Shield')).toBe(1000);
    expect(r.target.messages.length).toBe(0);
  });

  it('skips a guardian with no HP left (case 11)', () => {
    expect(intercept(100, [guardian('Spent', 50, 0)]).damage).toBe(100);
  });
});
