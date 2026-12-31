import { describe, it, expect } from 'vitest';
import { getBuffTooltipString } from './getBuffTooltipString';
import { Buff } from '../types/buff';
import { thunderAspect } from '../data/techniques/cloud/cloud';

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

describe('getBuffTooltipString', () => {
  describe('effectHint path', () => {
    it('returns effectHint as tooltip without enhancement', () => {
      const buff = makeBuff({ effectHint: 'Deals damage each round.' });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toBe('Deals damage each round.');
      expect(result.displayEnhancement).toBe(false);
    });

    it('returns rawTemplate effectHint when rawTemplate option is set', () => {
      const buff = makeBuff({ effectHint: 'Some raw hint.' });
      const result = getBuffTooltipString(buff, { rawTemplate: true });
      expect(result.tooltip).toBe('Some raw hint.');
    });
  });

  describe('empty buff', () => {
    it('returns empty tooltip string for a buff with no effects and no tooltip', () => {
      const buff = makeBuff({});
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toBe('');
      expect(result.displayEnhancement).toBe(false);
    });
  });

  describe('amount.stacks placeholder', () => {
    // An authored tooltip that wants to name a stack count without hardcoding it
    // needs a rendering that pluralises, otherwise a harmony upgrade that raises
    // the count leaves the sentence reading "gain 2 stack". `amount` on an `add`
    // effect renders as a bare number, so `amount.stacks` carries the noun.
    it('renders an add amount with its pluralised stack noun', () => {
      const buff = makeBuff({
        tooltip: 'Gain {triggered.add.amount.stacks} on hit.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [{ kind: 'add', amount: { value: 1, stat: undefined } }],
          },
        ],
      });
      expect(getBuffTooltipString(buff).tooltip).toContain('stack');
      expect(getBuffTooltipString(buff).tooltip).not.toContain('stacks');
    });

    it('pluralises once the upgrade raises the count', () => {
      const buff = makeBuff({
        tooltip: 'Gain {triggered.add.amount.stacks} on hit.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [{ kind: 'add', amount: { value: 3, stat: undefined } }],
          },
        ],
      });
      expect(getBuffTooltipString(buff).tooltip).toContain('stacks');
    });
  });

  describe('onRoundEffects', () => {
    it('generates "Removed at the end of the round." for single negate effect', () => {
      const buff = makeBuff({
        canStack: false,
        onRoundEffects: [{ kind: 'negate' }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toBe('Removed at the end of the round.');
    });

    it('generates "gain a stack" text for add effect with value 1', () => {
      const buff = makeBuff({
        onRoundEffects: [{ kind: 'add', amount: { value: 1, stat: undefined } }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('gain a stack');
    });

    it('generates "lose a stack" text for add effect with value -1', () => {
      const buff = makeBuff({
        canStack: true,
        onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('lose a stack');
    });

    it('generates "gain X stacks" text for add effect with value > 1', () => {
      const buff = makeBuff({
        onRoundEffects: [{ kind: 'add', amount: { value: 3, stat: undefined } }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('gain');
      expect(result.tooltip).toContain('stacks');
    });

    it('generates "remove all stacks" for negate effect in multi-effect round', () => {
      const buff = makeBuff({
        canStack: true,
        onRoundEffects: [
          { kind: 'add', amount: { value: 1, stat: undefined } },
          { kind: 'negate' },
        ],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('remove all stacks');
    });
  });

  describe('beforeTechniqueEffects', () => {
    it('generates "Before each technique" for non-negate technique effect', () => {
      const buff = makeBuff({
        beforeTechniqueEffects: [{ kind: 'add', amount: { value: 1, stat: undefined } }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('Before each technique');
    });

    it('generates "After each technique" when using afterTechniqueEffects', () => {
      const buff = makeBuff({
        afterTechniqueEffects: [{ kind: 'add', amount: { value: 1, stat: undefined } }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('After each technique');
    });

    it('generates "Before the next technique" for negate technique effect', () => {
      const buff = makeBuff({
        beforeTechniqueEffects: [{ kind: 'negate' }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('Before the next technique');
    });

    it('sets displayEnhancement for buffSelf with power scaling on technique', () => {
      const innerBuff = makeBuff({ name: 'InnerBuff' });
      const buff = makeBuff({
        type: 'fist',
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: innerBuff,
            amount: { value: 1, stat: 'power' },
          },
        ],
      });
      const result = getBuffTooltipString(buff);
      expect(result.displayEnhancement).toBe(false); // buffSelf does not set displayEnhancement
    });
  });

  describe('custom tooltip', () => {
    it('uses custom tooltip string when provided', () => {
      const buff = makeBuff({ tooltip: 'A custom tooltip text.' });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toBe('A custom tooltip text.');
    });
  });

  describe('multiply effect', () => {
    it('generates "double the stacks" for multiply with value 0.5', () => {
      const buff = makeBuff({
        onRoundEffects: [{ kind: 'multiply', amount: { value: 0.5, stat: undefined } }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('double the stacks');
    });

    it('generates "halve the stacks" for multiply with value -0.5', () => {
      const buff = makeBuff({
        onRoundEffects: [{ kind: 'multiply', amount: { value: -0.5, stat: undefined } }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('halve the stacks');
    });
  });

  describe('heal effect', () => {
    it('generates heal tooltip for basic heal effect', () => {
      const buff = makeBuff({
        beforeTechniqueEffects: [{ kind: 'heal', amount: { value: 100, stat: 'power' } }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('heal for');
    });

    it('generates percentage heal tooltip for maxhp stat heal', () => {
      const buff = makeBuff({
        beforeTechniqueEffects: [{ kind: 'heal', amount: { value: 0.1, stat: 'maxhp' } }],
      });
      const result = getBuffTooltipString(buff);
      // The `%` must sit INSIDE the coloured number span, matching barrier /
      // temporary-health / self-damage renderers (#7919). A bare `<span>10</span>%`
      // leaves the percent sign uncoloured.
      expect(result.tooltip).toMatch(/<span class="tooltip-num">10%<\/span>/);
      expect(result.tooltip).toContain('health');
    });
  });

  describe('barrier effect', () => {
    it('generates barrier tooltip for basic barrier effect', () => {
      const buff = makeBuff({
        beforeTechniqueEffects: [{ kind: 'barrier', amount: { value: 100, stat: 'power' } }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('barrier');
    });
  });

  describe('cleanseToxicity effect', () => {
    it('generates cleanse toxicity tooltip for positive cleanse', () => {
      const buff = makeBuff({
        beforeTechniqueEffects: [
          { kind: 'cleanseToxicity', amount: { value: 10, stat: undefined } },
        ],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('cleanse');
      expect(result.tooltip).toContain('toxicity');
    });

    it('generates gain toxicity tooltip for negative cleanse', () => {
      const buff = makeBuff({
        beforeTechniqueEffects: [
          { kind: 'cleanseToxicity', amount: { value: -10, stat: undefined } },
        ],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('gain');
      expect(result.tooltip).toContain('toxicity');
    });

    it('generates percentage cleanse tooltip for maxtoxicity stat', () => {
      const buff = makeBuff({
        beforeTechniqueEffects: [
          { kind: 'cleanseToxicity', amount: { value: 0.5, stat: 'maxtoxicity' } },
        ],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('50%');
      expect(result.tooltip).toContain('toxicity');
    });
  });

  describe('trigger effect', () => {
    it('generates trigger tooltip', () => {
      const buff = makeBuff({
        beforeTechniqueEffects: [
          { kind: 'trigger', triggerKey: 'myTrigger', amount: { value: 1, stat: undefined } },
        ],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('trigger');
      expect(result.tooltip).toContain('myTrigger');
    });
  });

  describe('displayEnhancement', () => {
    it('is true when buff has power stat and elemental type', () => {
      const buff = makeBuff({
        type: 'fist',
        stats: { power: { value: 10, stat: 'power' } },
      });
      const result = getBuffTooltipString(buff);
      expect(result.displayEnhancement).toBe(true);
    });

    it('is false when buff has power stat but no type', () => {
      const buff = makeBuff({
        stats: { power: { value: 10, stat: 'power' } },
      });
      const result = getBuffTooltipString(buff);
      expect(result.displayEnhancement).toBe(false);
    });

    it('is true for damage effect (sets displayEnhancement)', () => {
      const buff = makeBuff({
        beforeTechniqueEffects: [{ kind: 'damage', amount: { value: 100, stat: 'power' } }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.displayEnhancement).toBe(true);
    });
  });

  describe('onRoundStartEffects', () => {
    it('generates "At the start of each round" prefix for non-negate effect', () => {
      const buff = makeBuff({
        onRoundStartEffects: [{ kind: 'add', amount: { value: 1, stat: undefined } }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('At the start of each round');
      expect(result.tooltip).toContain('gain a stack');
    });

    it('generates "At the start the round" prefix for negate effect', () => {
      const buff = makeBuff({
        onRoundStartEffects: [{ kind: 'negate' }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('At the start the round');
      expect(result.tooltip).toContain('remove all stacks');
    });
  });

  describe('onCombatStartEffects', () => {
    it('generates "At the start of combat" prefix', () => {
      const buff = makeBuff({
        onCombatStartEffects: [{ kind: 'add', amount: { value: 2, stat: undefined } }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('At the start of combat');
      expect(result.tooltip).toContain('stacks');
    });

    it('generates "At the start of combat" prefix even for negate effect', () => {
      const buff = makeBuff({
        onCombatStartEffects: [{ kind: 'negate' }],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('At the start of combat');
      expect(result.tooltip).toContain('remove all stacks');
    });
  });

  describe('interceptBuffEffects', () => {
    it('generates "Each time you gain" text with buff name', () => {
      const innerBuff = makeBuff({ name: 'InnerBuff' });
      const buff = makeBuff({
        interceptBuffEffects: [
          {
            buff: 'InnerBuff',
            effects: [{ kind: 'add', amount: { value: 1, stat: undefined } }],
          },
        ],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('Each time you gain');
      expect(result.tooltip).toContain('InnerBuff');
    });

    it('includes "and negate it" when blockAmount is set', () => {
      const buff = makeBuff({
        interceptBuffEffects: [
          {
            buff: 'SomeBuff',
            effects: [{ kind: 'add', amount: { value: 1, stat: undefined } }],
            blockAmount: { value: 1, stat: undefined, eqn: 'incoming' },
          },
        ],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('and negate it');
    });
  });

  describe('initialState placeholders', () => {
    it('substitutes an evaluated initialState expression into the main tooltip', () => {
      const buff = makeBuff({
        initialState: { damageThreshold: 'power * 2' },
        tooltip: 'Triggers when you take <num>{damageThreshold}</num> damage.',
      });
      const result = getBuffTooltipString(buff);
      // Default entity power is 100, so the threshold resolves to 200.
      expect(result.tooltip).toContain('200');
      expect(result.tooltip).not.toContain('{damageThreshold}');
    });

    it('substitutes a live internalState value into the main tooltip', () => {
      const buff = makeBuff({
        internalState: { stored: 42 },
        tooltip: 'Holds <num>{stored}</num> charges.',
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('42');
      expect(result.tooltip).not.toContain('{stored}');
    });

    it('substitutes state placeholders inside stateTooltip', () => {
      const buff = makeBuff({
        initialState: { damageAccumulated: '0', damageThreshold: 'power * 3' },
        stateTooltip: '{damageAccumulated} / {damageThreshold} damage accumulated',
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('300');
      expect(result.tooltip).not.toContain('{damageThreshold}');
      expect(result.tooltip).not.toContain('{damageAccumulated}');
    });

    it('uses additional variables for state placeholders missing from live internalState', () => {
      const buff = makeBuff({
        additionalVariables: { healthRecoveries: 0, recoveryLimit: 3 },
        initialState: { healthRecoveries: '0', recoveryLimit: '3' },
        internalState: { healthRecoveries: 3 },
        stateTooltip: 'Recoveries used: {healthRecoveries} / {recoveryLimit}',
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('Recoveries used: 3 / 3');
      expect(result.tooltip).not.toContain('{recoveryLimit}');
    });
  });

  describe('techniqueAmplifierEffects', () => {
    it('generates amplifier text for damage', () => {
      const buff = makeBuff({
        techniqueAmplifierEffects: [
          {
            amplifier: { stat: undefined, value: 1.5 },
            appliesTo: ['damage'],
          },
        ],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('deal damage');
      expect(result.tooltip).toContain('amplify it by');
      expect(result.tooltip).toContain('50%');
    });

    it('generates combined amplifier text for multiple apply targets', () => {
      const buff = makeBuff({
        techniqueAmplifierEffects: [
          {
            amplifier: { stat: undefined, value: 1.2 },
            appliesTo: ['heal', 'barrier'],
          },
        ],
      });
      const result = getBuffTooltipString(buff);
      expect(result.tooltip).toContain('gain barrier or heal');
      expect(result.tooltip).toContain('20%');
    });
  });

  describe('enhancement scales artefactpower effects (issue #6642)', () => {
    // Formation buffs (e.g. Invocation Guardian) scale their damage/barrier off
    // artefactpower. Enhancement is folded into `power`, so without folding it
    // into artefactpower too the displayed value never moves when the technique
    // is enhanced. Default entity has artefactpower = 100.
    it('increases displayed artefactpower damage when the buff is enhanced', () => {
      const base = getBuffTooltipString(
        makeBuff({
          canStack: false,
          tooltip: 'Deals {technique.damage.amount} damage.',
          beforeTechniqueEffects: [
            { kind: 'damage', amount: { value: 0.3, stat: 'artefactpower' } },
          ],
        }),
      ).tooltip;
      const enhanced = getBuffTooltipString(
        makeBuff({
          canStack: false,
          enhancement: 15,
          tooltip: 'Deals {technique.damage.amount} damage.',
          beforeTechniqueEffects: [
            { kind: 'damage', amount: { value: 0.3, stat: 'artefactpower' } },
          ],
        }),
      ).tooltip;

      // 0.3 * 100 = 30, and with +15 enhancement 0.3 * 115 = 34.5 -> 34.
      expect(base).toContain('30');
      expect(enhanced).toContain('34');
      expect(enhanced).not.toBe(base);
    });

    it('leaves artefactpower damage unchanged at 0 enhancement', () => {
      const base = getBuffTooltipString(
        makeBuff({
          canStack: false,
          tooltip: 'Deals {technique.damage.amount} damage.',
          beforeTechniqueEffects: [
            { kind: 'damage', amount: { value: 0.3, stat: 'artefactpower' } },
          ],
        }),
      ).tooltip;
      const zero = getBuffTooltipString(
        makeBuff({
          canStack: false,
          enhancement: 0,
          tooltip: 'Deals {technique.damage.amount} damage.',
          beforeTechniqueEffects: [
            { kind: 'damage', amount: { value: 0.3, stat: 'artefactpower' } },
          ],
        }),
      ).tooltip;
      expect(zero).toBe(base);
    });
  });

  describe('eqn handling in tooltips (issues #9292 / #8939)', () => {
    // Tooltips now strip `eqn` by default; set `keepEqnForTooltip: true` to
    // opt back into the scaled runtime value. `intercepted` and other
    // runtime-only variables (issue #9292) collapse to 0 outside combat, so
    // the default strip keeps the per-use base visible.

    it('multiplies damage by an eqn when keepEqnForTooltip is set', () => {
      const buff = makeBuff({
        tooltip: 'After each technique deal {afterTechnique.[0].amount} damage.',
        afterTechniqueEffects: [
          {
            kind: 'damage',
            amount: { value: 1, stat: 'power', eqn: '2', keepEqnForTooltip: true },
          },
        ],
      });
      // Default entity power is 100; 1 * 100 * 2 = 200.
      expect(getBuffTooltipString(buff).tooltip).toContain('200');
    });

    it('multiplies damageSelf by an eqn when keepEqnForTooltip is set', () => {
      const buff = makeBuff({
        tooltip: 'After each technique lose {afterTechnique.[0].amount} health.',
        afterTechniqueEffects: [
          {
            kind: 'damageSelf',
            amount: { value: 1, stat: 'power', eqn: '2', keepEqnForTooltip: true },
          },
        ],
      });
      expect(getBuffTooltipString(buff).tooltip).toContain('200');
    });

    it('multiplies heal by an eqn when keepEqnForTooltip is set', () => {
      const buff = makeBuff({
        tooltip: 'After each technique heal for {afterTechnique.[0].amount}.',
        afterTechniqueEffects: [
          {
            kind: 'heal',
            amount: { value: 1, stat: 'power', eqn: '2', keepEqnForTooltip: true },
          },
        ],
      });
      expect(getBuffTooltipString(buff).tooltip).toContain('200');
    });

    it('multiplies barrier by an eqn when keepEqnForTooltip is set', () => {
      const buff = makeBuff({
        tooltip: 'After each technique gain {afterTechnique.[0].amount} barrier.',
        afterTechniqueEffects: [
          {
            kind: 'barrier',
            amount: { value: 1, stat: 'power', eqn: '2', keepEqnForTooltip: true },
          },
        ],
      });
      expect(getBuffTooltipString(buff).tooltip).toContain('200');
    });

    it('multiplies temporaryHealth by an eqn when keepEqnForTooltip is set', () => {
      const buff = makeBuff({
        tooltip: 'After each technique gain {afterTechnique.[0].amount} temporary health.',
        afterTechniqueEffects: [
          {
            kind: 'temporaryHealth',
            amount: { value: 1, stat: 'power', eqn: '2', keepEqnForTooltip: true },
          },
        ],
      });
      expect(getBuffTooltipString(buff).tooltip).toContain('200');
    });

    it('strips the eqn by default', () => {
      // The default-strip keeps `intercepted` (issue #9292) and other runtime-only
      // variables from collapsing tooltips to 0 outside combat.
      const buff = makeBuff({
        tooltip: 'After each technique gain {afterTechnique.[0].amount} stacks.',
        afterTechniqueEffects: [
          { kind: 'damage', amount: { value: 1, stat: 'power', eqn: '2' } },
        ],
      });
      // 1 * 100 = 100 (eqn stripped).
      expect(getBuffTooltipString(buff).tooltip).toContain('100');
      expect(getBuffTooltipString(buff).tooltip).not.toContain('200');
    });
  });

  describe('interceptBuffEffects "intercepted" eqn (#9292)', () => {
    // Tooltips now strip runtime-only eqn expressions (`intercepted`, etc.)
    // by default, so the per-use base renders without needing a per-amount flag.

    it('shows per-use base damage when the eqn is left in place', () => {
      const innerBuff = makeBuff({ name: 'InnerBuff' });
      const buff = makeBuff({
        tooltip: 'Each time you gain {buff} deal {damage.amount} damage.',
        interceptBuffEffects: [
          {
            buff: innerBuff,
            effects: [
              {
                kind: 'damage',
                amount: {
                  value: 0.5,
                  stat: 'power',
                  eqn: 'intercepted',
                },
              },
            ],
          },
        ],
      });
      const tooltip = getBuffTooltipString(buff).tooltip;
      expect(tooltip).toContain('50');
      expect(tooltip).not.toMatch(/deal\s*<span class="tooltip-num">0<\/span>\s*damage/);
    });

    it('shows per-use base damage for the live Thunder aspect', () => {
      const tooltip = getBuffTooltipString(thunderAspect).tooltip;
      expect(tooltip).toMatch(/deal\s*<span class="tooltip-num">3\.2<\/span>\s+damage/);
      expect(tooltip).not.toMatch(/deal\s*<span class="tooltip-num">0<\/span>\s+damage/);
    });
  });
});
