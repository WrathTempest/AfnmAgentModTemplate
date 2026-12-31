import { getVitalityMultiplier } from '../util/battleLengthToTTK';
/**
 * Balance test for the Spiritual Resonance harmony's clothing maxhp grant.
 *
 * #7840 scaled the grant to a tenth of the realm HP budget on the premise that
 * "6 stacked clothing items" could dump 500k+ HP on the player. That premise is
 * wrong: PlayerEntity has a single `clothing` slot (see types/entity.ts), unlike
 * `talismans` and `artefacts` which are arrays. The tenth-scale left the grant
 * at +8,190 Max Health for a Pillar Creation item at quality tier 10, an order
 * of magnitude behind the Formless Way's +81,900 Max Barrier on the same slot
 * off the same realm budget unit (#8043).
 *
 * #8043 bumped the grant to a quarter of the realm budget; playtest on #8244
 * showed that quarter-scale read under 5% of an LF HP pool at 15 stars, so the
 * grant was relaxed back to half the realm budget. Pillar Creation quality 10
 * now reads +40,950 Max Health, double the quarter-scale nerf while still
 * strictly below the Formless Way's +81,900 Max Barrier on the same slot.
 */

import { describe, expect, it } from 'vitest';
import { resonanceHarmony } from './resonance';
import { formlessHarmony } from './formless';
import { scaledHealth } from '../util/harmonyStat';
import { Realm } from '../types/realm';

describe('Spiritual Resonance harmony clothing reward', () => {
  const clothingFn = resonanceHarmony.statTable.clothing;
  if (!clothingFn) {
    throw new Error('Spiritual Resonance must define a clothing stat');
  }

  it('grants maxhp on clothing items', () => {
    const result = clothingFn(1, 'lifeFlourishing');
    expect(result).toHaveProperty('maxhp');
    expect(typeof result.maxhp).toBe('number');
  });

  it('grants half of the realm HP budget, not a tenth (#8043, #8244)', () => {
    // The screenshot on #8043 is a Pillar Creation clothing item at quality
    // tier 10. The tenth-scale grant read +8,190 Max Health; the quarter-scale
    // read +20,475; half of the realm budget reads +40,950. Locked in here so
    // the value cannot silently regress against the raw realm roll.
    const realm: Realm = 'pillarCreation';

    expect(clothingFn(10, realm).maxhp).toBe(scaledHealth(realm, 0.5, 10));
    expect(clothingFn(10, realm).maxhp).toBe(
      Math.round(40950 * getVitalityMultiplier(realm, 'Late')),
    );
  });

  it('is a deliberate nerf against the Formless Way clothing barrier (#8043)', () => {
    // Max Health and Max Barrier share the same realm budget unit
    // (expectedHpPerFlesh and expectedBarrierPerDantian are both 1000), and
    // both harmonies grant their stat on the same single clothing slot. The
    // 0.5 factor fixes the HP grant at half of the Formless Way's full
    // barrier budget. It should sit below the barrier across all relevant
    // realms so the nerf is consistent, and stay above zero so it isn't a
    // rounding error.
    const barrierFn = formlessHarmony.statTable.clothing;
    if (!barrierFn) {
      throw new Error('Formless Way must define a clothing stat');
    }

    for (const realm of ['coreFormation', 'pillarCreation', 'lifeFlourishing'] as Realm[]) {
      const hp = clothingFn(10, realm).maxhp ?? 0;
      const barrier = barrierFn(10, realm).maxbarrier ?? 0;

      expect(hp).toBeLessThan(barrier);
      expect(hp).toBeGreaterThan(0);
    }
  });

  it('stays below the full realm HP budget so the grant is still a nerf', () => {
    for (const realm of ['coreFormation', 'pillarCreation', 'lifeFlourishing'] as Realm[]) {
      const hp = clothingFn(10, realm).maxhp ?? 0;

      expect(hp).toBeLessThan(scaledHealth(realm, 1, 10));
    }
  });
});
