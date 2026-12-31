import { describe, expect, test } from 'vitest';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import {
  crimsonResonanceTalisman,
  crimsonResonanceTalismanPlus,
  crimsonResonanceTalismanS,
  crimsonResonanceTalismanUVI,
} from './crimsonResonanceTalisman';

// Regression for issue #7373: the Crimson Resonance Talisman tooltips used the
// `{intercept.buffSelf.amount}` placeholder, which renders through
// `calculateActualNumber`. The intercept listener fires once with `intercepted`
// = the stacks being applied at runtime, so its scaling is `value * intercepted`.
// During tooltip rendering the `intercepted` variable is not in scope, so the
// equation evaluated to `0` and the tooltip read "gain 0 stacks times as many
// Clouds". Each variant must surface its own authored value, not zero.
//
// `insertNumericPlaceholders` wraps the substituted number in a <span
// class="tooltip-num">N</span>, so the broken "0" in the Cloud-per-Blood-
// Corruption clause shows up as <span class="tooltip-num">0</span> sitting
// between "gain" and "stacks times as many Clouds".
describe('Crimson Resonance Talisman tooltip (issue #7373)', () => {
  test('Plus variant does not show 0 stacks-times as many Clouds', () => {
    const buff = crimsonResonanceTalismanPlus.buffs[0].buff;
    const result = getBuffTooltipString(buff);
    expect(result.tooltip).not.toMatch(/gain[^.]*tooltip-num">0<\/span>\s+stacks?\s+times as many/);
    expect(result.tooltip).toContain('times as many');
    expect(result.tooltip).toContain('Clouds');
  });

  test('S variant does not show 0 stacks-times as many Clouds', () => {
    const buff = crimsonResonanceTalismanS.buffs[0].buff;
    const result = getBuffTooltipString(buff);
    expect(result.tooltip).not.toMatch(/gain[^.]*tooltip-num">0<\/span>\s+stacks?\s+times as many/);
    expect(result.tooltip).toContain('times as many');
    expect(result.tooltip).toContain('Clouds');
  });

  test('U (VI) variant does not show 0 stacks-times as many Clouds', () => {
    const buff = crimsonResonanceTalismanUVI.buffs[0].buff;
    const result = getBuffTooltipString(buff);
    expect(result.tooltip).not.toMatch(/gain[^.]*tooltip-num">0<\/span>\s+stacks?\s+times as many/);
    expect(result.tooltip).toContain('times as many');
    expect(result.tooltip).toContain('Clouds');
  });

  test('base variant still says "equal amount" (uses no intercept placeholder)', () => {
    const buff = crimsonResonanceTalisman.buffs[0].buff;
    const result = getBuffTooltipString(buff);
    expect(result.tooltip).toContain('equal amount');
    expect(result.tooltip).toContain('Clouds');
  });
});
