import { describe, expect, it, vi } from 'vitest';
import { resolveDropHarmonyAugment } from './harmonyAugment';
import { tidalHarvestCauldronIII } from '../data/items/cauldron/tidalHarvestCauldron';

describe('tide cauldron drop harmony (issue #10471)', () => {
  it('never resolves captivatingCadence for a cauldron', () => {
    const randomSpy = vi.spyOn(Math, 'random');

    try {
      for (let i = 0; i < 50; i++) {
        randomSpy.mockReturnValue(i / 50);
        const augment = resolveDropHarmonyAugment({
          name: tidalHarvestCauldronIII.name,
          dropQuality: 4,
        });
        expect(
          augment?.type,
          `cauldron drop roll #${i} must never be captivatingCadence (issue #10471)`,
        ).not.toBe('captivatingCadence');
      }
    } finally {
      randomSpy.mockRestore();
    }
  });

  it('still resolves a real harmony augment on the tide cauldron drop', () => {
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0);

    try {
      const augment = resolveDropHarmonyAugment({
        name: tidalHarvestCauldronIII.name,
        dropQuality: 4,
      });
      expect(augment).toBeDefined();
      expect(augment?.type).not.toBe('captivatingCadence');
      expect(augment?.quality).toBe(4);
    } finally {
      randomSpy.mockRestore();
    }
  });
});
