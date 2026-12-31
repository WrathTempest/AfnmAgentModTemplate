// Reported in issue #11064: each realm tier was opening its own stack track,
// letting 6+ tiers stack into ~54% damage reduction before the first technique.
import { beforeAll, describe, expect, it } from 'vitest';
import { executeBuff } from '../../../combat/effects/executeBuff';
import { registerExecuteBuffFunc } from '../../../combat/effects/executeBuffRef';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { enfeeblingConcoctions } from './enfeeblingConcoction';
import { realms } from '../../../types/realm';
import type { Buff } from '../../../types/buff';
import type { BuffEffect } from '../../../types/buff';
import type { CombatStatsMap } from '../../../types/stat';
import type { CombatEntity } from '../../../types/entity';
import type { CurrentCombatState } from '../../../types/combat';
import type { ConcoctionItem } from '../../../types/item';
import { combatStatistics } from '../../../types/stat';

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
    realm: 'meridianOpening',
    realmProgress: 'Late',
    stats: {
      ...zeroStats(),
      hp: 100000,
      maxhp: 100000,
      power: 5000,
    },
    stance: { name: 'test', techniques: [] },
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
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

const findConcoction = (realm: (typeof realms)[number]): ConcoctionItem =>
  enfeeblingConcoctions.find((c) => c.realm === realm)!;

const applyConcoction = (
  concoction: ConcoctionItem,
  player: CombatEntity,
  enemy: CombatEntity,
  combatState: CurrentCombatState,
): void =>
  executeBuff(
    [concoction.effects[0] as unknown as BuffEffect],
    {
      name: 'Thrower',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks: 1,
    },
    player,
    enemy,
    combatState,
    [],
    undefined,
    'combat.test',
  );

describe('Enfeebling Concoction shared name (issue #11064)', () => {
  it('applying one of every realm tier produces exactly one Enfeebled buff with combined stacks', () => {
    const player = makeEntity();
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    for (const realm of realms) {
      applyConcoction(findConcoction(realm), player, enemy, combatState);
    }

    const enfeebledBuffs = enemy.buffs.filter((b) => b.name === 'Enfeebled');
    expect(enfeebledBuffs).toHaveLength(1);

    // Base throw stacks: 3 per tier across the 10 realms = 30.
    expect(enfeebledBuffs[0].stacks).toBe(30);
  });
});