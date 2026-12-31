import { describe, expect, it } from 'vitest';
import { simulateHerbField } from './simulateHerbField';
import { LocationHerbFieldState, CropReference } from '../types/reduxState';
import { spiritHarvesters } from '../data/items/device/spiritHarvester';

type CropGrid = NonNullable<LocationHerbFieldState['cropGrid']>;
type GridCell = CropGrid[number];

// Lacquer Root has no soil cost, so we can place a single tile with isValid=true
// without needing a vita producer. growthDays=70, yield=1.
const lacquerRootRef: CropReference = {
  itemName: 'Lacquer Root',
  realm: 'bodyForging',
};

const makeCropTile = (
  x: number,
  y: number,
  cropRef: CropReference,
  growthDays: number,
  options: { growthBoost?: number; yieldBoost?: number; isValid?: boolean } = {},
): GridCell => ({
  x,
  y,
  crop: {
    cropRef,
    growthDays,
    infusionCount: 0,
    isValid: options.isValid ?? true,
    growthBoost: options.growthBoost ?? 0,
    yieldBoost: options.yieldBoost ?? 0,
  },
});

const makeHarvesterTile = (
  x: number,
  y: number,
  daysSinceLastHarvest = 0,
  storage: Array<{ name: string; stacks: number }> = [],
): GridCell => ({
  x,
  y,
  crop: undefined,
  device: {
    item: { name: spiritHarvesters.bodyForging.name, stacks: 1 },
    daysSinceLastHarvest,
    storage,
  },
});

describe('simulateHerbField', () => {
  it('counts each crop crossing maturity once, including regrowth after automatic harvest', () => {
    const grown: string[] = [];
    const grid = [makeCropTile(0, 0, lacquerRootRef, 69), makeHarvesterTile(1, 0, 27)];
    simulateHerbField(grid, 80, name => grown.push(name));
    expect(grown).toEqual(['Lacquer Root', 'Lacquer Root']);
  });

  it('returns the same grid when simulating zero days', () => {
    const grid: CropGrid = [makeCropTile(0, 0, lacquerRootRef, 5)];
    const result = simulateHerbField(grid, 0);
    expect(result[0].crop?.growthDays).toBe(5);
  });

  it('advances crop growth by one day per simulated day when no harvester is present', () => {
    const grid: CropGrid = [makeCropTile(0, 0, lacquerRootRef, 10)];
    const result = simulateHerbField(grid, 5);
    expect(result[0].crop?.growthDays).toBe(15);
  });

  it('does not advance growth on invalid crops', () => {
    const grid: CropGrid = [makeCropTile(0, 0, lacquerRootRef, 10, { isValid: false })];
    const result = simulateHerbField(grid, 5);
    expect(result[0].crop?.growthDays).toBe(10);
  });

  it('applies growthBoost when advancing growth', () => {
    const grid: CropGrid = [makeCropTile(0, 0, lacquerRootRef, 0, { growthBoost: 0.5 })];
    const result = simulateHerbField(grid, 10);
    // 10 days * 1.5 growth rate = 15
    expect(result[0].crop?.growthDays).toBe(15);
  });

  it('does not mutate the input grid', () => {
    const grid: CropGrid = [makeCropTile(0, 0, lacquerRootRef, 10)];
    const snapshot = JSON.parse(JSON.stringify(grid));
    simulateHerbField(grid, 30);
    expect(grid).toEqual(snapshot);
  });

  it('moves a mature crop into the adjacent harvester storage when its interval triggers', () => {
    // Spirit Harvester (I) has harvestInterval = 28.
    // Lacquer Root has growthDays=70, yield=1.
    // Start with the crop already mature and the harvester one tick from firing.
    const grid: CropGrid = [
      makeCropTile(0, 0, lacquerRootRef, 70),
      makeHarvesterTile(1, 0, 27),
    ];
    const result = simulateHerbField(grid, 1);

    const cropTile = result.find((t) => t.x === 0 && t.y === 0);
    const harvesterTile = result.find((t) => t.x === 1 && t.y === 0);

    // Crop is reset to 0 after being harvested
    expect(cropTile?.crop?.growthDays).toBe(0);
    // Storage now contains one Lacquer Root
    expect(harvesterTile?.device?.storage).toEqual([{ name: 'Lacquer Root', stacks: 1 }]);
    // Harvester interval cycle resets
    expect(harvesterTile?.device?.daysSinceLastHarvest).toBe(0);
  });

  it('reharvests the same crop tile multiple times when given enough days', () => {
    // Crop growthDays=70, harvester interval=28. After harvest the crop resets
    // to 0 and matures again in 70 days. Over 280 days we expect 4 harvests,
    // each landing on the first 28-day harvester tick after the crop matures.
    const grid: CropGrid = [
      makeCropTile(0, 0, lacquerRootRef, 0),
      makeHarvesterTile(1, 0, 0),
    ];
    const result = simulateHerbField(grid, 280);

    const harvesterTile = result.find((t) => t.x === 1 && t.y === 0);
    const lacquerStorage = harvesterTile?.device?.storage?.find(
      (i) => i.name === 'Lacquer Root',
    );

    expect(lacquerStorage?.stacks).toBe(4);
  });

  it('applies yieldBoost to each reharvest yield', () => {
    const grid: CropGrid = [
      makeCropTile(0, 0, lacquerRootRef, 0, { yieldBoost: 2 }), // yield = floor(1 * 3) = 3 per harvest
      makeHarvesterTile(1, 0, 0),
    ];
    const result = simulateHerbField(grid, 280);

    const harvesterTile = result.find((t) => t.x === 1 && t.y === 0);
    const lacquerStorage = harvesterTile?.device?.storage?.find(
      (i) => i.name === 'Lacquer Root',
    );

    // 4 harvests * 3 yield each = 12
    expect(lacquerStorage?.stacks).toBe(12);
  });

  it('only harvests crops the harvester can reach (8-adjacent)', () => {
    // Crop two tiles away, out of the harvester adjacency window.
    const grid: CropGrid = [
      makeCropTile(0, 0, lacquerRootRef, 70),
      makeHarvesterTile(2, 0, 27),
    ];
    const result = simulateHerbField(grid, 1);

    const cropTile = result.find((t) => t.x === 0 && t.y === 0);
    const harvesterTile = result.find((t) => t.x === 2 && t.y === 0);

    // Crop continues to grow past maturity but is not harvested
    expect(cropTile?.crop?.growthDays).toBe(71);
    expect(harvesterTile?.device?.storage ?? []).toEqual([]);
  });

  it('increments harvester timer when no adjacent crops are ready', () => {
    const grid: CropGrid = [makeHarvesterTile(0, 0, 0)];
    const result = simulateHerbField(grid, 10);
    const harvesterTile = result.find((t) => t.x === 0 && t.y === 0);
    expect(harvesterTile?.device?.daysSinceLastHarvest).toBe(10);
  });

  it('preserves prior storage when adding new yields', () => {
    const grid: CropGrid = [
      makeCropTile(0, 0, lacquerRootRef, 70),
      makeHarvesterTile(1, 0, 27, [{ name: 'Lacquer Root', stacks: 7 }]),
    ];
    const result = simulateHerbField(grid, 1);

    const harvesterTile = result.find((t) => t.x === 1 && t.y === 0);
    expect(harvesterTile?.device?.storage).toEqual([{ name: 'Lacquer Root', stacks: 8 }]);
  });
});
