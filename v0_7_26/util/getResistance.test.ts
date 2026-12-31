import { describe, expect, it } from 'vitest';
import {
  getToxicityDiscount,
  getToxicityMultiplier,
  maxToxicityDiscount,
} from './getResistance';

describe('toxicity resistance discount', () => {
  it('caps positive resistance at a 90% discount', () => {
    expect(getToxicityDiscount(120)).toBe(maxToxicityDiscount);
    expect(getToxicityMultiplier(120)).toBe(0.1);
  });

  it('leaves resistance below the cap unchanged', () => {
    expect(getToxicityDiscount(65)).toBe(65);
    expect(getToxicityMultiplier(65)).toBe(0.35);
  });

  it('preserves toxicity amplification from negative resistance', () => {
    expect(getToxicityDiscount(-20)).toBe(-20);
    expect(getToxicityMultiplier(-20)).toBe(1.2);
  });
});
