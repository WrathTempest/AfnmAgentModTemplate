/**
 * Pins the behaviour for empty technique slots in a player's stance.
 *
 * Issue #8702: After a realm breakthrough the player has more technique slots
 * than they have techniques configured. EditStance pads those empty slots
 * with the empty string `''` so position information (openers/finishers) is
 * preserved. When combat starts, the player's stored stance must be resolved
 * into a stance that has EXACTLY one Technique per slot for the player's
 * realm - with empty slots filled by the Wait technique. Otherwise the
 * empty slots are silently dropped during `createPlayerCombatEntity`, the
 * round queue never schedules them, and any "after each technique" effect
 * (e.g. Abyssal Armour's stack decay from Abyssal Seal) does not fire for
 * those slots.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import { initCombat, beginRound, advanceRound } from './combatActions';
import { setPlayerStance } from './playerStanceHandling';
import { createPlayerCombatEntity } from '../util/createPlayerCombatEntity';
import { waitTechnique } from '../data/techniques/none/waitTechnique';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';
import type { CombatEntity, EnemyEntity, PlayerEntity, StoredStance } from '../types/entity';
import type { CombatState } from '../types/reduxState';
import type { CurrentCombatState } from '../types/combat';
import type { KnownTechnique } from '../types/technique';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { getTechniqueSlots } from '../util/getTechniqueSlots';
import { realms } from '../types/realm';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const REALM = 'lifeFlourishing';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makePlayer = (stances: StoredStance[], knownTechniques: KnownTechnique[]): PlayerEntity =>
  ({
    imageIndex: 0,
    realm: REALM,
    realmProgress: 'Early',
    qi: 0,
    hp: 100000,
    sex: 'male',
    forename: 'Test',
    surname: '',
    physicalStats: { eyes: 10, meridians: 10, dantian: 10, muscles: 10, digestion: 10, flesh: 10 },
    socialStats: { pillsPerRound: 1, lifespan: 100, age: 20 },
    affinities: { weapon: 0, blood: 0, fist: 0, celestial: 0, cloud: 0, blossom: 0, none: 0 },
    stances,
    knownTechniques,
    reputation: {},
    talismans: [],
    artefacts: [],
    destiny: [],
    background: [],
    craftingLoadout: [],
    craftingTechniques: [],
    monthBuffs: [],
    clothing: undefined,
    mount: undefined,
  }) as unknown as PlayerEntity;

const makeEnemyDef = (): EnemyEntity =>
  ({
    name: 'dummy',
    image: 'img',
    imageScale: 1,
    realm: REALM,
    realmProgress: 'Early',
    difficulty: 'medium',
    battleLength: 'medium',
    stances: [{ name: 's', techniques: [] }],
    stanceRotation: [],
    rotationOverrides: [],
    drops: [],
  }) as unknown as EnemyEntity;

const makePayload = (
  playerEntity: PlayerEntity,
  playerState: CombatEntity,
  enemyDef: EnemyEntity,
): CombatState =>
  ({
    player: playerEntity,
    playerState,
    breakthrough: {},
    enemies: [enemyDef],
    enemyState: createEnemyCombatEntity(enemyDef, {}),
    background: '',
    screenEffect: 'rain',
  }) as unknown as CombatState;

/** Drain a single round (beginRound + advanceRound until roundState is empty). */
const drainRound = (state: CurrentCombatState): CurrentCombatState => {
  state = beginRound(state);
  while (state.roundState) {
    state = advanceRound(state);
  }
  return state;
};

