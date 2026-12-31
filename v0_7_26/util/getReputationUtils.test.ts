import { describe, it, expect } from 'vitest';
import { getReputationTierName } from './getReputationTierName';
import { getReputationDiscount } from './getReputationDiscount';

// reputationPerTier = 5

describe('getReputationTierName', () => {
  it('returns neutral for 0', () => {
    expect(getReputationTierName(0)).toBe('neutral');
  });

  it('returns neutral just below the friendly threshold', () => {
    expect(getReputationTierName(4)).toBe('neutral');
  });

  it('returns friendly at the friendly threshold (5)', () => {
    expect(getReputationTierName(5)).toBe('friendly');
  });

  it('returns friendly between friendly and respected', () => {
    expect(getReputationTierName(9)).toBe('friendly');
  });

  it('returns respected at the respected threshold (10)', () => {
    expect(getReputationTierName(10)).toBe('respected');
  });

  it('returns respected between respected and honoured', () => {
    expect(getReputationTierName(14)).toBe('respected');
  });

  it('returns honoured at the honoured threshold (15)', () => {
    expect(getReputationTierName(15)).toBe('honoured');
  });

  it('returns honoured between honoured and revered', () => {
    expect(getReputationTierName(19)).toBe('honoured');
  });

  it('returns revered at the revered threshold (20)', () => {
    expect(getReputationTierName(20)).toBe('revered');
  });

  it('returns revered between revered and exalted', () => {
    expect(getReputationTierName(24)).toBe('revered');
  });

  it('returns exalted at the exalted threshold (25)', () => {
    expect(getReputationTierName(25)).toBe('exalted');
  });

  it('returns exalted for any value above the exalted threshold', () => {
    expect(getReputationTierName(100)).toBe('exalted');
  });

  it('returns exalted for exactly the max threshold', () => {
    expect(getReputationTierName(50)).toBe('exalted');
  });

  it('returns neutral for negative reputation', () => {
    expect(getReputationTierName(-1)).toBe('neutral');
  });
});

describe('getReputationDiscount', () => {
  it('returns 0 for 0 reputation', () => {
    expect(getReputationDiscount(0)).toBe(0);
  });

  it('returns 0 for reputation below the first tier', () => {
    expect(getReputationDiscount(4)).toBe(0);
  });

  it('returns 0.05 at one tier (5)', () => {
    expect(getReputationDiscount(5)).toBeCloseTo(0.05);
  });

  it('returns 0.05 between first and second tier', () => {
    expect(getReputationDiscount(9)).toBeCloseTo(0.05);
  });

  it('returns 0.1 at two tiers (10)', () => {
    expect(getReputationDiscount(10)).toBeCloseTo(0.1);
  });

  it('returns 0.15 at three tiers (15)', () => {
    expect(getReputationDiscount(15)).toBeCloseTo(0.15);
  });

  it('returns 0.2 at four tiers (20)', () => {
    expect(getReputationDiscount(20)).toBeCloseTo(0.2);
  });

  it('returns 0.25 at five tiers (25)', () => {
    expect(getReputationDiscount(25)).toBeCloseTo(0.25);
  });

  it('floors partial tiers (e.g. 7 → floor(7/5)*0.05 = 0.05)', () => {
    expect(getReputationDiscount(7)).toBeCloseTo(0.05);
  });

  it('continues scaling beyond the exalted tier for very high reputation', () => {
    // e.g. 50 reputation → floor(50/5)*0.05 = 10*0.05 = 0.5
    expect(getReputationDiscount(50)).toBeCloseTo(0.5);
  });
});
