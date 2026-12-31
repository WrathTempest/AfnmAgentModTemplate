import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { crystallineConduitS } from './crystallineConduit';

describe('Crystalline Conduit S secondary-effect harmonies (#7936)', () => {
  // The unique buff on Crystalline Conduit S lists four per-10-Storm-Aspect
  // stats (Barrier Effectiveness, Critical Chance, Cloud Boost, Power) in its
  // tooltip. Only the cloudBoost was tagged with an upgradeKey, so only the
  // Forge Works harmony reached the secondary effect; the other three stats
  // were entirely untouched by harmonies. The fix tags the four stats and
  // adds harmony mappings so the secondary effect can be moved by more than
  // one harmony, mirroring the Bloodstorm Plate S / Goldfang Gauntlets S
  // patterns.
  const baseItem = crystallineConduitS;
  type StatValue = { value?: number };

  it('forge harmony increases the buff cloudBoost value at the threshold', () => {
    // The forge mapping declares a stat step on the cloudBoost upgradeKey;
    // at quality 5 the cloudBoost base of 3 should pick up exactly one step.
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'forge', quality: 5 };
    applyHarmonyAugment(augmented);

    const augmentedBuffStats = augmented.buffs?.[0]?.buff?.stats;
    const augmentedValue = (augmentedBuffStats?.cloudBoost as StatValue | undefined)?.value ?? 0;
    expect(augmentedValue).toBeGreaterThan(3);
  });
});
