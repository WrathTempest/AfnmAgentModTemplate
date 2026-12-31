import { describe, expect, it } from 'vitest';
import { getHerbFieldPreview } from './getHerbFieldPreview';
import { getCropByRef, createCropRef } from './getCropByRef';
import { LocationHerbFieldState, CropReference } from '../types/reduxState';

// A valid crop reference for a bodyForging herb (growthDays=70)
const lesserYuheRef: CropReference = {
  itemName: 'Lesser Yuhe Herb',
  realm: 'bodyForging',
};

const makeTile = (
  cropRef: CropReference | null,
  growthDays: number,
  storage?: Array<{ name: string; stacks: number }>,
  options?: { isValid?: boolean },
): NonNullable<LocationHerbFieldState['cropGrid']>[number] => ({
  x: 0,
  y: 0,
  crop: cropRef
    ? {
        cropRef,
        growthDays,
        infusionCount: 0,
        isValid: options?.isValid ?? true,
      }
    : undefined,
  device: storage
    ? { item: { name: 'Harvester', stacks: 1 }, daysSinceLastHarvest: 0, storage }
    : undefined,
});

// ---------------------------------------------------------------------------
// getCropByRef
// ---------------------------------------------------------------------------

describe('getCropByRef', () => {
  it('returns a crop for a known bodyForging herb', () => {
    const crop = getCropByRef(lesserYuheRef);
    expect(crop).toBeDefined();
    expect(crop?.item).toBe('Lesser Yuhe Herb');
  });

  it('returns undefined for unknown itemName', () => {
    const ref: CropReference = { itemName: 'Nonexistent Herb', realm: 'bodyForging' };
    expect(getCropByRef(ref)).toBeUndefined();
  });

  it('returns undefined for a realm with no crops (mundane)', () => {
    const ref: CropReference = { itemName: 'Lesser Yuhe Herb', realm: 'mundane' };
    expect(getCropByRef(ref)).toBeUndefined();
  });

  it('returns the growth days for the crop', () => {
    const crop = getCropByRef(lesserYuheRef);
    expect(crop?.growthDays).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// createCropRef
// ---------------------------------------------------------------------------

describe('createCropRef', () => {
  it('creates a CropReference from a Crop object', () => {
    const crop = getCropByRef(lesserYuheRef);
    if (!crop) throw new Error('crop not found in test data');

    const ref = createCropRef(crop, 'bodyForging');
    expect(ref.itemName).toBe(crop.item);
    expect(ref.realm).toBe('bodyForging');
  });

  it('round-trips through getCropByRef', () => {
    const original = getCropByRef(lesserYuheRef);
    if (!original) throw new Error('crop not found in test data');

    const ref = createCropRef(original, 'bodyForging');
    const retrieved = getCropByRef(ref);
    expect(retrieved).toEqual(original);
  });
});

// ---------------------------------------------------------------------------
// getHerbFieldPreview
// ---------------------------------------------------------------------------

describe('getHerbFieldPreview', () => {
  it('returns zeros for undefined herb field', () => {
    const result = getHerbFieldPreview(undefined);
    expect(result).toEqual({
      harvestableCount: 0,
      daysRemaining: 0,
      hasActiveCrops: false,
      storedItemCount: 0,
    });
  });

  it('returns zeros for empty cropGrid', () => {
    const result = getHerbFieldPreview({ cropGrid: [] });
    expect(result).toEqual({
      harvestableCount: 0,
      daysRemaining: 0,
      hasActiveCrops: false,
      storedItemCount: 0,
    });
  });

  it('returns zeros for herb field with no cropGrid property', () => {
    const result = getHerbFieldPreview({});
    expect(result).toEqual({
      harvestableCount: 0,
      daysRemaining: 0,
      hasActiveCrops: false,
      storedItemCount: 0,
    });
  });

  it('returns zeros for a grid of empty tiles', () => {
    const herbField: LocationHerbFieldState = {
      cropGrid: [makeTile(null, 0), makeTile(null, 0)],
    };
    const result = getHerbFieldPreview(herbField);
    expect(result.harvestableCount).toBe(0);
    expect(result.hasActiveCrops).toBe(false);
  });

  it('counts a fully-grown crop as harvestable', () => {
    const crop = getCropByRef(lesserYuheRef)!;
    const herbField: LocationHerbFieldState = {
      cropGrid: [makeTile(lesserYuheRef, crop.growthDays)],
    };
    const result = getHerbFieldPreview(herbField);
    expect(result.harvestableCount).toBe(1);
    expect(result.hasActiveCrops).toBe(true);
    expect(result.daysRemaining).toBe(0);
  });

  it('reports daysRemaining for a crop that is still growing', () => {
    const crop = getCropByRef(lesserYuheRef)!;
    const growthDays = 10;
    const herbField: LocationHerbFieldState = {
      cropGrid: [makeTile(lesserYuheRef, growthDays)],
    };
    const result = getHerbFieldPreview(herbField);
    expect(result.harvestableCount).toBe(0);
    expect(result.hasActiveCrops).toBe(true);
    expect(result.daysRemaining).toBe(crop.growthDays - growthDays);
  });

  it('counts multiple harvestable crops', () => {
    const crop = getCropByRef(lesserYuheRef)!;
    const herbField: LocationHerbFieldState = {
      cropGrid: [
        makeTile(lesserYuheRef, crop.growthDays),
        makeTile(lesserYuheRef, crop.growthDays),
        makeTile(lesserYuheRef, crop.growthDays),
      ],
    };
    const result = getHerbFieldPreview(herbField);
    expect(result.harvestableCount).toBe(3);
  });

  it('uses the next crop readiness across multiple growing crops', () => {
    const crop = getCropByRef(lesserYuheRef)!;
    const herbField: LocationHerbFieldState = {
      cropGrid: [
        makeTile(lesserYuheRef, 5), // daysRemaining = growthDays - 5
        makeTile(lesserYuheRef, 20), // daysRemaining = growthDays - 20 (sooner)
      ],
    };
    const result = getHerbFieldPreview(herbField);
    expect(result.daysRemaining).toBe(crop.growthDays - 20); // earliest of both
  });

  it('counts stored items from device storage', () => {
    const herbField: LocationHerbFieldState = {
      cropGrid: [
        makeTile(null, 0, [
          { name: 'Lesser Yuhe Herb', stacks: 3 },
          { name: 'Other', stacks: 2 },
        ]),
      ],
    };
    const result = getHerbFieldPreview(herbField);
    expect(result.storedItemCount).toBe(5);
  });

  it('sums stored items across multiple tiles', () => {
    const herbField: LocationHerbFieldState = {
      cropGrid: [
        makeTile(null, 0, [{ name: 'Herb', stacks: 2 }]),
        makeTile(null, 0, [{ name: 'Herb', stacks: 3 }]),
      ],
    };
    const result = getHerbFieldPreview(herbField);
    expect(result.storedItemCount).toBe(5);
  });

  it('mixes harvestable, growing, and stored in one result', () => {
    const crop = getCropByRef(lesserYuheRef)!;
    const herbField: LocationHerbFieldState = {
      cropGrid: [
        makeTile(lesserYuheRef, crop.growthDays), // harvestable
        makeTile(lesserYuheRef, 10), // still growing
        makeTile(null, 0, [{ name: 'Herb', stacks: 4 }]), // stored
      ],
    };
    const result = getHerbFieldPreview(herbField);
    expect(result.harvestableCount).toBe(1);
    expect(result.hasActiveCrops).toBe(true);
    expect(result.daysRemaining).toBe(crop.growthDays - 10);
    expect(result.storedItemCount).toBe(4);
  });

  // Regression for issue #7710. Spirit Herb Garden was rendering "0d left"
  // with no harvestable count. Cause: invalid crops (crops whose soil
  // dependency is gone, or whose crop reference no longer resolves) were
  // being counted as "active crops" but contributed nothing to
  // harvestableCount or daysRemaining, producing
  // (harvestableCount=0, hasActiveCrops=true, daysRemaining=0) and the UI
  // rendered "0 days". Invalid crops must not be surfaced as active.
  it('does not report active crops when every crop is invalid', () => {
    const herbField: LocationHerbFieldState = {
      cropGrid: [
        makeTile(lesserYuheRef, 0, undefined, { isValid: false }),
        makeTile(lesserYuheRef, 5, undefined, { isValid: false }),
      ],
    };
    const result = getHerbFieldPreview(herbField);
    expect(result.harvestableCount).toBe(0);
    expect(result.hasActiveCrops).toBe(false);
    expect(result.daysRemaining).toBe(0);
  });

  it('ignores invalid crops when computing daysRemaining alongside valid ones', () => {
    const crop = getCropByRef(lesserYuheRef)!;
    const herbField: LocationHerbFieldState = {
      cropGrid: [
        // valid crop, 20 days grown out of crop.growthDays, contributes to daysRemaining
        makeTile(lesserYuheRef, 20),
        // invalid crop, fully grown, must not contribute to daysRemaining
        makeTile(lesserYuheRef, crop.growthDays, undefined, { isValid: false }),
      ],
    };
    const result = getHerbFieldPreview(herbField);
    expect(result.hasActiveCrops).toBe(true);
    expect(result.daysRemaining).toBe(crop.growthDays - 20);
  });
});
