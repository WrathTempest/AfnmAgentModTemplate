import { describe, expect, it } from 'vitest';

import { rarities } from '../../../types/rarity';
import { Technique } from '../../../types/technique';
import { immortalAmplification } from '../blood/2/immortalAmplification';
import { internalFocus } from '../blood/4/internalFocus';
import { aggressiveAdvance } from '../fist/2/aggressiveAdvance';
import { turtleInfusion } from '../fist/4/turtleInfusion';
import { baihuStance } from '../fist/5/baihuStance';
import { evasiveStrike } from '../fist/6/evasiveStrike';
import { armourUp } from '../weapon/2/armourUp';
import { livingMetalShell } from '../weapon/5/livingMetalShell';
import { linkCombo } from '../none/starObservers/rank2/linkCombo';
import { franticFortification } from '../none/starObservers/rank3/franticFortification';

// Protection is a flat stat: the displayed mastery line must not imply a
// percentage. The DR it produces is derived via sqrt scaling downstream
// (see calculateProtectionDR), never a direct "X% reduction".
const expectProtectionTooltipIsFlat = (technique: Technique, key: string) => {
  const map = technique.upgradeMasteries?.[key];
  expect(map, `${technique.name}: missing upgradeMasteries.${key}`).toBeDefined();

  for (const rarity of rarities) {
    const mastery = map?.[rarity];
    if (!mastery || mastery.kind !== 'upgrade') {
      continue;
    }

    const tooltip = mastery.tooltip;
    if (typeof tooltip !== 'string') {
      continue;
    }

    expect(
      tooltip.includes('%'),
      `${technique.name} (${rarity} ${key}): mastery tooltip "${tooltip}" still uses %`,
    ).toBe(false);
  }
};

describe('protection mastery tooltips are flat, not percentages', () => {
  it('immortalAmplification protection mastery has no %', () => {
    expectProtectionTooltipIsFlat(immortalAmplification, 'protection');
  });

  it('internalFocus protection mastery has no %', () => {
    expectProtectionTooltipIsFlat(internalFocus, 'protection');
  });

  it('aggressiveAdvance protection mastery has no %', () => {
    expectProtectionTooltipIsFlat(aggressiveAdvance, 'protection');
  });

  it('baihuStance protection mastery has no %', () => {
    expectProtectionTooltipIsFlat(baihuStance, 'protection');
  });

  it('evasiveStrike protection mastery has no %', () => {
    expectProtectionTooltipIsFlat(evasiveStrike, 'protection');
  });

  it('turtleInfusion protectionBuff mastery has no %', () => {
    expectProtectionTooltipIsFlat(turtleInfusion, 'protectionBuff');
  });

  it('armourUp protectionBuff mastery has no %', () => {
    expectProtectionTooltipIsFlat(armourUp, 'protectionBuff');
  });

  it('livingMetalShell protection cap mastery has no %', () => {
    expectProtectionTooltipIsFlat(livingMetalShell, 'protection');
  });

  it('linkCombo protection gained mastery has no %', () => {
    expectProtectionTooltipIsFlat(linkCombo, 'protection');
  });

  it('franticFortification protection gained mastery has no %', () => {
    expectProtectionTooltipIsFlat(franticFortification, 'protection');
  });
});