describe('empty technique slots in a stance (issue #8702)', () => {
  it('createPlayerCombatEntity fills empty slots in the resolved stance with Wait', () => {
    // A 5-technique stance in lifeFlourishing has 3 empty slots. EditStance
    // pads them with '', so the StoredStance carries 8 entries. The combat
    // entity built from this player must keep all 8 slots.
    const slots = getTechniqueSlots(REALM);
    expect(slots).toBe(8);

    const stored: StoredStance = {
      name: 'partial',
      techniques: ['Tech1', 'Tech2', 'Tech3', 'Tech4', 'Tech5', '', '', ''],
    };
    const knownTechniques: KnownTechnique[] = [
      { name: 'Tech1' },
      { name: 'Tech2' },
      { name: 'Tech3' },
      { name: 'Tech4' },
      { name: 'Tech5' },
    ];

    const player = makePlayer([stored], knownTechniques);
    const combatEntity = createPlayerCombatEntity(player, {} as never);

    // The combat entity's stance must have exactly `slots` techniques with
    // the empty slots replaced by Wait. Without the fix, this array has
    // only 5 entries (the empty slots are silently filtered out) and the
    // round queue skips them, breaking "after each technique" effects like
    // Abyssal Armour's stack decay.
    expect(combatEntity.stance.techniques).toHaveLength(slots);
    const names = combatEntity.stance.techniques.map((t) => t.name);
    expect(names).toEqual([
      'Tech1',
      'Tech2',
      'Tech3',
      'Tech4',
      'Tech5',
      waitTechnique.name,
      waitTechnique.name,
      waitTechnique.name,
    ]);
  });

  it('schedules every technique slot - including empty ones - in the round queue', () => {
    const stored: StoredStance = {
      name: 'partial',
      techniques: ['Tech1', 'Tech2', 'Tech3', 'Tech4', 'Tech5', '', '', ''],
    };
    const knownTechniques: KnownTechnique[] = [
      { name: 'Tech1' },
      { name: 'Tech2' },
      { name: 'Tech3' },
      { name: 'Tech4' },
      { name: 'Tech5' },
    ];

    const player = makePlayer([stored], knownTechniques);
    const playerState = createPlayerCombatEntity(player, {} as never);
    const state = initCombat(makePayload(player, playerState, makeEnemyDef()), {}, []);
    const begun = beginRound(state);

    // Count the { kind: 'player' } steps in the round queue. Each player
    // technique slot - empty or not - should produce exactly one player
    // step. The bug was that empty slots were skipped, so this would equal
    // the number of non-empty techniques (5) instead of the full slot count
    // (8).
    const playerSteps =
      begun.roundState?.roundQueue.filter((step) => step.kind === 'player').length ?? 0;
    const slotCount = getTechniqueSlots(REALM);

    expect(playerSteps).toBe(slotCount);

    drainRound(begun);
  });

  it('setPlayerStance still fills empty slots with Wait after the fix', () => {
    // Belt and braces: the existing setPlayerStance path (called when the
    // player explicitly picks a stance in the action bar) must still
    // resolve empty slots to Wait after we change createPlayerCombatEntity.
    const stored: StoredStance = {
      name: 'partial',
      techniques: ['Tech1', 'Tech2', 'Tech3', 'Tech4', 'Tech5', '', '', ''],
    };
    const knownTechniques: KnownTechnique[] = [
      { name: 'Tech1' },
      { name: 'Tech2' },
      { name: 'Tech3' },
      { name: 'Tech4' },
      { name: 'Tech5' },
    ];

    const player = makePlayer([stored], knownTechniques);
    const playerState = createPlayerCombatEntity(player, {} as never);
    const state = initCombat(makePayload(player, playerState, makeEnemyDef()), {}, []);

    const after = setPlayerStance(state, { stance: stored, knownTechniques });

    const slots = getTechniqueSlots(REALM);
    expect(after.playerState!.stance.techniques).toHaveLength(slots);
    const names = after.playerState!.stance.techniques.map((t) => t.name);
    expect(names).toEqual([
      'Tech1',
      'Tech2',
      'Tech3',
      'Tech4',
      'Tech5',
      waitTechnique.name,
      waitTechnique.name,
      waitTechnique.name,
    ]);
  });
});

