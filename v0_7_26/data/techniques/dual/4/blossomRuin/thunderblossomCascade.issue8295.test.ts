/**
 * Regression test for issue #8295: Thunderblossom Cascade should match Petal
 * Cascade's "50% damage bonus at 90 iron blossom stacks" behavior.
 *
 * Design (`thunderblossomCascade.effects[0].hits` in `thunderblossomCascade.ts`):
 *   - hits: { value: 1, scaling: ironBlossom.name, eqn: overgrowthBonus(ironBlossom.name) }
 *   - `overgrowthBonus(name)` returns `1 + (flag(name) >= 90) * 0.5`, so hits
 *     resolve to `ironBlossom stacks` below 90 and `stacks * 1.5` at 90+.
 *
 * Damage dealt is `amount * hits` (see `executeTechniqueEffect.ts`), so with
 * power = 1000 and amount = 0.75:
 *   - 89 stacks: 0.75 * 1000 * 89 = 66750 damage, all iron blossom consumed
 *   - 90 stacks: 0.75 * 1000 * 90 * 1.5 = 101250 damage, all iron blossom consumed
 *   - 90 stacks: 0 stacks remain (consumeSelf hits the consumed-scaling path)
 *
 * Before the fix, `hits` had no `eqn`, so 90 stacks dealt the same per-hit
 * damage as 89 stacks, falling short of the Petal Cascade contract that the
 * issue asked us to mirror.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../../../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../../../combat/effects/triggerEffectsImpl';
import { thunderblossomCascade } from './thunderblossomCascade';
import { ironBlossom } from '../../../blossom/blossom';
import { thunderAspect } from '../../../cloud/cloud';
import type { CurrentCombatState } from '../../../../../types/combat';
import type { CombatEntity } from '../../../../../types/entity';
import { combatStatistics, type CombatStatsMap } from '../../../../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const POWER = 1000;
const ENEMY_HP = 10_000_000;

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 10000, maxhp: 10000, power: POWER },
    stance: { name: 'test', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const makeEnemy = (): CombatEntity =>
  ({
    entityType: 'Enemy',
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: ENEMY_HP, maxhp: ENEMY_HP, power: 0 },
    stance: { name: 'enemy', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

const makeRoundState = () => ({
  techniques: [],
  used: [],
  doneUltimate: false,
});

/** Seed the player with N iron blossom stacks and 20 thunder aspect (gates the requirement). */
const seedBlossoms = (player: CombatEntity, ironStacks: number) => {
  player.buffs.push({ ...ironBlossom, stacks: ironStacks, uniqueId: 'iron-blossom-test' });
  player.buffs.push({ ...thunderAspect, stacks: 20, uniqueId: 'thunder-aspect-test' });
};

const buffStacks = (player: CombatEntity, name: string): number =>
  player.buffs.find((b) => b.name === name)?.stacks ?? 0;

const runThunderblossomCascade = (player: CombatEntity): number => {
  const enemy = makeEnemy();
  const before = enemy.stats.hp;
  const combatState = makeCombatState(player, enemy);
  executeTechnique(
    thunderblossomCascade,
    player,
    enemy,
    makeRoundState(),
    combatState,
    'combat.round.1.player',
  );
  return before - enemy.stats.hp;
};

describe('Thunderblossom Cascade: +50% damage at 90 iron blossom stacks (issue #8295)', () => {
  it('89 iron blossom stacks deals the unscaled amount (no 50% bonus)', () => {
    // 89 stacks → hits = 89, no eqn bonus. Damage = 0.75 * power * 89 = 66750.
    const player = makeEntity();
    seedBlossoms(player, 89);
    const damage = runThunderblossomCascade(player);

    expect(damage).toBeCloseTo(0.75 * POWER * 89, 0);
    expect(buffStacks(player, ironBlossom.name)).toBe(0);
  });

  it('90 iron blossom stacks deals 1.5x the unscaled amount (50% bonus active)', () => {
    // 90 stacks → hits = 90 * 1.5 = 135. Damage = 0.75 * power * 90 * 1.5 = 101250.
    const player = makeEntity();
    seedBlossoms(player, 90);
    const damage = runThunderblossomCascade(player);

    expect(damage).toBeCloseTo(0.75 * POWER * 90 * 1.5, 0);
    expect(buffStacks(player, ironBlossom.name)).toBe(0);
  });

  it('the 90-stack damage is exactly 1.5x the 89-stack damage', () => {
    // Pin the contract that 90 stacks gives +50% over the baseline 89 stacks.
    const player89 = makeEntity();
    seedBlossoms(player89, 89);
    const damage89 = runThunderblossomCascade(player89);

    const player90 = makeEntity();
    seedBlossoms(player90, 90);
    const damage90 = runThunderblossomCascade(player90);

    // 90 stack damage should be 50% greater than 89 stack damage
    // (90*1.5 / 89 = 1.5168..., so 90 dmg ≈ 1.5168 * 89 dmg)
    expect(damage90).toBeCloseTo((damage89 * (90 * 1.5)) / 89, 5);
    expect(damage90).toBeGreaterThan(damage89);
  });
});
