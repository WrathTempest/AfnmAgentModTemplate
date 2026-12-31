/**
 * buffTarget created by a buff that itself has applicationEntity (issue #10122).
 *
 * When a buff like Dreambind (placed on the enemy by the player) has
 * applicationEntity set, and it fires a buffTarget effect, the resulting buff
 * lands on the original side (the opponent of source, which equals the parent
 * buff's applicationEntity side). The new buff is not a debuff from source, so
 * applicationEntity must NOT be propagated from source. The Dream Layer case:
 * Dreambind on enemy (applicationEntity = player) re-buffs the player via
 * buffTarget; tagging Dream Layer with the enemy as applicationEntity made
 * getBuffCategory mark it as an affliction (red outline) even though it is a
 * positive defensive buff.
 *
 * These tests pin the applicationEntity value applied to the new buff. The
 * regression bug produced applicationEntity = source (the enemy), tripping
 * the affliction classification; after the fix the value is undefined, so the
 * new buff does not register as an opponent-applied debuff.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff, BuffEffect } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';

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

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
  }) as unknown as CurrentCombatState;

const child: Buff = {
  name: 'Child Buff',
  icon: '',
  canStack: true,
  stats: undefined,
  stacks: 1,
};

const parent: Buff = {
  name: 'Parent Buff',
  icon: '',
  canStack: true,
  stats: undefined,
  stacks: 1,
};

const buffTargetEffect: BuffEffect = {
  kind: 'buffTarget',
  buff: child,
  amount: { value: 1, stat: undefined },
};

describe('buffTarget from a buff with applicationEntity (issue #10122)', () => {
  it('drops applicationEntity when the parent buff is itself opponent-applied', () => {
    // Parent is on the enemy with applicationEntity = player (mimics the
    // Dreambind scenario where the player originally placed it). The parent's
    // buffTarget creates Child Buff on the player.
    const applier = makeEntity();
    const enemy = makeEntity([{ ...parent, applicationEntity: applier }]);
    const player = makeEntity();

    executeBuff(
      [buffTargetEffect],
      enemy.buffs[0],
      enemy,
      player,
      makeCombatState(player, enemy),
      [],
      undefined,
      'test',
    );

    const created = player.buffs.find((b) => b.name === 'Child Buff');
    expect(created).toBeDefined();
    // Unfixed: created.applicationEntity === enemy. After the fix it is
    // undefined, so the buff is not classified as an affliction.
    expect(created?.applicationEntity).toBeUndefined();
  });

  it('keeps applicationEntity = source for a parent without applicationEntity', () => {
    // Sanity check: when the parent has no applicationEntity, the existing
    // behaviour (applicationEntity = source) is preserved for ordinary
    // opponent-applied debuffs.
    const enemy = makeEntity([parent]);
    const player = makeEntity();

    executeBuff(
      [buffTargetEffect],
      enemy.buffs[0],
      enemy,
      player,
      makeCombatState(player, enemy),
      [],
      undefined,
      'test',
    );

    const created = player.buffs.find((b) => b.name === 'Child Buff');
    expect(created).toBeDefined();
    expect(created?.applicationEntity).toBe(enemy);
  });
});