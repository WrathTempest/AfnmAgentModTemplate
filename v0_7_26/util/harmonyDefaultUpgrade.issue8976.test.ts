import { describe, expect, it } from 'vitest';
import { getDefaultHarmonyUpgrades } from './harmonyAugment';
import { t } from './translation';

/**
 * Regression test for issue #8976: the harmony-select preview showed
 * "Increase this harmony's bonus by {change}%", the literal placeholder
 * leaked through to the player because `getDefaultHarmonyUpgrades` wrapped
 * the tooltip template in `tr(...)` without binding the `{change}` variable.
 *
 * `t(tooltip)` is the production render path used by the card (see
 * HarmonySelectDialog.tsx -> `parseTooltipLine(t(e.tooltip))`). If the
 * rendered string still contains `{change}`, the player will see the literal
 * placeholder exactly as the original bug report described.
 */
describe('getDefaultHarmonyUpgrades renders the {change} placeholder (issue #8976)', () => {
  it('substitutes the actual change value for non-reducing harmony stats', () => {
    // Inscription on clothing grants `barrierMitigation`, which is not a cost
    // stat, so `getDefaultHarmonyUpgrades` takes the `{change}` branch.
    const upgrades = getDefaultHarmonyUpgrades('clothing', 'inscription');
    expect(upgrades).toHaveLength(1);
    const tooltip = upgrades[0].tooltip;
    expect(tooltip).toBeDefined();

    const rendered = t(tooltip!);

    // The bug: the literal "{change}" placeholder leaked through.
    expect(rendered).not.toContain('{change}');
    // The intended output: the actual percent value lands in the string.
    expect(rendered).toContain('5%');
    // The sentence itself still reads as the design intended.
    expect(rendered).toContain("Increase this harmony's bonus by");
  });
});
