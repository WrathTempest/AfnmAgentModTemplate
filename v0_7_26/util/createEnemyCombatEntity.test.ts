/**
 * Tests for createEnemyCombatEntity (src/util/createEnemyCombatEntity.ts)
 *
 * Focused on equipment combatStats being applied to the entity's stats,
 * including mount combatStats (harmony-augmented mounts on challenger and
 * sparring builds), which previously were silently dropped.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { CombatEntity, EnemyEntity } from '../types/entity';

// Mutable mock for getFullItem. Mirrors createPlayerCombatEntity.test.ts so
// transitive imports have a safe default; each test overrides current.
const { mockGetFullItemRef, mockHookInterceptors } = vi.hoisted(() => ({
  mockGetFullItemRef: {
    current: (() => ({ name: '', displayName: undefined })) as (desc: unknown) => unknown,
  },
  mockHookInterceptors: {
    list: [] as Array<
      (enemy: EnemyEntity, entity: CombatEntity, flags: Record<string, number>) => CombatEntity
    >,
  },
}));

vi.mock('./getFullItem', () => ({
  getFullItem: (desc: unknown) => mockGetFullItemRef.current(desc),
}));
vi.mock('./battleLengthToTTK', () => ({
  getFlatHealth: vi.fn((_realm: string, _progress: string, multiplier = 1) => 1000 * multiplier),
  calculateEnemyHp: vi.fn(() => 1000),
  calculateEnemyPower: vi.fn(() => 1000),
  getVitalityMultiplier: vi.fn(() => 2),
  getEnemyDefensivePowerMultiplier: vi.fn(() => 0.65),
}));
vi.mock('./getPlayerRealmScaling', () => ({ getPlayerRealmScaling: vi.fn(() => 1.0) }));
vi.mock('./getAffinityMultiplier', () => ({ getAffinityMultiplier: vi.fn(() => 0) }));
vi.mock('./getExpectedPlayerPower', () => ({
  artefactPowerMult: new Proxy({}, { get: () => 1 }),
}));
vi.mock('../mod/modHooks', () => ({
  modHooksRegistry: { getHooks: () => ({ onCreateEnemyCombatEntity: mockHookInterceptors.list }) },
}));

import { createEnemyCombatEntity } from './createEnemyCombatEntity';
import { createPartyMemberEntity } from './createPartyMemberEntity';
import { alpha, alphaPlus } from './alphaBuff';
import { inlineImagesToEntityImage } from './inlineEntityImage';

const makeEnemy = (overrides: Partial<EnemyEntity> = {}): EnemyEntity =>
  ({
    name: 'dummy',
    image: 'img',
    imageScale: 1,
    realm: 'bodyForging',
    realmProgress: 'Early',
    difficulty: 'medium',
    battleLength: 'medium',
    stances: [{ name: 's', techniques: [{ name: 't' }] }],
    stanceRotation: [],
    rotationOverrides: [],
    drops: [],
    ...overrides,
  }) as unknown as EnemyEntity;

describe('createEnemyCombatEntity', () => {
  beforeEach(() => {
    mockGetFullItemRef.current = () => undefined;
  });

  it('applies mount combatStats to entity stats', () => {
    const mountDesc = { name: 'steed' };
    mockGetFullItemRef.current = (desc) => {
      if (desc === mountDesc) {
        return { kind: 'mount', speed: 10, combatStats: { power: 40 } };
      }
      return undefined;
    };
    const enemy = makeEnemy({ mount: mountDesc as EnemyEntity['mount'] });
    const entity = createEnemyCombatEntity(enemy, {});
    // base power = 1000 (mocked); +40 from mount combatStats
    expect(entity.stats.power).toBe(1040);
  });

  it('does not alter stats when no mount is equipped', () => {
    const entity = createEnemyCombatEntity(makeEnemy(), {});
    expect(entity.stats.power).toBe(1000);
    expect(entity.defensivePowerMultiplier).toBe(0.65);
  });
});

describe('monster pose scaling', () => {
  const monster = () =>
    makeEnemy({
      imageScale: 1.5,
      hitImage: { image: 'hit', scale: 1 },
      offensiveImage: { image: 'attack' },
      supportImage: { image: 'support', scale: 2 / 1.5 },
    });

  it.each([1, 1.2, 1.35])('scales all poses with the base size modifier %s', (factor) => {
    const source = monster();
    const variant = factor === 1.2 ? alpha(source) : factor === 1.35 ? alphaPlus(source) : source;
    const entity = createEnemyCombatEntity(variant, {});
    expect(entity.renderScale).toBeCloseTo(1.5 * factor);
    expect(entity.hitImage?.scale).toBeCloseTo(1.5 * factor);
    expect(entity.offensiveImage?.scale).toBeCloseTo(1.5 * factor);
    expect(entity.supportImage?.scale).toBeCloseTo(2 * factor);
    expect(entity.defensiveImage?.scale).toBeCloseTo(2 * factor);
    expect(source.hitImage?.scale).toBe(1);
  });

  it('keeps character enemy pose scales absolute', () => {
    const entity = createEnemyCombatEntity({ ...monster(), isCharacter: true }, {});
    expect(entity.hitImage?.scale).toBe(1);
    expect(entity.offensiveImage?.scale).toBe(1.5);
    expect(entity.supportImage?.scale).toBe(2 / 1.5);
  });

  it('keeps the default adapter used by lifeforms absolute', () => {
    const pack = inlineImagesToEntityImage(monster());
    expect(pack.hitScale).toBe(1);
    expect(pack.offensiveScale).toBe(1.5);
    expect(pack.supportScale).toBe(2 / 1.5);
  });

  it('applies monster scaling before party size reduction', () => {
    const entity = createPartyMemberEntity(alpha(monster()), 0, {}, 'enemy');
    expect(entity.renderScale).toBeCloseTo(1.5 * 1.2 * 0.8);
    expect(entity.hitImage?.scale).toBeCloseTo(1.5 * 1.2 * 0.8);
    expect(entity.offensiveImage?.scale).toBeCloseTo(1.5 * 1.2 * 0.8);
    expect(entity.supportImage?.scale).toBeCloseTo(2 * 1.2 * 0.8);
  });

  it('keeps character party pose scales absolute before party size reduction', () => {
    const entity = createPartyMemberEntity({ ...monster(), isCharacter: true }, 0, {}, 'enemy');
    expect(entity.hitImage?.scale).toBeCloseTo(0.8);
    expect(entity.supportImage?.scale).toBeCloseTo((2 / 1.5) * 0.8);
  });
});

describe('cultivator health on the common scale', () => {
  beforeEach(() => {
    mockGetFullItemRef.current = () => undefined;
  });
  it('uses the full enemy pool and preserves flesh multipliers', () => {
    const plain = createEnemyCombatEntity(makeEnemy({ isCharacter: true }), {});
    const tough = createEnemyCombatEntity(
      makeEnemy({ isCharacter: true, statMultipliers: { hp: 1.5, power: 1 } }),
      {},
    );
    expect(plain.stats.maxhp).toBe(1000);
    expect(tough.stats.maxhp).toBe(1500);
    expect(tough.stats.hp).toBe(1500);
    expect(plain.vitalityMultiplier).toBe(1);
    expect(plain).not.toHaveProperty('defenseFactor');
    expect(plain.stats).not.toHaveProperty('cultivatorResistance');
  });
});

describe('createEnemyCombatEntity mod-hook recursion', () => {
  beforeEach(() => {
    mockHookInterceptors.list.length = 0;
  });

  it('does not blow the stack when a hook calls createEnemyCombatEntity recursively', () => {
    mockHookInterceptors.list.push((enemy, _entity, flags) =>
      createEnemyCombatEntity(enemy, flags),
    );
    expect(() => createEnemyCombatEntity(makeEnemy(), {})).not.toThrow();
  });
});
