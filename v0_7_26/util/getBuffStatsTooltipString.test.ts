import { afterEach, describe, it, expect } from 'vitest';
import { getBuffStatsTooltipString, BuffStatsTooltipOptions } from './getBuffStatsTooltipString';
import { Buff } from '../types/buff';
import { silverMothMeditation } from '../data/events/suLianhuaStory';
import {
  insertNumericPlaceholders,
  setGlobalLanguage,
  setGlobalTranslations,
  t,
  tr,
} from './translation';
import { extractNumericPlaceholders } from '../components/tooltip/tooltipUtils';

afterEach(() => {
  setGlobalTranslations({});
  setGlobalLanguage('en');
});

// Minimal Buff fixture
function makeBuff(overrides: Partial<Buff>): Buff {
  return {
    name: 'TestBuff',
    icon: 'test.webp',
    canStack: true,
    stacks: 1,
    stats: undefined,
    ...overrides,
  };
}

const defaultOptions: BuffStatsTooltipOptions = {
  variables: { power: 100, maxhp: 1000, maxtoxicity: 100 },
  realm: 'meridianOpening',
};

describe('getBuffStatsTooltipString', () => {
  it('preserves deferred arguments without mixing their numbers with literal numbers', () => {
    const key = 'Gain <num>{bonus}%</num> Power for <num>1</num> round.';
    const buff = makeBuff({
      stats: { power: { value: 0.1, stat: 'power' } },
      statsTooltip: tr(key, { bonus: 10 }),
    });
    const result = getBuffStatsTooltipString(buff, defaultOptions);
    if (!result) throw new Error('Expected a custom stats tooltip');

    expect(result.template).toBe(key);
    expect(result.tooltip).not.toContain('{bonus}');
    setGlobalTranslations({ [key]: 'Translated <num>{bonus}%</num> for <num>1</num> round.' });
    setGlobalLanguage('fr');
    const { values } = extractNumericPlaceholders(result.tooltip);
    expect(insertNumericPlaceholders(t(result.template, result.variables), values)).toBe(
      'Translated <num>10%</num> for <num>1</num> round.',
    );
  });

  describe('null cases', () => {
    it('returns null when buff.stats is undefined', () => {
      const buff = makeBuff({ stats: undefined });
      expect(getBuffStatsTooltipString(buff, defaultOptions)).toBeNull();
    });
  });

  describe('no statsTooltip — statLines path', () => {
    it('labels neutral boosts by their scope', () => {
      const buff = makeBuff({ stats: { noneBoost: { value: 15, stat: undefined } } });
      expect(getBuffStatsTooltipString(buff, defaultOptions)?.statLines).toEqual([
        'Neutral Boost: <num>+15%</num>',
      ]);
      expect(
        getBuffStatsTooltipString({ ...buff, noneType: 'Fate' }, defaultOptions)?.statLines,
      ).toEqual(['Fate Boost: <num>+15%</num>']);
    });

    it('returns empty statLines for empty stats object', () => {
      const buff = makeBuff({ stats: {} });
      const result = getBuffStatsTooltipString(buff, defaultOptions);
      expect(result).not.toBeNull();
      expect(result!.statLines).toEqual([]);
      expect(result!.tooltip).toBe('');
      expect(result!.template).toBe('');
    });

    it('generates percentage line for critchance stat', () => {
      const buff = makeBuff({
        stats: { critchance: { value: 5, stat: undefined } },
      });
      const result = getBuffStatsTooltipString(buff, defaultOptions);
      expect(result).not.toBeNull();
      expect(result!.statLines).toHaveLength(1);
      // critchance is a percentage stat — value should include '%'
      const line = result!.statLines[0];
      expect(line).toContain('Crit Chance');
      expect(line).toContain('%');
      expect(line).toContain('+5');
    });

    it('generates percentage line for dr stat', () => {
      const buff = makeBuff({
        stats: { dr: { value: 10, stat: undefined } },
      });
      const result = getBuffStatsTooltipString(buff, defaultOptions);
      expect(result).not.toBeNull();
      const line = result!.statLines[0];
      expect(line).toContain('Damage Resistance');
      expect(line).toContain('%');
      expect(line).toContain('+10');
    });

    it('generates flat value line for maxhp stat', () => {
      const buff = makeBuff({
        stats: { maxhp: { value: 200, stat: undefined } },
      });
      const result = getBuffStatsTooltipString(buff, defaultOptions);
      expect(result).not.toBeNull();
      const line = result!.statLines[0];
      expect(line).toContain('Max Health');
      expect(line).toContain('+200');
      // flat stat should NOT have '%' in the value portion
      expect(line).not.toMatch(/\+\d+%/);
    });

    it('generates just the stat name for disabled stats (no value)', () => {
      const buff = makeBuff({
        stats: { fistDisabled: { value: 1, stat: undefined } },
      });
      const result = getBuffStatsTooltipString(buff, defaultOptions);
      expect(result).not.toBeNull();
      expect(result!.statLines).toHaveLength(1);
      // Disabled stats: just the stat name, no numeric value
      const line = result!.statLines[0];
      expect(line).toContain('Fist');
      expect(line).toContain('disabled');
      // Should not contain a colon (no "Stat: value" format)
      expect(line).not.toContain(':');
    });

    it('generates percentage line for power with power-stat scaling (altKeyDown=false)', () => {
      const buff = makeBuff({
        stats: { power: { value: 1, stat: 'power' } },
      });
      const result = getBuffStatsTooltipString(buff, { ...defaultOptions, altKeyDown: false });
      expect(result).not.toBeNull();
      const line = result!.statLines[0];
      expect(line).toContain('Power');
      // With own stat scaling and altKeyDown=false: shows value * 100 as percentage
      expect(line).toContain('%');
      expect(line).toContain('+100');
    });

    it('displays IE-scaled value for artefactpower isItem buff (regression for Taproot Growth)', () => {
      // Taproot Growth: value=0.1, stat='artefactpower', scaling='stacks', isItem=true.
      // The displayed per-stack value must reflect the IE multiplier (e.g. ~+19.5% with
      // IE=95) rather than just the base (+10%), otherwise the buff looks unscaled.
      const buff = makeBuff({
        stats: {
          artefactpower: {
            value: 0.1,
            stat: 'artefactpower',
            scaling: 'stacks',
            isItem: true,
          },
        },
      });
      const result = getBuffStatsTooltipString(buff, {
        variables: { artefactpower: 100, itemEffectiveness: 95, stacks: 1 },
        realm: 'lifeFlourishing',
        altKeyDown: false,
      });
      expect(result).not.toBeNull();
      const line = result!.statLines[0];
      expect(line).toContain('Artefact Power');
      // itemScaledValue = 0.1 * 1 * (1 + 95/100) = 0.195, which should display
      // with its fractional percentage instead of rounding up to +20%.
      expect(line).toContain('+19.5%');
      expect(line).toContain('per stack');
      expect(line).toContain('+95%');
    });

    it('preserves fractional percentage values (Diao Gian Insignia harmony)', () => {
      const buff = makeBuff({
        stats: {
          power: { value: 0.012, stat: 'power', scaling: 'Mist' },
        },
      });
      const result = getBuffStatsTooltipString(buff, {
        ...defaultOptions,
        altKeyDown: false,
      });
      expect(result).not.toBeNull();
      expect(result!.statLines[0]).toContain('+1.2%');
      expect(result!.statLines[0]).toContain('Mist');
    });

    it('displays IE-scaled maximum for isItem artefactpower buff (regression for Sharpened Edge / issue #10480)', () => {
      const buff = makeBuff({
        stats: {
          artefactpower: {
            value: 0.1,
            stat: 'artefactpower',
            scaling: 'stacks',
            isItem: true,
            max: { value: 0.5, stat: 'artefactpower', isItem: true },
          },
        },
      });
      const result = getBuffStatsTooltipString(buff, {
        variables: { artefactpower: 100, itemEffectiveness: 716, stacks: 1 },
        realm: 'coreFormation',
        altKeyDown: false,
      });
      expect(result).not.toBeNull();
      const line = result!.statLines[0];
      expect(line).toContain('Artefact Power');
      expect(line).toContain('maximum of');
      expect(line).toContain('408');
      expect(line).not.toMatch(/maximum of [^)]*50%[^)]*\(\+716%\)/);
    });

    it('generates flat value line for power with power-stat scaling (altKeyDown=true)', () => {
      const buff = makeBuff({
        stats: { power: { value: 1, stat: 'power' } },
      });
      const result = getBuffStatsTooltipString(buff, { ...defaultOptions, altKeyDown: true });
      expect(result).not.toBeNull();
      const line = result!.statLines[0];
      expect(line).toContain('Power');
      // With altKeyDown=true: shows flat evaluated value
      // value=1, stat='power', variables.power=100 → evaluates to 100
      expect(line).toContain('+100');
    });

    it('generates flat value line for power with no stat scaling', () => {
      const buff = makeBuff({
        stats: { power: { value: 50, stat: undefined } },
      });
      const result = getBuffStatsTooltipString(buff, defaultOptions);
      expect(result).not.toBeNull();
      const line = result!.statLines[0];
      expect(line).toContain('Power');
      expect(line).toContain('+50');
    });

    it('generates percentage line for defense with own stat scaling', () => {
      const buff = makeBuff({
        stats: { defense: { value: 1, stat: 'defense' } },
      });
      const result = getBuffStatsTooltipString(buff, defaultOptions);
      expect(result).not.toBeNull();
      const line = result!.statLines[0];
      expect(line).toContain('Armour');
      // defense with own stat: value * 10 as percentage
      expect(line).toContain('%');
    });

    it('generates multiple stat lines when buff has multiple stats', () => {
      const buff = makeBuff({
        stats: {
          critchance: { value: 5, stat: undefined },
          maxhp: { value: 100, stat: undefined },
        },
      });
      const result = getBuffStatsTooltipString(buff, defaultOptions);
      expect(result).not.toBeNull();
      // Should have lines for both stats (in combatStatistics order)
      expect(result!.statLines.length).toBeGreaterThanOrEqual(2);
      const lines = result!.statLines.join('\n');
      expect(lines).toContain('Crit Chance');
      expect(lines).toContain('Max Health');
    });

    it('includes Up to prefix for toxicity/maxtoxicity eqn stats', () => {
      const buff = makeBuff({
        stats: { power: { value: 5, stat: undefined, eqn: 'toxicity/maxtoxicity' } },
      });
      const result = getBuffStatsTooltipString(buff, defaultOptions);
      expect(result).not.toBeNull();
      const line = result!.statLines[0];
      expect(line).toContain('Up to');
    });

    it('uses the raw stat sign for self-stat percentage buffs even when the entity stat is negative (Bloom Saturation)', () => {
      // Bloom Saturation carries `maxtoxicity: { value: -0.05, stat: 'maxtoxicity' }`.
      // At 30 stacks the player's own max toxicity can go negative, so a previous
      // sign check (`value > 0` after multiplying by `variables.maxtoxicity`) flipped
      // the displayed value to "+-5%". The sign should agree with the displayed
      // number, which is the unscaled `itemScaledValue * 100`.
      const buff = makeBuff({
        stats: {
          maxtoxicity: { value: -0.05, stat: 'maxtoxicity', scaling: 'stacks' },
        },
      });
      const result = getBuffStatsTooltipString(buff, {
        variables: { power: 100, maxhp: 1000, maxtoxicity: -50, stacks: 30 },
        realm: 'bodyForging',
      });
      expect(result).not.toBeNull();
      const line = result!.statLines[0];
      expect(line).toContain('Max Toxicity');
      expect(line).toContain('-5');
      expect(line).not.toMatch(/\+-/);
    });

    it('reports self-referential artefactpower per-stack against the base value, not the buffed value', () => {
      // Calamity Surge carries `artefactpower: { value: 0.03, stat: 'artefactpower',
      // scaling: 'stacks' }`. Each stack should display as +3% per stack, the
      // per-stack rate. The display path here uses the value-times-stacks portion
      // only (stat is stripped when rendering as a percentage), so the result must
      // be invariant to whatever artefactpower the variables carry. Reproduces
      // the abnormal-damage confusion reported in issue #7649 by locking in the
      // expected +3% reading even when the entity is already heavily buffed.
      const buff = makeBuff({
        stats: {
          artefactpower: { value: 0.03, stat: 'artefactpower', scaling: 'stacks' },
        },
      });
      const result = getBuffStatsTooltipString(buff, {
        // variables.artefactpower here is the BUFFED value (e.g. as returned by
        // getVariablesFromEntity(entity).asRecord() while the buff is on the
        // entity), not the bare base. The displayed per-stack rate must still
        // be +3% regardless.
        variables: { artefactpower: 52000, stacks: 30, maxhp: 1000, maxtoxicity: 100 },
        realm: 'coreFormation',
      });
      expect(result).not.toBeNull();
      const line = result!.statLines[0];
      expect(line).toContain('Artefact Power');
      expect(line).toContain('+3%');
      expect(line).toContain('per stack');
    });

    it('renders excessDropletsCost without a + prefix (issue #8431)', () => {
      // Eternal Immolation's +33% Excess Droplet Health Cost read like a bonus
      // you could always spend, since the manual 'aux' tooltip explaining the
      // cost is in a separate box. The stat is a cost to pay when short on
      // droplets, so it's listed in unsignedCombatStats and renders as '33%'.
      const buff = makeBuff({
        stats: { excessDropletsCost: { value: 33, stat: undefined } },
      });
      const result = getBuffStatsTooltipString(buff, defaultOptions);
      expect(result).not.toBeNull();
      const line = result!.statLines[0];
      expect(line).toContain('33%');
      expect(line).not.toMatch(/\+33%/);
    });

    it('renders protection as a raw value without a % suffix (issue #8439)', () => {
      // Protection is a raw stat fed through calculateProtectionDR (sqrt scaling)
      // to produce the actual damage reduction, so rendering the raw number as
      // '+30%' told the player they had 30% damage reduction when 30 protection
      // is really ~15%.
      const buff = makeBuff({
        stats: { protection: { value: 30, stat: undefined } },
      });
      const result = getBuffStatsTooltipString(buff, defaultOptions);
      expect(result).not.toBeNull();
      const line = result!.statLines[0];
      expect(line).toContain('Protection');
      expect(line).toContain('+30');
      expect(line).not.toContain('%');
      expect(result!.statValues.get('protection')).toEqual({
        value: 30,
        percent: false,
        maxValue: 30,
      });
    });

    it('renders a protection maximum as a raw value without a % suffix (issue #8439)', () => {
      // The 'up to a maximum of' clause is built from the same percentage flag,
      // so a capped protection buff also has to read as a raw number.
      const buff = makeBuff({
        stats: {
          protection: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
            max: { value: 40, stat: undefined },
          },
        },
      });
      const result = getBuffStatsTooltipString(buff, defaultOptions);
      expect(result).not.toBeNull();
      const line = result!.statLines[0];
      expect(line).toContain('Protection');
      expect(line).toContain('maximum of');
      expect(line).toContain('40');
      expect(line).not.toContain('%');
    });

    it('renders Silver Moth Meditation protection as a raw value without % (issue #11335)', () => {
      const result = getBuffStatsTooltipString(silverMothMeditation, defaultOptions);
      expect(result).not.toBeNull();
      const powerLine = result!.statLines.find((line) => line.includes('Power')) ?? '';
      const barrierLine = result!.statLines.find((line) => line.includes('Barrier')) ?? '';
      const protectionLine = result!.statLines.find((line) => line.includes('Protection')) ?? '';
      expect(powerLine).toContain('%');
      expect(barrierLine).toContain('%');
      expect(protectionLine).toContain('Protection');
      expect(protectionLine).not.toContain('%');
    });
  });

  describe('with statsTooltip — custom template path', () => {
    it('returns finalized tooltip string (not statLines) for custom statsTooltip', () => {
      const buff = makeBuff({
        stats: { critchance: { value: 5, stat: undefined } },
        statsTooltip: 'Crit Chance: {critchance}',
      });
      const result = getBuffStatsTooltipString(buff, defaultOptions);
      expect(result).not.toBeNull();
      // Custom statsTooltip: statLines should be empty
      expect(result!.statLines).toEqual([]);
      // tooltip should be populated with expanded values
      expect(result!.tooltip).toContain('Crit Chance');
      expect(result!.tooltip).toContain('5');
    });

    it('returns template with numeric placeholders for custom statsTooltip', () => {
      const buff = makeBuff({
        stats: { critchance: { value: 5, stat: undefined } },
        statsTooltip: 'Crit Chance: {critchance}',
      });
      const result = getBuffStatsTooltipString(buff, defaultOptions);
      expect(result).not.toBeNull();
      // template has {0} placeholder instead of actual number
      expect(result!.template).toContain('{0}');
    });

    it('handles statsTooltip that references non-existent stats gracefully', () => {
      const buff = makeBuff({
        stats: { critchance: { value: 5, stat: undefined } },
        statsTooltip: 'Some tooltip with no placeholders',
      });
      const result = getBuffStatsTooltipString(buff, defaultOptions);
      expect(result).not.toBeNull();
      expect(result!.tooltip).toContain('Some tooltip');
    });
  });
});