/**
 * Issue #8998: the #8702 fix only covered stored stances that carry explicit
 * `''` placeholders for their empty slots. A stored stance can very easily be
 * SHORTER than the player's slot count instead:
 *
 *  - it was last edited at a lower realm, so EditStance padded it to that
 *    realm's slot count and the breakthrough never re-padded it, and
 *  - StyleManager.compactStances strips every `''` before a style is written
 *    to disk, so any exported/imported style comes back with no padding at all.
 *
 * In both cases `createPlayerCombatEntity` / `setPlayerStanceInternal` mapped
 * over the short array and produced a short technique list, so the round queue
 * scheduled fewer steps than the player has slots and the trailing empty slots
 * were skipped entirely instead of executing Wait.
 */
describe('stored stances shorter than the slot count (issue #8998)', () => {
  const PREVIOUS_REALM = realms[realms.indexOf(REALM) - 1];

  /** A stance last edited one realm ago: padded to the OLD slot count only. */
  const brokenThroughStance = (): { stored: StoredStance; known: KnownTechnique[] } => {
    const oldSlots = getTechniqueSlots(PREVIOUS_REALM);
    const techniques = ['Tech1', 'Tech2', 'Tech3'];
    while (techniques.length < oldSlots) techniques.push('');
    return {
      stored: { name: 'preBreakthrough', techniques },
      known: [{ name: 'Tech1' }, { name: 'Tech2' }, { name: 'Tech3' }],
    };
  };

  /** A stance that came back from a style export: every `''` stripped out. */
  const compactedStance = (): { stored: StoredStance; known: KnownTechnique[] } => ({
    stored: { name: 'imported', techniques: ['Tech1', 'Tech2', 'Tech3'] },
    known: [{ name: 'Tech1' }, { name: 'Tech2' }, { name: 'Tech3' }],
  });

  it('createPlayerCombatEntity pads a stance left short by a realm breakthrough', () => {
    const slots = getTechniqueSlots(REALM);
    const oldSlots = getTechniqueSlots(PREVIOUS_REALM);
    expect(oldSlots).toBeLessThan(slots);

    const { stored, known } = brokenThroughStance();
    // The stored array only has the previous realm's slot count of entries.
    expect(stored.techniques).toHaveLength(oldSlots);

    const combatEntity = createPlayerCombatEntity(makePlayer([stored], known), {} as never);

    // Before the fix this was `oldSlots` long, so the slot the breakthrough
    // granted never reached the round queue.
    expect(combatEntity.stance.techniques).toHaveLength(slots);
    expect(combatEntity.stance.techniques.map((t) => t.name)).toEqual([
      'Tech1',
      'Tech2',
      'Tech3',
      ...Array.from({ length: slots - 3 }, () => waitTechnique.name),
    ]);
  });

  it('createPlayerCombatEntity pads a stance imported from a compacted style', () => {
    const slots = getTechniqueSlots(REALM);
    const { stored, known } = compactedStance();

    const combatEntity = createPlayerCombatEntity(makePlayer([stored], known), {} as never);

    expect(combatEntity.stance.techniques).toHaveLength(slots);
    expect(combatEntity.stance.techniques.map((t) => t.name)).toEqual([
      'Tech1',
      'Tech2',
      'Tech3',
      ...Array.from({ length: slots - 3 }, () => waitTechnique.name),
    ]);
  });

  it('createPlayerCombatEntity pads every stance in the list, not just the active one', () => {
    const slots = getTechniqueSlots(REALM);
    const { stored, known } = compactedStance();
    const second: StoredStance = { name: 'second', techniques: ['Tech2'] };

    const combatEntity = createPlayerCombatEntity(makePlayer([stored, second], known), {} as never);
    const stances = combatEntity.stances;
    expect(stances).toBeDefined();

    expect(stances![0].techniques).toHaveLength(slots);
    expect(stances![1].techniques).toHaveLength(slots);
    expect(stances![1].techniques.map((t) => t.name)).toEqual([
      'Tech2',
      ...Array.from({ length: slots - 1 }, () => waitTechnique.name),
    ]);
  });

  it('trims a stored stance that carries more entries than the realm grants', () => {
    // Nothing should ever schedule more turns than the player has slots, even
    // if a stance somehow carries extra entries (a hand-edited save, a style
    // exported at a higher realm). setPlayerStanceInternal always trimmed;
    // createPlayerCombatEntity now matches it.
    const slots = getTechniqueSlots(REALM);
    const techniques = Array.from({ length: slots + 3 }, (_, i) => `Tech${i}`);
    const known: KnownTechnique[] = techniques.map((name) => ({ name }));
    const stored: StoredStance = { name: 'overlong', techniques };

    const combatEntity = createPlayerCombatEntity(makePlayer([stored], known), {} as never);

    expect(combatEntity.stance.techniques).toHaveLength(slots);
    expect(combatEntity.stance.techniques.map((t) => t.name)).toEqual(techniques.slice(0, slots));
  });

  it('setPlayerStance pads a short stored stance up to the slot count', () => {
    const slots = getTechniqueSlots(REALM);
    const { stored, known } = compactedStance();

    const player = makePlayer([stored], known);
    const playerState = createPlayerCombatEntity(player, {} as never);
    const state = initCombat(makePayload(player, playerState, makeEnemyDef()), {}, []);

    const after = setPlayerStance(state, { stance: stored, knownTechniques: known });

    expect(after.playerState!.stance.techniques).toHaveLength(slots);
    expect(after.playerState!.stance.techniques.map((t) => t.name)).toEqual([
      'Tech1',
      'Tech2',
      'Tech3',
      ...Array.from({ length: slots - 3 }, () => waitTechnique.name),
    ]);
  });

  it('schedules one player step per slot when the stance is picked by a rotation rule', () => {
    // This is the shape the player actually fights with: stances carry
    // rotation rules, so initCombat resolves the stance through
    // updatePlayerStanceFromRule -> setPlayerStanceInternal rather than
    // keeping the one createPlayerCombatEntity built.
    const slots = getTechniqueSlots(REALM);
    const { stored, known } = compactedStance();
    const rotated: StoredStance = { ...stored, stanceRule: { kind: 'rotation', position: 0 } };

    const player = makePlayer([rotated], known);
    const playerState = createPlayerCombatEntity(player, {} as never);
    const state = initCombat(makePayload(player, playerState, makeEnemyDef()), {}, []);
    const begun = beginRound(state);

    const playerSteps =
      begun.roundState?.roundQueue.filter((step) => step.kind === 'player').length ?? 0;

    // Before the fix this was 3 - the three configured techniques - so the
    // remaining slots never produced a turn.
    expect(playerSteps).toBe(slots);

    drainRound(begun);
  });
});

it('enforces each conditional stance limit when all stances share a name', () => {
  const rotation: StoredStance = {
    name: 'Droplets of',
    techniques: [],
    stanceRule: { kind: 'rotation', position: 0 },
  };
  const conditional: StoredStance = {
    ...rotation,
    stanceRule: {
      kind: 'conditional',
      blocks: [{ conditions: [{ condition: 'Health', check: '>', value: 0 }] }],
      maxCount: 2,
    },
  };
  const player = makePlayer([rotation, conditional, { ...conditional }], []);
  const playerState = createPlayerCombatEntity(player, { previous: {} });
  let state = initCombat(makePayload(player, playerState, makeEnemyDef()), {}, []);

  for (const expectedIndex of [1, 1, 2, 2, 0]) {
    expect(state.playerState?.stance.storedStanceIndex).toBe(expectedIndex);
    state = drainRound(state);
  }
  expect(state.playerStanceData?.usedConditionalStanceCounts).toEqual({ 1: 2, 2: 2 });
});
