import { describe, it, expect } from 'vitest';
import { getClothingCharisma } from './getClothingCharisma';
import { realms } from '../types/realm';

// getClothingCharisma(realm, mult) = floor(realms.indexOf(realm) * 100 * 1.2 * mult)

describe('getClothingCharisma', () => {
  describe('mundane realm', () => {
    it('returns 0 for mundane regardless of mult (index=0)', () => {
      expect(getClothingCharisma('mundane', 1)).toBe(0);
      expect(getClothingCharisma('mundane', 5)).toBe(0);
    });
  });

  describe('bodyForging realm', () => {
    it('returns floor(120 * mult) for bodyForging (index=1)', () => {
      expect(getClothingCharisma('bodyForging', 1)).toBe(120);
      expect(getClothingCharisma('bodyForging', 0.5)).toBe(60);
      expect(getClothingCharisma('bodyForging', 2)).toBe(240);
    });

    it('floors fractional result', () => {
      // floor(1 * 100 * 1.2 * 0.3) = floor(36) = 36
      expect(getClothingCharisma('bodyForging', 0.3)).toBe(36);
    });
  });

  describe('higher realms scale linearly with realm index', () => {
    it('qiCondensation (index=3) gives floor(360 * mult)', () => {
      expect(getClothingCharisma('qiCondensation', 1)).toBe(360);
      expect(getClothingCharisma('qiCondensation', 0.5)).toBe(180);
    });

    it('coreFormation (index=4) gives floor(480 * mult)', () => {
      expect(getClothingCharisma('coreFormation', 1)).toBe(480);
    });

    it('soulAscension (index=9, last realm) gives floor(1080 * mult)', () => {
      expect(getClothingCharisma('soulAscension', 1)).toBe(1080);
      expect(getClothingCharisma('soulAscension', 2)).toBe(2160);
    });
  });

  describe('mult=0 always returns 0', () => {
    it('returns 0 regardless of realm when mult is 0', () => {
      for (const realm of realms) {
        expect(getClothingCharisma(realm, 0)).toBe(0);
      }
    });
  });

  describe('proportional scaling', () => {
    it('charisma at soulAscension is 9x bodyForging (index ratio)', () => {
      const bodyForging = getClothingCharisma('bodyForging', 1);
      const soulAscension = getClothingCharisma('soulAscension', 1);
      expect(soulAscension).toBe(bodyForging * 9);
    });
  });
});
