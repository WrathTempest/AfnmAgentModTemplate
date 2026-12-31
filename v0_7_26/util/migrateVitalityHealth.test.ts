import { createDefaultEntity } from './buffTooltipHelpers';
import { describe, expect, it } from 'vitest';
import playerReducer from '../store/slices/playerSlice';
import combatReducer from '../store/slices/combatSlice';
import { migrateVitalityHealth } from './migrateVitalityHealth';
import {
  getEnemyDefensivePowerMultiplier,
  getVitalityMultiplier,
} from './battleLengthToTTK';

describe('saved health conversion', () => {
  it('converts legacy health once and leaves new saves alone', () => {
    const state = {
      player: structuredClone(playerReducer(undefined, { type: 'test' })),
      combat: structuredClone(combatReducer(undefined, { type: 'test' })),
    };
    expect(migrateVitalityHealth(state)).toBe(false);
    const player = state.player.player;
    player.realm = 'qiCondensation';
    player.realmProgress = 'Late';
    player.hp = 1234;
    delete player.vitalityHealthScaled;
    expect(migrateVitalityHealth(state)).toBe(true);
    const hp = Math.floor(1234 * getVitalityMultiplier(player.realm, player.realmProgress));
    expect(player.hp).toBe(hp);
    expect(migrateVitalityHealth(state)).toBe(false);
    expect(player.hp).toBe(hp);
  });

  it('does not reject a save with an incomplete transient combat entity', () => {
    const state = {
      player: structuredClone(playerReducer(undefined, { type: 'test' })),
      combat: structuredClone(combatReducer(undefined, { type: 'test' })),
    };
    Reflect.defineProperty(state.combat, 'playerState', {
      configurable: true,
      value: { buffs: [] },
    });

    expect(() => migrateVitalityHealth(state)).not.toThrow();
  });
});

it('preserves the health fraction and attack power of a saved lifeform party member', () => {
  const entity = createDefaultEntity();
  entity.entityType = 'PlayerParty';
  entity.realm = 'qiCondensation';
  Reflect.defineProperty(entity, 'meridians', { value: 10 });
  entity.stats.hp = 500;
  entity.stats.maxhp = 1000;
  entity.stats.power = 250;
  Reflect.deleteProperty(entity, 'vitalityMultiplier');
  const state = {
    player: structuredClone(playerReducer(undefined, { type: 'test' })),
    combat: { ...combatReducer(undefined, { type: 'test' }), playerState: entity },
  };
  expect(migrateVitalityHealth(state)).toBe(true);
  const multiplier = getVitalityMultiplier(entity.realm, entity.realmProgress);
  expect(entity.stats.maxhp).toBe(Math.floor(1000 * multiplier));
  expect(entity.stats.hp).toBe(Math.floor(500 * multiplier));
  expect(entity.stats.power).toBe(250);
  expect(entity.vitalityMultiplier).toBe(multiplier);
  expect(migrateVitalityHealth(state)).toBe(false);
});

it('adds defensive power anti-scaling to an existing enemy combat save', () => {
  const entity = createDefaultEntity();
  entity.entityType = 'Enemy';
  entity.realm = 'soulAscension';
  entity.realmProgress = 'Late';
  entity.vitalityMultiplier = 1;
  Reflect.deleteProperty(entity, 'defensivePowerMultiplier');
  const state = {
    player: structuredClone(playerReducer(undefined, { type: 'test' })),
    combat: { ...combatReducer(undefined, { type: 'test' }), enemyState: entity },
  };

  expect(migrateVitalityHealth(state)).toBe(true);
  expect(entity.defensivePowerMultiplier).toBe(getEnemyDefensivePowerMultiplier(entity));
  expect(migrateVitalityHealth(state)).toBe(false);
});

it('migrates saved opening barrier percentages once, including preconfigured enemies', () => {
  const playerEntity = createDefaultEntity();
  const enemyEntity = createDefaultEntity();
  const preconfigured = createDefaultEntity();
  Reflect.defineProperty(playerEntity, 'meridians', { value: 19 });
  Reflect.defineProperty(enemyEntity, 'meridians', { value: 10 });
  Reflect.defineProperty(preconfigured, 'meridians', { value: 24 });
  enemyEntity.startingBarrierPercent = 77;
  const state = {
    player: structuredClone(playerReducer(undefined, { type: 'test' })),
    combat: {
      ...combatReducer(undefined, { type: 'test' }),
      playerState: playerEntity,
      enemyState: enemyEntity,
    },
  };
  state.combat.enemies = [
    {
      name: 'Legacy enemy',
      image: '',
      imageScale: 1,
      realm: 'mundane',
      realmProgress: 'Early',
      difficulty: 'medium',
      battleLength: 'medium',
      stances: [],
      stanceRotation: [],
      rotationOverrides: [],
      drops: [],
      preconfiguredCombatEntity: preconfigured,
    },
  ];
  expect(migrateVitalityHealth(state)).toBe(true);
  expect(playerEntity.startingBarrierPercent).toBe(57);
  expect(enemyEntity.startingBarrierPercent).toBe(77);
  expect(preconfigured.startingBarrierPercent).toBe(72);
  expect(migrateVitalityHealth(state)).toBe(false);
});
