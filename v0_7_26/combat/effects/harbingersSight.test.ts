import { describe, expect, test, beforeAll } from 'vitest';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { executeTechnique } from '../executeTechnique';
import { weaveFate } from '../../data/life/forms/tier1/fatewoven';
import {
  harbingersSight,
  fulfilledOmen,
  destinedHarbinger,
} from '../../data/life/forms/tier2/fatewoven/destinedHarbinger';
import { createLifeformCombatEntity } from '../../util/createLifeformCombatEntity';
import { createLifeformBaseStats } from '../../util/createLifeformBaseStats';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { Technique } from '../../types/technique';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  buffs: Buff[] = [],
  overrideStats: Partial<CombatStatsMap> = {},
): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'bodyForging',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 100, ...overrideStats },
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

const makeRoundState = () => ({ techniques: [], used: [], doneUltimate: false });

describe("Harbinger's Sight - gains Fulfilled Omen when a prophecy triggers", () => {
  test('triggers Fulfilled Omen when an enemy prophecy mark fulfils', () => {
    // Harbinger holds Harbinger's Sight (listenToOpponent). Enemy has low power so
    // the Mark of Pain threshold (power * 3.75 * 3 = 11.25) is easily crossed.
    const harbinger = makeEntity([{ ...harbingersSight }]);
    const enemy = makeEntity([], { power: 1, hp: 100000, maxhp: 100000 });
    const combatState = makeCombatState(harbinger, enemy);

    // Apply Mark of Pain and keep hitting until the accumulated damage crosses
    // the mark's threshold (power * 3.75 * 3), fulfilling the prophecy.
    for (let i = 0; i < 12; i++) {
      executeTechnique(weaveFate, harbinger, enemy, makeRoundState(), combatState, 'combat.round.1');
    }

    const omen = harbinger.buffs.find((b) => b.name === fulfilledOmen.name);
    expect(omen).toBeDefined();
    expect(omen?.stacks).toBeGreaterThanOrEqual(1);
  });

  test('PARTY: figment gains omens when the PLAYER (party root) deals the fulfilling hit', () => {
    // Real-combat scenario from the bug report: the Destined Harbinger is a party
    // member; the player (or an artefact) lands the hit that fulfils a prophecy on
    // the shared enemy. The trigger fires with target = player, so the figment's
    // Harbinger's Sight (on a sibling) must still be reached via the party group.
    const figment = makeEntity([{ ...harbingersSight }]);
    figment.isPartyMember = true;
    const player = makeEntity([], { power: 100 });
    player.party = [figment];
    const enemy = makeEntity([], { power: 1, hp: 10000000, maxhp: 10000000 });
    const combatState = makeCombatState(player, enemy);

    // The PLAYER applies the marks and keeps hitting until a prophecy fulfils.
    for (let i = 0; i < 12; i++) {
      executeTechnique(weaveFate, player, enemy, makeRoundState(), combatState, 'combat.round.1');
    }

    const omen = figment.buffs.find((b) => b.name === fulfilledOmen.name);
    expect(omen).toBeDefined();
    expect(omen?.stacks).toBeGreaterThanOrEqual(1);
  });

  test('grants one Fulfilled Omen per prophecy when two marks fulfil in the same hit', () => {
    const harbinger = makeEntity([{ ...harbingersSight }]);
    const enemy = makeEntity([], { power: 1, hp: 1000000, maxhp: 1000000 });
    const combatState = makeCombatState(harbinger, enemy);

    // Two Mark of Pain instances on the enemy, each threshold power*3.75*3 = 1125.
    executeTechnique(weaveFate, harbinger, enemy, makeRoundState(), combatState, 'combat.round.1');
    executeTechnique(weaveFate, harbinger, enemy, makeRoundState(), combatState, 'combat.round.1');

    // One large hit that crosses BOTH thresholds in a single takeDamage event.
    const bigHit: Technique = {
      name: 'Big Hit',
      icon: '',
      type: 'none',
      realm: 'qiCondensation',
      effects: [{ kind: 'damage', amount: { value: 50, stat: 'power' } }],
    };
    executeTechnique(bigHit, harbinger, enemy, makeRoundState(), combatState, 'combat.round.1');

    const omen = harbinger.buffs.find((b) => b.name === fulfilledOmen.name);
    expect(omen?.stacks).toBe(2);
  });

  test('production entity path: real Destined Harbinger form gains omens from its own marks', () => {
    // Build the harbinger exactly as combat does, so harbingersSight is installed
    // via the lifeform's passive buffs list (no uniqueId, bypassing createBuff).
    const harbinger = createLifeformCombatEntity(
      destinedHarbinger,
      createLifeformBaseStats('qiCondensation'),
      'qiCondensation',
      'Late',
    );
    const enemy = makeEntity([], { power: 1, hp: 10000000, maxhp: 10000000 });
    const combatState = makeCombatState(harbinger, enemy);

    expect(harbinger.buffs.some((b) => b.name === harbingersSight.name)).toBe(true);

    for (let i = 0; i < 40; i++) {
      executeTechnique(weaveFate, harbinger, enemy, makeRoundState(), combatState, 'combat.round.1');
    }

    const omen = harbinger.buffs.find((b) => b.name === fulfilledOmen.name);
    expect(omen).toBeDefined();
    expect(omen?.stacks).toBeGreaterThanOrEqual(1);
  });
});
