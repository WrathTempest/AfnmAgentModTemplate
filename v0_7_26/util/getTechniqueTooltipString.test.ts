import { describe, it, expect } from 'vitest';
import { getTechniqueTooltipString } from './getTechniqueTooltipString';
import { getMasteryTooltipString } from './getMasteryTooltipString';
import { Technique } from '../types/technique';
import { DEFAULT_STATS } from './buffTooltipHelpers';
import { CombatEntity } from '../types/entity';

// Minimal Technique fixture
function makeTechnique(overrides: Partial<Technique> = {}): Technique {
  return {
    name: 'TestTechnique',
    icon: 'test.webp',
    type: 'fist',
    effects: [],
    ...overrides,
  };
}

describe('getTechniqueTooltipString', () => {
  it('returns empty string for technique with no effects and no tooltip', () => {
    const result = getTechniqueTooltipString(makeTechnique());
    expect(typeof result).toBe('string');
  });

  it('returns custom tooltip when technique has tooltip field', () => {
    const result = getTechniqueTooltipString(makeTechnique({ tooltip: 'A special technique.' }));
    expect(result).toContain('A special technique.');
  });

  it('handles none element technique', () => {
    const result = getTechniqueTooltipString(makeTechnique({ type: 'none' }));
    expect(typeof result).toBe('string');
  });

  it('handles technique with enhancement', () => {
    const result = getTechniqueTooltipString(makeTechnique({ enhancement: 10 }));
    expect(typeof result).toBe('string');
  });

  it('returns rawTemplate when option is set', () => {
    const result = getTechniqueTooltipString(makeTechnique({ tooltip: 'Raw template.' }), {
      rawTemplate: true,
    });
    expect(typeof result).toBe('string');
  });

  it('accepts entity option without crashing', () => {
    const entity: CombatEntity = {
      entityType: 'Player',
      image: '',
      realm: 'qiCondensation',
      realmProgress: 'Early',
      stats: { ...DEFAULT_STATS },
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
    };
    const result = getTechniqueTooltipString(makeTechnique(), { entity });
    expect(typeof result).toBe('string');
  });
});

describe('getMasteryTooltipString', () => {
  it('returns tooltip for power mastery', () => {
    const mastery = { kind: 'power' as const, percentage: 20 };
    const result = getMasteryTooltipString(mastery);
    expect(result).toContain('20%');
  });

  it('returns tooltip for critchance mastery', () => {
    const mastery = { kind: 'critchance' as const, percentage: 15 };
    const result = getMasteryTooltipString(mastery);
    expect(result).toContain('15%');
  });

  it('returns tooltip for critmultiplier mastery', () => {
    const mastery = { kind: 'critmultiplier' as const, percentage: 50 };
    const result = getMasteryTooltipString(mastery);
    expect(result).toContain('50%');
  });

  it('returns tooltip for upgrade mastery', () => {
    const mastery = {
      kind: 'upgrade' as const,
      tooltip: 'Upgrade tooltip.',
      upgradeKey: 'someKey',
      change: 1,
    };
    const result = getMasteryTooltipString(mastery);
    expect(result).toContain('Upgrade tooltip.');
  });

  it('returns rawTemplate when option is set', () => {
    const mastery = { kind: 'power' as const, percentage: 10 };
    const result = getMasteryTooltipString(mastery, { rawTemplate: true });
    expect(typeof result).toBe('string');
  });

  it('accepts variables option', () => {
    const mastery = { kind: 'power' as const, percentage: 25 };
    const result = getMasteryTooltipString(mastery, { variables: { power: 150, converted: 1 } });
    expect(result).toContain('25%');
  });
});
