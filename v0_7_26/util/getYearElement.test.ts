import { describe, expect, it } from 'vitest';
import { getYearElement } from './getYearElement';

// yearMap: 0='blood', 1='blossom', 2='fist', 3='cloud', 4='weapon', 5='celestial'
// currentYear = (year - 1066) % 6

describe('getYearElement', () => {
  it('wraps years before the cycle begins', () => {
    expect(getYearElement(1065)).toBe('celestial');
    expect(getYearElement(1060)).toBe('blood');
  });

  it('year 1066 (offset 0): blood', () => {
    expect(getYearElement(1066)).toBe('blood');
  });

  it('year 1067 (offset 1): blossom', () => {
    expect(getYearElement(1067)).toBe('blossom');
  });

  it('year 1068 (offset 2): fist', () => {
    expect(getYearElement(1068)).toBe('fist');
  });

  it('year 1069 (offset 3): cloud', () => {
    expect(getYearElement(1069)).toBe('cloud');
  });

  it('year 1070 (offset 4): weapon', () => {
    expect(getYearElement(1070)).toBe('weapon');
  });

  it('year 1071 (offset 5): celestial', () => {
    expect(getYearElement(1071)).toBe('celestial');
  });

  it('year 1072 (offset 6 → 0): wraps back to blood', () => {
    expect(getYearElement(1072)).toBe('blood');
  });

  it('year 1078 (offset 12 → 0): wraps back to blood', () => {
    expect(getYearElement(1078)).toBe('blood');
  });

  it('year 1075 (offset 9 → 3): cloud', () => {
    expect(getYearElement(1075)).toBe('cloud');
  });

  it('large year 2026 (offset 960 → 0): blood', () => {
    expect(getYearElement(2026)).toBe('blood');
  });
});
