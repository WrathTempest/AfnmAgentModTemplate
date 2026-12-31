import { describe, expect, it } from 'vitest';
import type { Buff } from '../types/buff';
import type { Technique } from '../types/technique';
import { createDefaultEntity } from './buffTooltipHelpers';
import { getBuffStatsTooltipString } from './getBuffStatsTooltipString';
import { getBuffTemplateString, getBuffTooltipString } from './getBuffTooltipString';
import { getTechniqueTemplateString, getTechniqueTooltipString } from './getTechniqueTooltipString';

const icon = '';

describe('conditional combat tooltips', () => {
  it('appends matching buff fragments with effect and internal-state placeholders', () => {
    const buff: Buff = {
      name: 'Conditional buff',
      icon,
      canStack: true,
      stacks: 3,
      stats: undefined,
      initialState: { charge: '2' },
      tooltip: 'Base {damage.amount}; charge {charge}',
      beforeTechniqueEffects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
      tooltipFragments: {
        separator: ' | ',
        fragments: [
          { condition: 'charge == 2', tooltip: 'Extra {damage.amount}; {charge}' },
          { condition: 'stacks > 10', tooltip: 'Hidden' },
        ],
      },
    };

    const result = getBuffTooltipString(buff, { entity: createDefaultEntity() }).tooltip;
    expect(result).toContain('Base <span class="tooltip-num">100</span>; charge 2');
    expect(result).toContain('.Extra <span class="tooltip-num">100</span>; 2');
    expect(result).not.toContain('Hidden');
  });

  it('uses a fragment separator only between fragments', () => {
    const buff: Buff = {
      name: 'Separated fragments',
      icon,
      canStack: false,
      stacks: 1,
      stats: undefined,
      tooltip: 'Base',
      tooltipFragments: {
        separator: ', ',
        fragments: [
          { condition: '1', tooltip: 'First' },
          { condition: '1', tooltip: 'Second' },
        ],
      },
    };

    expect(getBuffTooltipString(buff).tooltip).toBe('Base.First., Second.');
  });

  it('expands child buff templates with the same effect and state variables', () => {
    const buff: Buff = {
      name: 'Child variables',
      icon,
      canStack: false,
      stacks: 1,
      stats: undefined,
      internalState: { charge: 7 },
      beforeTechniqueEffects: [{ kind: 'damage', amount: { value: 0.5, stat: 'power' } }],
    };

    expect(getBuffTemplateString(buff, '{damage.amount} / {charge}').tooltip).toContain(
      '<span class="tooltip-num">50</span> / 7',
    );
  });

  it('appends technique fragments and expands child templates with effect variables', () => {
    const technique = {
      name: 'Conditional technique',
      icon,
      type: 'none',
      effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
      tooltip: 'Base {damage.amount}',
      tooltipFragments: {
        fragments: [
          { condition: 'power >= 100', tooltip: 'Extra {damage.amount}' },
          { condition: 'power >= 100', tooltip: 'Second {damage.amount}' },
          { condition: 'power < 0', tooltip: 'Hidden' },
        ],
      },
    } as Technique;

    const result = getTechniqueTooltipString(technique);
    expect(result).toContain('Base <span class="tooltip-num">100</span>');
    expect(result).toContain('.Extra <span class="tooltip-num">100</span>');
    expect(result).toContain('<br />Second <span class="tooltip-num">100</span>');
    expect(result).not.toContain('Hidden');
    expect(getTechniqueTemplateString(technique, 'Child {damage.amount}')).toContain(
      'Child <span class="tooltip-num">100</span>',
    );
  });

  it('uses tooltipCondition to hide only the buff stat presentation', () => {
    const buff: Buff = {
      name: 'Conditional stats',
      icon,
      canStack: true,
      stacks: 2,
      internalState: { charge: 1 },
      stats: {
        power: { value: 1, stat: undefined, tooltipCondition: 'charge > 0' },
        defense: { value: 1, stat: undefined, tooltipCondition: 'stacks > 5' },
      },
    };

    const result = getBuffStatsTooltipString(buff, {
      variables: { power: 100, defense: 0, maxtoxicity: 100, maxhp: 1000 },
      realm: 'qiCondensation',
    });
    expect(result?.statLines.some((line) => line.startsWith('Power:'))).toBe(true);
    expect(result?.statLines.some((line) => line.startsWith('Defense:'))).toBe(false);
    // Presentation filtering never mutates/removes the actual combat stat.
    expect(buff.stats?.defense).toBeDefined();
  });
});
