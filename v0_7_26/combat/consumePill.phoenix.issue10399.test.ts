/** Regression test for issue #10399: Bloom Phoenix Pill once-per-fight. */
import { describe, it, expect, beforeAll } from 'vitest';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import type { CombatEntity } from '../types/entity';
import type { CombatPillItem } from '../types/item';
import type { CurrentCombatState } from '../types/combat';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';
import { consumePill } from './combatActions';
import { getConsumedCountByName, hasConsumedOncePerFight } from './pillTracking';
import {
  bloomPhoenixPillV,
  bloomPhoenixPillVI,
} from '../data/items/pills/combatPills/bloomPhoenixPill';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'pillarCreation',
    realmProgress: 'Late',
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000, toxicity: 0, maxtoxicity: 1000 },
    stance: { name: '', techniques: [] },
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

const makeState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    playerState: player,
    enemyState: enemy,
    enemies: [],
    foughtEnemies: [],
    loot: [],
    kills: [],
    combatLog: [],
    lootBurstQueue: [],
    precalculatedLoot: [],
    stanceTracking: {},
    partyStanceTracking: {},
    pillTracking: {},
    autoUseRowTracking: {},
    playerEffectTracking: {},
    enemyEffectTracking: {},
    gameFlags: {},
    roundNum: 0,
    consumedPills: 0,
    qi: 0,
    inventoryItems: [],
    lootBurstTriggered: false,
    currentPhase: 0,
    phaseTransitioning: false,
    allPhases: [],
    permanentStatChanges: {},
  }) as unknown as CurrentCombatState;

const asPill = (item: CombatPillItem): CombatPillItem => ({ ...item, stacks: 1 });

const bloomBuffCount = (state: CurrentCombatState): number =>
  state.playerState!.buffs.filter((b) => b.name.startsWith('Bloom Phoenix Pill')).length;

describe('consumePill - Bloom Phoenix Pill once-per-fight (issue #10399)', () => {
  it('applies the first Bloom Phoenix Pill (V) and records it in pillTracking', () => {
    const state = makeState(makeEntity(), makeEntity());

    const after = consumePill(state, asPill(bloomPhoenixPillV));

    expect(getConsumedCountByName(after.pillTracking, bloomPhoenixPillV.name)).toBe(1);
    expect(hasConsumedOncePerFight(after.pillTracking)).toBe(true);
    expect(after.consumedPills).toBe(1);
  });

  it('blocks a second Bloom Phoenix Pill (V) when one was already consumed this fight', () => {
    const state = makeState(makeEntity(), makeEntity());

    const first = consumePill(state, asPill(bloomPhoenixPillV));
    const second = consumePill(first, asPill(bloomPhoenixPillV));

    expect(second.consumedPills).toBe(first.consumedPills);
    expect(getConsumedCountByName(second.pillTracking, bloomPhoenixPillV.name)).toBe(
      getConsumedCountByName(first.pillTracking, bloomPhoenixPillV.name),
    );
    expect(bloomBuffCount(second)).toBe(bloomBuffCount(first));
  });

  it('blocks the (VI) variant when the (V) variant was already consumed this fight', () => {
    const state = makeState(makeEntity(), makeEntity());

    const first = consumePill(state, asPill(bloomPhoenixPillV));
    const second = consumePill(first, asPill(bloomPhoenixPillVI));

    expect(second.consumedPills).toBe(first.consumedPills);
    expect(getConsumedCountByName(second.pillTracking, bloomPhoenixPillVI.name)).toBe(0);
    expect(bloomBuffCount(second)).toBe(bloomBuffCount(first));
  });

  it('still allows the first (VI) variant when no oncePerFight pill has been used yet', () => {
    const state = makeState(makeEntity(), makeEntity());
    state.pillTracking = { 'Healing Pill': { name: 'Healing Pill', stacks: 1 } };

    const after = consumePill(state, asPill(bloomPhoenixPillVI));

    expect(getConsumedCountByName(after.pillTracking, bloomPhoenixPillVI.name)).toBe(1);
    expect(hasConsumedOncePerFight(after.pillTracking)).toBe(true);
    expect(after.consumedPills).toBe(1);
  });
});
