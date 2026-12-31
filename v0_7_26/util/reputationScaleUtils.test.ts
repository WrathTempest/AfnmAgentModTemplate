import { describe, it, expect } from 'vitest';
import type { EnemyEntity } from '../types/entity';
import { getReputationTierName } from './getReputationTierName';
import { getReputationDiscount } from './getReputationDiscount';
import { scaleEnemy } from './scaleEnemy';

// ---------------------------------------------------------------------------
// getReputationTierName
// ---------------------------------------------------------------------------
// reputationPerTier = 5, so tiers start at: neutral=0, friendly=5, respected=10,
// honoured=15, revered=20, exalted=25

describe('getReputationTierName', () => {
  it('returns neutral for reputation 0', () => {
    expect(getReputationTierName(0)).toBe('neutral');
  });

  it('returns neutral for reputation below friendly threshold', () => {
    expect(getReputationTierName(4)).toBe('neutral');
  });

  it('returns friendly at threshold 5', () => {
    expect(getReputationTierName(5)).toBe('friendly');
  });

  it('returns friendly just before respected threshold', () => {
    expect(getReputationTierName(9)).toBe('friendly');
  });

  it('returns respected at threshold 10', () => {
    expect(getReputationTierName(10)).toBe('respected');
  });

  it('returns honoured at threshold 15', () => {
    expect(getReputationTierName(15)).toBe('honoured');
  });

  it('returns revered at threshold 20', () => {
    expect(getReputationTierName(20)).toBe('revered');
  });

  it('returns exalted at threshold 25', () => {
    expect(getReputationTierName(25)).toBe('exalted');
  });

  it('returns exalted for reputation far above threshold', () => {
    expect(getReputationTierName(100)).toBe('exalted');
  });
});

// ---------------------------------------------------------------------------
// getReputationDiscount
// ---------------------------------------------------------------------------

describe('getReputationDiscount', () => {
  it('returns 0 for neutral reputation (below friendly)', () => {
    expect(getReputationDiscount(0)).toBe(0);
    expect(getReputationDiscount(4)).toBe(0);
  });

  it('returns 0.05 at friendly tier (reputation = 5)', () => {
    expect(getReputationDiscount(5)).toBe(0.05);
  });

  it('returns 0.10 at respected tier (reputation = 10)', () => {
    expect(getReputationDiscount(10)).toBe(0.1);
  });

  it('returns ~0.15 at honoured tier (reputation = 15)', () => {
    expect(getReputationDiscount(15)).toBeCloseTo(0.15);
  });

  it('returns 0.20 at revered tier (reputation = 20)', () => {
    expect(getReputationDiscount(20)).toBe(0.2);
  });

  it('returns 0.25 at exalted tier (reputation = 25)', () => {
    expect(getReputationDiscount(25)).toBe(0.25);
  });

  it('rounds down partial tiers — reputation 14 is same as 10', () => {
    expect(getReputationDiscount(14)).toBe(0.1);
  });
});

// ---------------------------------------------------------------------------
// scaleEnemy
// ---------------------------------------------------------------------------

const makeMinimalTechnique = (name: string) => ({ name, level: 1 }) as any;

const makeMinimalEnemy = (techniqueNames: string[]): EnemyEntity =>
  ({
    name: 'Test Enemy',
    image: 'test.png',
    imageScale: 1,
    realm: 'mundane',
    realmProgress: 'Early',
    difficulty: 'medium',
    battleLength: 'medium',
    stances: [{ name: 'Default', techniques: techniqueNames.map(makeMinimalTechnique) }],
    stanceRotation: [],
    rotationOverrides: [],
    drops: [],
  }) as unknown as EnemyEntity;

describe('scaleEnemy', () => {
  it('sets realm and realmProgress on the returned entity', () => {
    const base = makeMinimalEnemy(['Strike']);
    const scaled = scaleEnemy(base, 'bodyForging', 'Early');
    expect(scaled.realm).toBe('bodyForging');
    expect(scaled.realmProgress).toBe('Early');
  });

  it('does not mutate the original entity', () => {
    const base = makeMinimalEnemy(['Strike']);
    scaleEnemy(base, 'qiCondensation', 'Middle');
    expect(base.realm).toBe('mundane');
  });

  it('does not mutate the original stances array', () => {
    const base = makeMinimalEnemy(['Strike']);
    const originalTechniqueCount = base.stances[0].techniques.length;
    scaleEnemy(base, 'coreFormation', 'Early');
    expect(base.stances[0].techniques.length).toBe(originalTechniqueCount);
  });

  // getTechniqueSlots = 2 + realms.indexOf(realm)
  // mundane=0 → 2, bodyForging=1 → 3, meridianOpening=2 → 4, qiCondensation=3 → 5

  it('pads technique slots with the first technique when stance is too short', () => {
    // mundane → 2 slots; stance has 1 technique → pad to 2
    const base = makeMinimalEnemy(['Strike']);
    const scaled = scaleEnemy(base, 'mundane', 'Early');
    expect(scaled.stances[0].techniques).toHaveLength(2);
    expect((scaled.stances[0].techniques[1] as any).name).toBe('Strike');
  });

  it('pads to full slot count for higher realms', () => {
    // qiCondensation → 5 slots; stance has 2 techniques → pad to 5 using first
    const base = makeMinimalEnemy(['Strike', 'Kick']);
    const scaled = scaleEnemy(base, 'qiCondensation', 'Early');
    expect(scaled.stances[0].techniques).toHaveLength(5);
    expect((scaled.stances[0].techniques[2] as any).name).toBe('Strike');
    expect((scaled.stances[0].techniques[3] as any).name).toBe('Strike');
    expect((scaled.stances[0].techniques[4] as any).name).toBe('Strike');
  });

  it('does not truncate stances that already meet or exceed slot count', () => {
    // mundane → 2 slots; stance already has 4 techniques → keep 4
    const base = makeMinimalEnemy(['A', 'B', 'C', 'D']);
    const scaled = scaleEnemy(base, 'mundane', 'Late');
    expect(scaled.stances[0].techniques).toHaveLength(4);
  });

  it('pads multiple stances independently', () => {
    const enemy: EnemyEntity = {
      ...makeMinimalEnemy(['Strike']),
      stances: [
        { name: 'Stance1', techniques: [makeMinimalTechnique('Strike')] },
        { name: 'Stance2', techniques: [makeMinimalTechnique('Guard')] },
      ],
    };
    // bodyForging → 3 slots
    const scaled = scaleEnemy(enemy, 'bodyForging', 'Middle');
    expect(scaled.stances[0].techniques).toHaveLength(3);
    expect(scaled.stances[1].techniques).toHaveLength(3);
    expect((scaled.stances[1].techniques[1] as any).name).toBe('Guard');
  });
});
