import { describe, expect, it } from 'vitest';
import { getStartingBarrier } from './getStartingBarrier';

describe('getStartingBarrier', () => {
  it('fills the supplied percentage of max barrier', () => {
    expect(getStartingBarrier(30, 10000)).toBe(3000);
    expect(getStartingBarrier(72, 10000)).toBe(7200);
  });
  it('floors the fill so barrier stays a whole number', () => {
    expect(getStartingBarrier(33, 333)).toBe(109);
  });
  it('caps at max barrier', () => {
    expect(getStartingBarrier(102, 10000)).toBe(10000);
    expect(getStartingBarrier(360, 10000)).toBe(10000);
  });
  it('grants nothing for zero percent or zero max barrier', () => {
    expect(getStartingBarrier(0, 10000)).toBe(0);
    expect(getStartingBarrier(30, 0)).toBe(0);
  });
});
