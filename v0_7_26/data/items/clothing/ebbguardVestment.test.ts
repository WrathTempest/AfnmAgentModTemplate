import { describe, expect, it } from 'vitest';
import { expandTooltipTags } from '../../../components/tooltip/tooltipTagExpander';
import { ebbguardVestmentS } from './ebbguardVestment';
import { getRawTemplate } from '../../../util/translation';

const asString = (value: unknown): string => {
  if (value === undefined || value === null) {
    throw new Error('Expected tooltip to be defined');
  }
  return getRawTemplate(value as never);
};

const findBuff = (name: string) => {
  const vestmentBuff = ebbguardVestmentS.buffs?.[0]?.buff;
  if (!vestmentBuff) throw new Error('Ebbguard Vestment S has no buff');
  const found = vestmentBuff.beforeTechniqueEffects?.find((effect) => {
    const ref = effect as { buff?: { name?: string } };
    return ref.buff?.name === name;
  });
  if (!found) throw new Error(`Buff ${name} not found on Ebbguard Vestment S`);
  return (found as { buff: { name: string; tooltip: unknown } }).buff;
};

describe('Ebbguard percentage tooltip formatting (#7938)', () => {
  it('renders the entire "65%" inside the tooltip-num span so the % is colored', () => {
    const vestmentBuff = ebbguardVestmentS.buffs?.[0]?.buff;
    expect(vestmentBuff).toBeDefined();

    const tooltip = asString(vestmentBuff!.tooltip);
    const expanded = expandTooltipTags(tooltip);

    // The bug: <num>65</num>% leaves the % outside the span, so it renders uncolored.
    // The fix: any % following a <num> tag must be inside that span so the % is colored too.
    expect(expanded).not.toContain('</span>%');
    expect(expanded).toContain('<span class="tooltip-num">65%</span>');
  });

  it('renders the empowerment buff "65%" entirely inside the tooltip-num span', () => {
    const empowerment = findBuff('Ebbguard Empowerment');
    const expanded = expandTooltipTags(asString(empowerment.tooltip));

    expect(expanded).not.toContain('</span>%');
    expect(expanded).toContain('<span class="tooltip-num">65%</span>');
  });

  it('renders the shielding buff "65%" entirely inside the tooltip-num span', () => {
    const shielding = findBuff('Ebbguard Shielding');
    const expanded = expandTooltipTags(asString(shielding.tooltip));

    expect(expanded).not.toContain('</span>%');
    expect(expanded).toContain('<span class="tooltip-num">65%</span>');
  });
});
