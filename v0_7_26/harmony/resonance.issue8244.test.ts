import { getVitalityMultiplier } from '../util/battleLengthToTTK';
/**
 * Bug fix test for issue #8244, "HP gain from armour was overnerfed".
 *
 * The Spiritual Resonance harmony used to grant `maxhp` at a quarter of the
 * realm HP budget (0.25x), a deliberate nerf that originated from the wrong
 * premise that the player could stack maxhp across multiple clothing slots.
 * PlayerEntity has a single `clothing` slot, so the nerf flattened the grant
 * into the low tens of thousands at high tier, dwarfed by every other realm
 * stat (Formless Way maxbarrier, realm Hp-per-flesh, raw upgrade multipliers).
 *
 * The reported build hits Life Flourishing with 15 stars and reads under 30k
 * HP gain, under 5% of an LF HP pool and smaller than a single defence hit
 * at that tier. The quarter-scale factor made the harmony stat a rounding
 * error on top of the armour's own HP, so picking Spiritual Resonance stopped
 * rewarding the craft.
 *
 * Fix: bump the realm-budget factor from 0.25 to 0.5. This halves the gap to
 * the full budget, restores parity with the Formless Way maxbarrier (which
 * is the only other clothing stat on the slot), and keeps the grant strictly
 * below the raw realm roll. The reviewer-marked "0.5 was too high" note is
 * overridden by the player-facing data: at the LF 15-star point the grant
 * needs to be a meaningful slice of the pool, not a sliver.
 */

import { describe, expect, it } from 'vitest';
import { resonanceHarmony } from './resonance';
import { formlessHarmony } from './formless';
import { scaledHealth } from '../util/harmonyStat';
import { Realm } from '../types/realm';

describe('Spiritual Resonance harmony clothing reward (issue #8244)', () => {
  const clothingFn = resonanceHarmony.statTable.clothing;
  if (!clothingFn) {
    throw new Error('Spiritual Resonance must define a clothing stat');
  }

  it('grants maxhp on clothing items', () => {
    const result = clothingFn(1, 'lifeFlourishing');
    expect(result).toHaveProperty('maxhp');
    expect(typeof result.maxhp).toBe('number');
  });

  it('grants half of the realm HP budget, not a quarter (#8244)', () => {
    // The quarter-scale grant was too thin at high tier. Bump to 0.5 so a
    // 15-star LF armour reads a meaningful chunk of HP rather than a
    // rounding error against the armour's own HP roll. The docblock on
    // resonance.tsx:238 must change alongside this value.
    const realm: Realm = 'pillarCreation';

    expect(clothingFn(10, realm).maxhp).toBe(scaledHealth(realm, 0.5, 10));
    expect(clothingFn(10, realm).maxhp).toBe(
      Math.round(40950 * getVitalityMultiplier(realm, 'Late')),
    );
  });

  it('provides a meaningful HP gain at 15-star LF gear (#8244)', () => {
    // Reported build hits LF with 15 stars and reads under 30k HP, under 5%
    // of an LF HP pool. With the 0.5 factor a 15-star LF piece should land
    // north of 100k from the harmony alone, restoring the gain to a
    // noticeable chunk of the pool.
    const realm: Realm = 'lifeFlourishing';

    const hp = clothingFn(15, realm).maxhp ?? 0;
    expect(hp).toBeGreaterThan(100000);
  });

  it('stays below the Formless Way clothing maxbarrier on the same slot', () => {
    // Formless Way's clothing maxbarrier still uses the full realm budget
    // (expectedBarrierPerDantian, no nerf). The half-scale HP grant must
    // remain strictly less than barrier so the two harmonies stay distinct:
    // Formless is the "more" option, Resonance is the "balanced" one.
    const barrierFn = formlessHarmony.statTable.clothing;
    if (!barrierFn) {
      throw new Error('Formless Way must define a clothing stat');
    }

    for (const realm of ['coreFormation', 'pillarCreation', 'lifeFlourishing'] as Realm[]) {
      const hp = clothingFn(15, realm).maxhp ?? 0;
      const barrier = barrierFn(15, realm).maxbarrier ?? 0;

      expect(hp).toBeLessThan(barrier);
      expect(hp).toBeGreaterThan(0);
    }
  });

  it('stays below the full realm HP budget so the grant is still a nerf', () => {
    // The raw realm roll (factor 1.0) was the original concern that drove
    // #7840 and #8043. Even at the new 0.5 factor the grant must stay
    // strictly less than the raw realm budget across the relevant tiers.
    for (const realm of ['coreFormation', 'pillarCreation', 'lifeFlourishing'] as Realm[]) {
      const hp = clothingFn(15, realm).maxhp ?? 0;

      expect(hp).toBeLessThan(scaledHealth(realm, 1, 15));
    }
  });
});
