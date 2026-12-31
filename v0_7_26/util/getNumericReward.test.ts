import { describe, it, expect } from 'vitest';
import { getNumericReward } from './getNumericReward';

describe('getNumericReward', () => {
  describe('mundane realm (scaling 0.5)', () => {
    it('Early progress returns floor(base * 0.5)', () => {
      expect(getNumericReward(100, 'mundane', 'Early')).toBe(50);
    });

    it('Middle progress returns floor(base * 0.7)', () => {
      expect(getNumericReward(100, 'mundane', 'Middle')).toBe(70);
    });

    it('Late progress returns floor(base * 0.9)', () => {
      expect(getNumericReward(100, 'mundane', 'Late')).toBe(90);
    });
  });

  describe('bodyForging realm (scaling 1.0)', () => {
    it('Early progress returns floor(base * 1.0)', () => {
      expect(getNumericReward(100, 'bodyForging', 'Early')).toBe(100);
    });

    it('Middle progress returns floor(base * 1.2)', () => {
      expect(getNumericReward(100, 'bodyForging', 'Middle')).toBe(120);
    });

    it('Late progress returns floor(base * 1.4)', () => {
      expect(getNumericReward(100, 'bodyForging', 'Late')).toBe(140);
    });
  });

  describe('meridianOpening realm (scaling 2.5)', () => {
    it('Early progress returns floor(base * 2.5)', () => {
      expect(getNumericReward(100, 'meridianOpening', 'Early')).toBe(250);
    });

    it('Middle progress returns floor(base * 2.7)', () => {
      expect(getNumericReward(100, 'meridianOpening', 'Middle')).toBe(270);
    });

    it('Late progress returns floor(base * 2.9)', () => {
      expect(getNumericReward(100, 'meridianOpening', 'Late')).toBe(290);
    });
  });

  describe('qiCondensation realm (scaling 5.0)', () => {
    it('Early progress', () => {
      expect(getNumericReward(100, 'qiCondensation', 'Early')).toBe(500);
    });

    it('Late progress returns floor(base * 5.4)', () => {
      expect(getNumericReward(100, 'qiCondensation', 'Late')).toBe(540);
    });
  });

  describe('coreFormation realm (scaling 8.5)', () => {
    it('Early progress', () => {
      expect(getNumericReward(100, 'coreFormation', 'Early')).toBe(850);
    });

    it('Late progress returns floor(base * 8.9)', () => {
      expect(getNumericReward(100, 'coreFormation', 'Late')).toBe(890);
    });
  });

  describe('higher realms', () => {
    it('pillarCreation Early (scaling 13.0)', () => {
      expect(getNumericReward(100, 'pillarCreation', 'Early')).toBe(1300);
    });

    it('soulAscension Late (scaling 40.0 + 0.4 = 40.4)', () => {
      expect(getNumericReward(100, 'soulAscension', 'Late')).toBe(4040);
    });
  });

  describe('floor behaviour', () => {
    it('floors fractional results', () => {
      // mundane Early: floor(7 * 0.5) = floor(3.5) = 3
      expect(getNumericReward(7, 'mundane', 'Early')).toBe(3);
    });

    it('handles base=0', () => {
      expect(getNumericReward(0, 'bodyForging', 'Middle')).toBe(0);
    });

    it('handles base=1', () => {
      // mundane Late: floor(1 * 0.9) = 0
      expect(getNumericReward(1, 'mundane', 'Late')).toBe(0);
    });
  });
});
