import { describe, it, expect } from 'vitest';
import { getBuffTooltipString } from './getBuffTooltipString';
import { Buff } from '../types/buff';
import type { CombatEntity } from '../types/entity';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';
import { DEFAULT_STATS } from './buffTooltipHelpers';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (overrides: Partial<CombatStatsMap> = {}): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'qiCondensation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), ...DEFAULT_STATS, hp: 1000, maxhp: 1000, ...overrides },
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

function makeBuff(overrides: Partial<Buff>): Buff {
  return {
    name: 'Incineration',
    icon: 'test.webp',
    canStack: true,
    stacks: 1,
    stats: undefined,
    ...overrides,
  };
}

describe('getBuffTooltipString - damageSelf damageBoost gating (issue #10580)', () => {
  it.each(['disruption', 'corrupt'] as const)(
    'labels power-based self-damage as %s damage',
    (damageType) => {
      const buff = makeBuff({
        beforeTechniqueEffects: [
          { kind: 'damageSelf', amount: { value: 0.2, stat: 'power' }, damageType },
        ],
      });

      const tooltip = getBuffTooltipString(buff).tooltip;

      expect(tooltip).toMatch(/take .*20/);
      expect(tooltip).toContain(
        `<span class="tooltip-name">${damageType === 'disruption' ? 'Disruption' : 'Corrupt'} Damage</span>`,
      );
    },
  );

  it('describes non-true max-health self-damage as damage taken', () => {
    const buff = makeBuff({
      beforeTechniqueEffects: [{ kind: 'damageSelf', amount: { value: 0.03, stat: 'maxhp' } }],
    });

    const tooltip = getBuffTooltipString(buff).tooltip;

    expect(tooltip).toMatch(/take damage equal to .*3%.* of max health/);
  });

  it('keeps true max-health self-damage explicitly labeled', () => {
    const buff = makeBuff({
      beforeTechniqueEffects: [
        { kind: 'damageSelf', amount: { value: 0.03, stat: 'maxhp' }, damageType: 'true' },
      ],
    });

    const tooltip = getBuffTooltipString(buff).tooltip;

    expect(tooltip).toMatch(/lose .*3%.* health as .*True Damage/);
  });

  it('does not multiply a self-buff damageSelf tooltip by the player damageBoost', () => {
    const entity = makeEntity({ damageBoost: 50 });
    const buff = makeBuff({
      beforeTechniqueEffects: [
        { kind: 'damageSelf', amount: { value: 0.1, stat: 'power', scaling: 'stacks' } },
      ],
    });

    const tooltip = getBuffTooltipString(buff, { entity }).tooltip;
    expect(tooltip).toContain('10');
    expect(tooltip).not.toContain('15');
  });

  it('still multiplies an opponent-applied damageSelf tooltip by the applier damageBoost', () => {
    const opponent = makeEntity({ damageBoost: 50 });
    const player = makeEntity({});
    const buff = makeBuff({
      applicationEntity: opponent,
      beforeTechniqueEffects: [
        { kind: 'damageSelf', amount: { value: 0.1, stat: 'power', scaling: 'stacks' } },
      ],
    });

    const tooltip = getBuffTooltipString(buff, { entity: player }).tooltip;
    expect(tooltip).toContain('15');
  });
});
