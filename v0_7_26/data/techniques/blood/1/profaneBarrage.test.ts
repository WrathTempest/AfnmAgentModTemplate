/**
 * Profane Barrage toggles: using it applies its buff, using it again removes it.
 * Both effects gate on `original_Profane_Barrage` because the buffSelf runs first and
 * would otherwise satisfy the consumeSelf in the same use. When the pre-technique
 * snapshot stopped carrying buff counts both conditions read 0, so the toggle could
 * be turned on but never off. Five other Profane techniques, Mirror Sage and the
 * delve role assignment share this shape.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../../combat/effects/triggerEffectsImpl';
import { profaneBarrage, profaneBarrageBuff } from './profaneBarrage';
import type { CurrentCombatState } from '../../../../types/combat';
import type { CombatEntity } from '../../../../types/entity';
import { combatStatistics, type CombatStatsMap } from '../../../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'bodyForging',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 1000 },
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

const buffStacks = (player: CombatEntity, name: string): number =>
  player.buffs.find((b) => b.name === name)?.stacks ?? 0;

const useProfaneBarrage = (player: CombatEntity) => {
  const enemy = makeEntity();
  executeTechnique(
    profaneBarrage,
    player,
    enemy,
    makeRoundState(),
    makeCombatState(player, enemy),
    'combat.round.1.player',
  );
};

describe('Profane Barrage: the toggle reads its pre-technique stack count', () => {
  it('applies the buff on the first use', () => {
    const player = makeEntity();

    useProfaneBarrage(player);

    expect(buffStacks(player, profaneBarrageBuff.name)).toBe(1);
  });

  it('does not consume the buff it just applied', () => {
    // The buffSelf effect runs before the consumeSelf effect. Reading the live
    // count instead of the pre-technique one would let one use do both.
    const player = makeEntity();

    useProfaneBarrage(player);

    expect(buffStacks(player, profaneBarrageBuff.name)).toBe(1);
  });

  it('removes the buff on the second use', () => {
    const player = makeEntity();

    useProfaneBarrage(player);
    useProfaneBarrage(player);

    expect(buffStacks(player, profaneBarrageBuff.name)).toBe(0);
  });

  it('toggles back on for a third use', () => {
    const player = makeEntity();

    useProfaneBarrage(player);
    useProfaneBarrage(player);
    useProfaneBarrage(player);

    expect(buffStacks(player, profaneBarrageBuff.name)).toBe(1);
  });
});
