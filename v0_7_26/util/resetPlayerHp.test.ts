/**
 * Tests for resetPlayerHp (src/util/resetPlayerHp.ts)
 *
 * The out-of-combat max HP must NOT include contributions from combat-only
 * buffs (pillar combat buffs, condensation-art combat buffs, firmament breach
 * debuff, follow-character buffs). Doing otherwise inflated the player's HP
 * by tens of thousands once a +X% maxhp pillar shard fired; Rin reported
 * ~901k HP at 22 flesh / 10 max HP pills / VI late in issue #6583, almost
 * double the intended ~526k. `combatState.stats.maxhp` after the
 * item/pill/figment pass is the pre-combat-buff value, and `resetPlayerHp`
 * must return it as-is.
 */

import { describe, it, expect, vi } from 'vitest';
import type { CombatEntity } from '../types/entity';
import type { PlayerEntity } from '../types/entity';
import type { BreakthroughState } from '../types/breakthrough';

vi.mock('./createPlayerCombatEntity', () => ({
  createPlayerCombatPreview: vi.fn(),
}));

import { createPlayerCombatPreview } from './createPlayerCombatEntity';
import { resetPlayerHp, scalePlayerHpFromCombat } from './resetPlayerHp';

const mockCreateEntity = vi.mocked(createPlayerCombatPreview);

const makePlayer = (overrides: Partial<PlayerEntity> = {}): PlayerEntity =>
  ({
    imageIndex: 0,
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    qi: 0,
    hp: 0,
    sex: 'male',
    forename: 'Test',
    surname: 'Player',
    physicalStats: {
      eyes: 5,
      meridians: 5,
      dantian: 5,
      muscles: 5,
      digestion: 5,
      flesh: 22,
    },
    socialStats: {
      age: 20,
      lifespan: 1000,
      battlesense: 0,
      pillsPerRound: 1,
      charisma: 0,
    },
    affinities: {
      fist: 0,
      blossom: 0,
      weapon: 0,
      cloud: 0,
      blood: 0,
      celestial: 0,
      none: 0,
    },
    reputation: {},
    stances: [],
    knownTechniques: [],
    clothing: undefined,
    talismans: [],
    artefacts: [],
    cauldron: undefined,
    flame: undefined,
    mount: undefined,
    craftingLoadout: [],
    craftingTechniques: [],
    destiny: [],
    background: [],
    ...overrides,
  }) as unknown as PlayerEntity;

const makeEntity = (statsMaxHp: number, combatBuffs: CombatEntity['buffs'] = []): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    supportImage: { image: '', scale: 1 },
    defensiveImage: { image: '', scale: 1 },
    utilityImage: { image: '', scale: 1 },
    aggressiveImage: { image: '', scale: 1 },
    offensiveImage: { image: '', scale: 1 },
    hitImage: { image: '', scale: 1 },
    renderScale: 1,
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    stats: {
      maxhp: statsMaxHp,
      hp: 0,
      maxbarrier: 0,
      barrier: 0,
      maxtoxicity: 0,
      resistance: 0,
      toxicity: 0,
      power: 0,
      defense: 0,
      protection: 0,
      dr: 0,
      lifesteal: 0,
      critchance: 0,
      critmultiplier: 0,
      artefactpower: 0,
      fistBoost: 0,
      blossomBoost: 0,
      weaponBoost: 0,
      cloudBoost: 0,
      bloodBoost: 0,
      celestialBoost: 0,
      noneBoost: 0,
      barrierMitigation: 0,
      qiDroplets: 0,
      fistAffinity: 1,
      blossomAffinity: 1,
      weaponAffinity: 1,
      cloudAffinity: 1,
      bloodAffinity: 1,
      celestialAffinity: 1,
      noneAffinity: 1,
      fistDisabled: 0,
      bloodDisabled: 0,
      blossomDisabled: 0,
      cloudDisabled: 0,
      celestialDisabled: 0,
      weaponDisabled: 0,
      noneDisabled: 0,
      pillsPerRound: 1,
      itemEffectiveness: 1,
      fistResistance: 0,
      blossomResistance: 0,
      weaponResistance: 0,
      bloodResistance: 0,
      bloodResistance2: 0,
      celestialResistance: 0,
      vulnerability: 0,
      weakness: 0,
      damageBoost: 0,
      healingBoost: 0,
      barrierBoost: 0,
      overheal: 0,
      vitalOverheal: 0,
      barrierBleed: 0,
      formationPartRecovery: 0,
      pillReplication: 0,
      overcrit: 0,
      overcritCapBonus: 0,
      pillsDisabled: 0,
      dropletsDisabled: 0,

      temphp: 0,
      temphpBoost: 0,
      excessDropletsCost: 0,
      excessDropletsBarrierCost: 0,
      dropletBoost: 0,
      openerBoost: 0,
      finisherBoost: 0,
    },
    stance: { techniques: [], notes: '', order: [] } as unknown as CombatEntity['stance'],
    stances: [],
    battlesenseBonus: 0,
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: combatBuffs,
    messages: [],
    animations: [],
    artefacts: [],
    effectTracking: {},
  }) as unknown as CombatEntity;

const emptyBreakthrough = {} as BreakthroughState;

describe('resetPlayerHp - out-of-combat max HP', () => {
  it('returns combatState.stats.maxhp when no combat-only buffs are present', () => {
    const player = makePlayer({ hp: 0 });
    mockCreateEntity.mockReturnValue(makeEntity(526350));

    resetPlayerHp(player, {} as never, emptyBreakthrough);

    expect(player.hp).toBe(526350);
    expect(player.injured).toBe(false);
  });

  it('returns combatState.stats.maxhp when combat-only buffs are pushed onto the entity (issue #6583)', () => {
    // The bug: Vast Health +20% maxhp pillar buff would inflate OOC HP from
    // ~526k to ~631k, and stacking it with other +X% maxhp buffs reached
    // ~901k. resetPlayerHp must NOT iterate the buff list and must NOT
    // include their contributions.
    const player = makePlayer({ hp: 0 });
    const vastHealthBuff = {
      name: 'Vast Health',
      flag: 'Vast Health',
      icon: '',
      stacks: 1,
      stats: { maxhp: { value: 0.2, stat: 'maxhp' } },
    } as unknown as CombatEntity['buffs'][number];
    mockCreateEntity.mockReturnValue(makeEntity(526350, [vastHealthBuff]));

    resetPlayerHp(player, {} as never, emptyBreakthrough);

    // Pure base value, no +20% inflation: 526350 (NOT 631620, 657937, 901972,
    // or any other product of buff arithmetic).
    expect(player.hp).toBe(526350);
  });
});

describe('scalePlayerHpFromCombat - OOC conversion', () => {
  it('scales combat HP by ratio over combat max HP onto the OOC max HP', () => {
    const player = makePlayer({ hp: 100 });
    mockCreateEntity.mockReturnValue(makeEntity(526350));
    const emptyCharacters = {} as never;

    // Full combat HP → full OOC HP.
    scalePlayerHpFromCombat(player, emptyCharacters, emptyBreakthrough, 901972, 901972);
    expect(player.hp).toBe(526350);

    // Half combat HP → half OOC HP.
    player.hp = 0;
    scalePlayerHpFromCombat(player, emptyCharacters, emptyBreakthrough, 450986, 901972);
    expect(player.hp).toBe(Math.max(1, Math.round(0.5 * 526350)));
  });
});
