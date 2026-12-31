import { describe, it, expect } from 'vitest';
import { getAuctionAbilityTooltipString } from './getAuctionAbilityTooltipString';
import { AuctionAbility } from '../types/auction';
import { tr } from './translation';

function makeAbility(overrides: Partial<AuctionAbility> = {}): AuctionAbility {
  return {
    name: 'TestAbility',
    icon: 'test.webp',
    unlockCondition: '',
    cost: 10,
    tooltip: '',
    effects: [],
    ...overrides,
  };
}

describe('getAuctionAbilityTooltipString', () => {
  describe('empty tooltip and effects', () => {
    it('returns a period when tooltip is empty (finalizeTooltip appends period)', () => {
      const result = getAuctionAbilityTooltipString(makeAbility());
      // finalizeTooltip always appends a period, so even empty input becomes '.'
      expect(result).toBe('.');
    });
  });

  describe('plain string tooltip', () => {
    it('returns the tooltip with period appended', () => {
      const result = getAuctionAbilityTooltipString(
        makeAbility({ tooltip: 'Intimidate the bidders' }),
      );
      expect(result).toContain('Intimidate the bidders');
      expect(result.endsWith('.')).toBe(true);
    });

    it('capitalises the first letter', () => {
      const result = getAuctionAbilityTooltipString(makeAbility({ tooltip: 'sway everyone' }));
      expect(result[0]).toBe('S');
    });

    it('does not double-append a period when tooltip already ends with one', () => {
      const result = getAuctionAbilityTooltipString(makeAbility({ tooltip: 'done.' }));
      expect(result.endsWith('..')).toBe(false);
      expect(result.endsWith('.')).toBe(true);
    });
  });

  describe('desire effect', () => {
    it('substitutes {desire} placeholder with absolute floored value', () => {
      const ability = makeAbility({
        tooltip: 'Reduce desire by {desire}',
        effects: [{ kind: 'desire', targetting: 'all', desireChange: -20 }],
      });
      const result = getAuctionAbilityTooltipString(ability);
      expect(result).toContain('20');
    });

    it('works with positive desireChange', () => {
      const ability = makeAbility({
        tooltip: 'Increase desire by {desire}',
        effects: [{ kind: 'desire', targetting: 'all', desireChange: 15 }],
      });
      const result = getAuctionAbilityTooltipString(ability);
      expect(result).toContain('15');
    });

    it('floors fractional desire values using Math.floor (rounds toward -infinity)', () => {
      const ability = makeAbility({
        tooltip: '{desire}',
        effects: [{ kind: 'desire', targetting: 'all', desireChange: -7.9 }],
      });
      // Math.abs(Math.floor(-7.9)) = Math.abs(-8) = 8
      const result = getAuctionAbilityTooltipString(ability);
      expect(result).toContain('8');
    });

    it('applies discountMult to desire change', () => {
      const ability = makeAbility({
        tooltip: '{desire}',
        effects: [{ kind: 'desire', targetting: 'all', desireChange: -20 }],
      });
      const result = getAuctionAbilityTooltipString(ability, { discountMult: 0.5 });
      expect(result).toContain('10');
    });

    it('floors result after applying discountMult (Math.floor toward -infinity)', () => {
      const ability = makeAbility({
        tooltip: '{desire}',
        effects: [{ kind: 'desire', targetting: 'all', desireChange: -15 }],
      });
      // Math.abs(Math.floor(-15 * 0.5)) = Math.abs(Math.floor(-7.5)) = Math.abs(-8) = 8
      const result = getAuctionAbilityTooltipString(ability, { discountMult: 0.5 });
      expect(result).toContain('8');
    });

    it('supports {desire} substitution via effect kind key', () => {
      const ability = makeAbility({
        tooltip: 'Reduce by {desire}',
        effects: [{ kind: 'desire', targetting: 'all', desireChange: -30 }],
      });
      const result = getAuctionAbilityTooltipString(ability);
      expect(result).toContain('30');
    });

    it('defaults discountMult to 1 when not provided', () => {
      const ability = makeAbility({
        tooltip: '{desire}',
        effects: [{ kind: 'desire', targetting: 'all', desireChange: -25 }],
      });
      const withDefault = getAuctionAbilityTooltipString(ability);
      const withExplicit = getAuctionAbilityTooltipString(ability, { discountMult: 1 });
      expect(withDefault).toBe(withExplicit);
    });
  });

  describe('resource effect', () => {
    it('substitutes {amount} placeholder', () => {
      const ability = makeAbility({
        tooltip: 'Gain {amount} of the resource',
        effects: [{ kind: 'resource', resource: 'gold', amount: 5 }],
      });
      const result = getAuctionAbilityTooltipString(ability);
      expect(result).toContain('5');
    });

    it('substitutes {resource} placeholder', () => {
      const ability = makeAbility({
        tooltip: 'Gain {amount} {resource}',
        effects: [{ kind: 'resource', resource: 'gold', amount: 3 }],
      });
      const result = getAuctionAbilityTooltipString(ability);
      expect(result).toContain('gold');
    });

    it('substitutes both {amount} and {resource} in the same tooltip', () => {
      const ability = makeAbility({
        tooltip: '{amount} {resource}',
        effects: [{ kind: 'resource', resource: 'spirit', amount: 7 }],
      });
      const result = getAuctionAbilityTooltipString(ability);
      expect(result).toContain('spirit');
      expect(result).toContain('7');
    });
  });

  describe('eliminate effect', () => {
    it('handles eliminate effect without crashing', () => {
      const ability = makeAbility({
        tooltip: 'Eliminate the lowest bidder',
        effects: [{ kind: 'eliminate', targetting: 'lowestDesire' }],
      });
      const result = getAuctionAbilityTooltipString(ability);
      expect(result).toContain('Eliminate');
    });

    it('leaves tooltip unchanged for eliminate effect (no substitutions)', () => {
      const ability = makeAbility({
        tooltip: 'Remove a bidder',
        effects: [{ kind: 'eliminate', targetting: 'all' }],
      });
      const result = getAuctionAbilityTooltipString(ability);
      expect(result).toContain('Remove a bidder');
    });
  });

  describe('multiple effects', () => {
    it('substitutes from first effect index when multiple exist', () => {
      const ability = makeAbility({
        tooltip: '{desire} then {amount}',
        effects: [
          { kind: 'desire', targetting: 'all', desireChange: -10 },
          { kind: 'resource', resource: 'gold', amount: 5 },
        ],
      });
      const result = getAuctionAbilityTooltipString(ability);
      expect(result).toContain('10');
      expect(result).toContain('5');
    });

    it('supports indexed placeholders like {[0].desire}', () => {
      const ability = makeAbility({
        tooltip: 'Cost {[0].desire}',
        effects: [{ kind: 'desire', targetting: 'all', desireChange: -40 }],
      });
      const result = getAuctionAbilityTooltipString(ability);
      expect(result).toContain('40');
    });
  });

  describe('rawTemplate option', () => {
    it('returns the template before translation when rawTemplate is true', () => {
      const ability = makeAbility({
        tooltip: 'Reduce by {desire}',
        effects: [{ kind: 'desire', targetting: 'all', desireChange: -20 }],
      });
      const raw = getAuctionAbilityTooltipString(ability, { rawTemplate: true });
      // Numeric 20 is extracted into {0} placeholder
      expect(raw).toContain('{0}');
    });

    it('rawTemplate result does not have period finalized', () => {
      const ability = makeAbility({
        tooltip: 'reduce by {desire}',
        effects: [{ kind: 'desire', targetting: 'all', desireChange: -10 }],
      });
      const raw = getAuctionAbilityTooltipString(ability, { rawTemplate: true });
      // rawTemplate returns before finalizeTooltip, so capitalization/period not applied
      expect(raw).not.toContain('Reduce');
    });
  });

  describe('TranslatableString tooltip', () => {
    it('handles TranslatableString tooltip created with tr()', () => {
      const ability = makeAbility({
        tooltip: tr('reduce by {desire}'),
        effects: [{ kind: 'desire', targetting: 'all', desireChange: -50 }],
      });
      const result = getAuctionAbilityTooltipString(ability);
      expect(result).toContain('50');
    });
  });
});
