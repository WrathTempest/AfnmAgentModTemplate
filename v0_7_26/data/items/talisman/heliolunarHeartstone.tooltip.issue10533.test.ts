// Heliolunar Heartstone tiered tooltip wording (issue #10533).
import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import {
  heliolunarHeartstone,
  heliolunarHeartstonePlus,
  heliolunarHeartstoneS,
  heliolunarHeartstoneUV,
} from './heliolunarHeartstone';

const tooltipFor = (talisman: typeof heliolunarHeartstone) => {
  const buff = talisman.buffs[0].buff;
  return getBuffTooltipString(buff).tooltip;
};

describe('Heliolunar Heartstone tiered tooltip wording (issue #10533)', () => {
  it('renders the normal tier self-damage as a percentage', () => {
    const tooltip = tooltipFor(heliolunarHeartstone);
    expect(tooltip).toMatch(/<span class="tooltip-num">15%<\/span>/);
  });

  it('renders the perfect tier self-damage as a percentage', () => {
    const tooltip = tooltipFor(heliolunarHeartstonePlus);
    expect(tooltip).toMatch(/<span class="tooltip-num">15%<\/span>/);
  });

  it('renders the sublime tier self-damage as a percentage, not as a flat value', () => {
    const tooltip = tooltipFor(heliolunarHeartstoneS);
    expect(tooltip).toMatch(/<span class="tooltip-num">15%<\/span>/);
    expect(tooltip).not.toMatch(/<span class="tooltip-num">150<\/span>/);
  });

  it('renders the universe tier self-damage as a percentage, not as a flat value', () => {
    const tooltip = tooltipFor(heliolunarHeartstoneUV);
    expect(tooltip).toMatch(/<span class="tooltip-num">15%<\/span>/);
    expect(tooltip).not.toMatch(/<span class="tooltip-num">150<\/span>/);
  });

  it('reflects the forge harmony-modified percentage on the Moonlight line of the sublime tier', () => {
    // The forge harmony targets moonHealth only; the Sunlight line stays at
    // the authored 15%. At quality 4 (one threshold crossing) the Moonlight
    // cost falls from 15% to 12%, so the rendered tooltip must move with the
    // harmony upgrade rather than freezing the authored 15%.
    const augmented = cloneDeep(heliolunarHeartstoneS);
    augmented.harmonyAugment = { type: 'forge', quality: 4 };
    applyHarmonyAugment(augmented);

    const tooltip = getBuffTooltipString(augmented.buffs[0].buff).tooltip;
    const [, moonlightLine, sunlightLine] = tooltip.split('<br />');
    expect(moonlightLine).toMatch(/<span class="tooltip-num">12%<\/span>/);
    expect(sunlightLine).toMatch(/<span class="tooltip-num">15%<\/span>/);
  });

  it('reflects the inscription harmony-modified percentage on the Sunlight line of the universe tier', () => {
    // The inscription harmony targets sunHealth only; the Moonlight line
    // stays at the authored 15%. The universe tier inherits the S tier's
    // upgradeHarmonies, so at quality 8 (two threshold crossings) the
    // Sunlight cost falls from 15% to 9.6%, rounded to 10% by the percent
    // placeholder.
    const augmented = cloneDeep(heliolunarHeartstoneUV);
    augmented.harmonyAugment = { type: 'inscription', quality: 8 };
    applyHarmonyAugment(augmented);

    const tooltip = getBuffTooltipString(augmented.buffs[0].buff).tooltip;
    const [, moonlightLine, sunlightLine] = tooltip.split('<br />');
    expect(moonlightLine).toMatch(/<span class="tooltip-num">15%<\/span>/);
    expect(sunlightLine).toMatch(/<span class="tooltip-num">10%<\/span>/);
  });
});
