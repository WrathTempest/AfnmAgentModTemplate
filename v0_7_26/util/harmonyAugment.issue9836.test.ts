import { describe, expect, it } from 'vitest';
import { filterEffectiveHarmonies, shouldStampCraftedHarmony } from './harmonyAugment';
import { getFullItem } from './getFullItem';
import { speedHarvestersS } from '../data/items/device/speedHarvester';
import { oreExtractorMapS } from '../data/items/oreExtractor/oreExtractors';
import { RecipeHarmonyType } from '../types';

// Issue #9836: a device crafted under a non-formless harmony kept no quality-tier bonus.
describe('device quality tiers survive a non-formless harmony pick (#9836)', () => {
  const picked: RecipeHarmonyType = 'forge';

  it('stamps the crafted harmony on a device whatever the player picked', () => {
    expect(shouldStampCraftedHarmony(speedHarvestersS.coreFormation, picked)).toBe(true);
    expect(shouldStampCraftedHarmony(oreExtractorMapS.coreFormation, picked)).toBe(true);
  });

  it('only offers Formless Way when every harmony maps the same scaling', () => {
    expect(filterEffectiveHarmonies(speedHarvestersS.coreFormation, [picked, 'formless'])).toEqual([
      'formless',
    ]);
  });

  it('scales a device boostAmount by +5% per tier under a non-formless harmony', () => {
    const base = speedHarvestersS.coreFormation;
    const quality = 3;
    const full = getFullItem({ name: base.name, harmonyAugment: { type: picked, quality } });
    if (full.kind !== 'device') {
      throw new Error('expected a device');
    }

    const baseBoost = base.deviceEffects.find((e) => e.type === 'growthBoost')?.boostAmount ?? 0;
    const fullBoost = full.deviceEffects.find((e) => e.type === 'growthBoost')?.boostAmount ?? 0;
    expect(fullBoost).toBeCloseTo(Math.round(baseBoost * (1 + 0.05 * quality) * 1000) / 1000, 5);

    const baseInterval = base.deviceEffects.find((e) => e.type === 'harvester')?.harvestInterval;
    const fullInterval = full.deviceEffects.find((e) => e.type === 'harvester')?.harvestInterval;
    expect(fullInterval).toBe(baseInterval);
  });

  it('scales an ore extractor extractionSpeed by +5% per tier under a non-formless harmony', () => {
    const base = oreExtractorMapS.coreFormation;
    const quality = 4;
    const full = getFullItem({ name: base.name, harmonyAugment: { type: picked, quality } });
    if (full.kind !== 'ore_extractor') {
      throw new Error('expected an ore_extractor');
    }
    expect(full.extractionSpeed).toBeCloseTo(
      Math.round(base.extractionSpeed * (1 + 0.05 * quality) * 100) / 100,
      5,
    );
  });
});
