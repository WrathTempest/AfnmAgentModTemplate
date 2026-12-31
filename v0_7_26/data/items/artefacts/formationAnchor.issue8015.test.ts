import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { formationAnchorPCSublime } from './formationAnchor';

// Reproduction for issue #8015: the alchemical harmony on Tempered Formation
// Core Anchor S used `harmonyStatUpgrade('stats_formationPartRecovery', ...)`,
// which scales a stored whole-number stat by a 20% multiplier per 4 stars. The
// base value on the Sublime item is 2, so at quality 4 the augmented result is
// 2 * 1.2 = 2.4 and at quality 8 it is 2 * 1.44 = 2.88, fractional values for
// a stat that every other source (Inscription Mastery Gem, formationRecovery
// enchant, the base 1/2 spawn values) increases in whole-number steps. Per
// Lyeeedar's comment the alchemical harmony must instead use a whole-number
// step balanced with those other sources.
describe('Tempered Formation Core Anchor S alchemical harmony on Formation Part Recovery (#8015)', () => {
  const baseItem = formationAnchorPCSublime;

  it('alchemical harmony yields a whole-number formationPartRecovery at quality 4 (1 threshold)', () => {
    const previewQuality = 4;

    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'alchemical', quality: previewQuality };
    applyHarmonyAugment(augmented);

    // Base 2 + 1 whole-number step at the 4 star threshold = 3 (was 2.4).
    expect(augmented.combatStats?.formationPartRecovery).toBe(3);
  });

  it('alchemical harmony stays whole-number at quality 8 (2 thresholds)', () => {
    const previewQuality = 8;

    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'alchemical', quality: previewQuality };
    applyHarmonyAugment(augmented);

    // Base 2 + 2 whole-number steps at the 4 star threshold = 4 (was 2 * 1.44 = 2.88).
    expect(augmented.combatStats?.formationPartRecovery).toBe(4);
  });

});
