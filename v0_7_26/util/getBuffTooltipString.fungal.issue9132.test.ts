import { describe, expect, it } from 'vitest';
import { getBuffTooltipString } from './getBuffTooltipString';
import { fungalBlight } from '../data/techniques/blossom/2/fungalBlight';
import { fungalParasite } from '../data/techniques/blossom/3/fungalParasite';
import { fungalDeathbloom } from '../data/techniques/blossom/4/fungalDeathbloom';
import { fungalVinelash } from '../data/techniques/blossom/6/fungalVinelash';
import type { Buff } from '../types/buff';
import type { Technique } from '../types';

const innerBuff = (technique: Technique): Buff => {
  const effect = technique.effects[0];
  if (effect.kind !== 'buffSelf') {
    throw new Error(`Expected first effect to be buffSelf, got ${effect.kind}`);
  }
  return effect.buff;
};

const ZERO_DAMAGE = /(?<!\d)0<\/span> damage/;
const ZERO_BARRIER = /(?<!\d)0<\/span> barrier/;
const ZERO_HEAL = /(?<!\d)0<\/span> for every/;
const ZERO_DISRUPTION = /(?<!\d)0<\/span> <span class="tooltip-name">Disruption<\/span> damage/;

describe('Fungal self-buff tooltips do not show "0 damage" (#9132)', () => {
  it('Fungal Blight: damage amount renders the positive base value, not 0', () => {
    const tooltip = getBuffTooltipString(innerBuff(fungalBlight)).tooltip;
    expect(tooltip).not.toMatch(ZERO_DAMAGE);
  });

  it('Fungal Parasite: damage AND heal amounts render the positive base value, not 0', () => {
    const tooltip = getBuffTooltipString(innerBuff(fungalParasite)).tooltip;
    expect(tooltip).not.toMatch(ZERO_DAMAGE);
    expect(tooltip).not.toMatch(ZERO_HEAL);
  });

  it('Fungal Deathbloom: both disruption and plain damage render the positive base value, not 0', () => {
    const tooltip = getBuffTooltipString(innerBuff(fungalDeathbloom)).tooltip;
    expect(tooltip).not.toMatch(ZERO_DISRUPTION);
    expect(tooltip).not.toMatch(ZERO_DAMAGE);
  });

  it('Fungal Vinelash: damage AND barrier amounts render the positive base value, not 0', () => {
    const tooltip = getBuffTooltipString(innerBuff(fungalVinelash)).tooltip;
    expect(tooltip).not.toMatch(ZERO_DAMAGE);
    expect(tooltip).not.toMatch(ZERO_BARRIER);
  });
});
