/**
 * Pins initCombat's behaviour when the combat payload arrives with an empty
 * `enemies` array but a populated `enemyState`.
 *
 * Issue #10563: a save can have `combat.enemies = []` and `combat.enemyState`
 * set (the snapshot was taken after handleEnemySetup populated enemyState but
 * before the player re-engaged). When the combat screen mounts it calls
 * `initCombat`, which runs `initialiseEnemyCombatEquipment(state.enemies[0], ...)`,
 * `state.enemies[0].party`, and `initialiseEnemyCombatEquipment(state.enemies[0], ...)`
 * for each party member without checking that `state.enemies[0]` exists. With
 * an empty array those accesses dereference `undefined` and crash the React
 * mount with "Cannot read properties of undefined (reading 'clothing')".
 *
 * The fix must let `initCombat` complete (returning whatever state it can
 * build) instead of throwing on the unguarded enemy dereference, so the
 * combat screen can fall back to the location screen rather than crashing.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import { initCombat } from './combatActions';
import { createPlayerCombatEntity } from '../util/createPlayerCombatEntity';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import type { CombatEntity, EnemyEntity, PlayerEntity } from '../types/entity';
import type { CombatState } from '../types/reduxState';
import type { CurrentCombatState } from '../types/combat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const REALM = 'lifeFlourishing';

const makePlayer = (): PlayerEntity =>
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
    stances: [],
    knownTechniques: [],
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
    name: 'Fist Ancestor',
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

describe('initCombat with empty enemies array (issue #10563)', () => {
  it('does not throw when enemies is empty but enemyState is populated', () => {
    const player = makePlayer();
    const playerState: CombatEntity = createPlayerCombatEntity(player, {} as never);
    const enemyDef = makeEnemyDef();
    const enemyState: CombatEntity = createEnemyCombatEntity(enemyDef, {});

    const payload: CombatState = {
      player,
      playerState,
      breakthrough: {},
      enemies: [],
      enemyState,
      background: '',
      screenEffect: 'rain',
    } as unknown as CombatState;

    let result: CurrentCombatState | undefined;
    expect(() => {
      result = initCombat(payload, {}, []);
    }).not.toThrow();

    expect(result).toBeDefined();
  });
});
