import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { alchemicSynergyTalismanS } from './alchemicSynergyTalisman';

// Reproduction for issue #8145: the Enhancing Echo harmony on the Alchemic
// Synergy Talisman S used `harmonyStatUpgrade('pillReplication', ...)`, which
// multiplies the tagged value by 1.2 every 4 quality stars. The talisman's base
// Pill Replication is 2, so the harmony produced 2.4 at quality 4 and 2.88 at
// quality 8. Pill Replication is a whole-number count ("Each point of Pill
// Replication returns a Pill used in combat back to your Spatial Ring after
// battle"), so consumers floor it and the harmony granted nothing at all while
// the recipe screen advertised "Increase Pill Replication by 20%".
// Same bug class as Formation Part Recovery in #8015: the harmony must add a
// whole-number step instead. Threshold is 4 (per-4★), matching the #8015 fix on
// Formation Part Recovery for a base-2 stat.
describe('Alchemic Synergy Talisman S Enhancing Echo harmony on Pill Replication (#8145)', () => {
  const baseItem = alchemicSynergyTalismanS;

  const pillReplicationOf = (item: typeof alchemicSynergyTalismanS): number | undefined =>
    item.buffs[0].buff.stats?.pillReplication?.value;

  it('enhancing echo yields a whole-number Pill Replication at quality 4 (1 threshold)', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'enhancingEcho', quality: 4 };
    applyHarmonyAugment(augmented);

    // Base 2 + 1 whole-number step at the 4 star threshold = 3 (was 2.4).
    expect(pillReplicationOf(augmented)).toBe(3);
  });

  it('enhancing echo yields a whole-number Pill Replication at quality 8 (2 thresholds)', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'enhancingEcho', quality: 8 };
    applyHarmonyAugment(augmented);

    // Base 2 + 2 whole-number steps at the 4 star threshold = 4 (was 2 * 1.44 = 2.88).
    expect(pillReplicationOf(augmented)).toBe(4);
  });

  it('enhancing echo stays whole-number at quality 12 (3 thresholds)', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'enhancingEcho', quality: 12 };
    applyHarmonyAugment(augmented);

    // floor(12 / 4) = 3 triggers, so 2 + 3 = 5.
    expect(pillReplicationOf(augmented)).toBe(5);
  });

  it('enhancing echo grants nothing below the first threshold', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'enhancingEcho', quality: 3 };
    applyHarmonyAugment(augmented);

    expect(pillReplicationOf(augmented)).toBe(2);
  });

});
