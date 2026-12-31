import { describe, expect, test } from 'vitest';
import { snapEnhanceAmount } from './snapEnhanceAmount';

describe('snapEnhanceAmount (issue #9641)', () => {
  test('+/-1 still add or subtract exactly one', () => {
    expect(snapEnhanceAmount(0, 1)).toBe(1);
    expect(snapEnhanceAmount(1, 1)).toBe(2);
    expect(snapEnhanceAmount(45, -1)).toBe(44);
  });

  test('+/-1 floors at one (the enhance minimum)', () => {
    expect(snapEnhanceAmount(0, -1)).toBe(1);
    expect(snapEnhanceAmount(1, -1)).toBe(1);
  });

  test('+10 from below a multiple snaps up to the next 10', () => {
    expect(snapEnhanceAmount(1, 10)).toBe(10);
    expect(snapEnhanceAmount(5, 10)).toBe(10);
    expect(snapEnhanceAmount(11, 10)).toBe(20);
    expect(snapEnhanceAmount(41, 10)).toBe(50);
    expect(snapEnhanceAmount(99, 10)).toBe(100);
  });

  test('+10 from an existing multiple of 10 advances to the next', () => {
    expect(snapEnhanceAmount(10, 10)).toBe(20);
    expect(snapEnhanceAmount(30, 10)).toBe(40);
    expect(snapEnhanceAmount(100, 10)).toBe(110);
  });

  test('+10 from zero lifts to ten', () => {
    expect(snapEnhanceAmount(0, 10)).toBe(10);
  });

  test('-10 rounds down to the previous 10, clamped to one minimum', () => {
    expect(snapEnhanceAmount(1, -10)).toBe(1);
    expect(snapEnhanceAmount(9, -10)).toBe(1);
    expect(snapEnhanceAmount(11, -10)).toBe(10);
    expect(snapEnhanceAmount(49, -10)).toBe(40);
    expect(snapEnhanceAmount(101, -10)).toBe(100);
  });

  test('-10 from an existing multiple of 10 steps down (clamped to one from 10)', () => {
    expect(snapEnhanceAmount(10, -10)).toBe(1);
    expect(snapEnhanceAmount(50, -10)).toBe(40);
    expect(snapEnhanceAmount(100, -10)).toBe(90);
  });

  test('regression: -10 from 30 moves to 20 instead of getting stuck (issue #9641 follow-up)', () => {
    expect(snapEnhanceAmount(30, -10)).toBe(20);
  });

  test('-10 from zero clamps to one', () => {
    expect(snapEnhanceAmount(0, -10)).toBe(1);
  });

  test('+100 snaps up to the next 100', () => {
    expect(snapEnhanceAmount(0, 100)).toBe(100);
    expect(snapEnhanceAmount(1, 100)).toBe(100);
    expect(snapEnhanceAmount(50, 100)).toBe(100);
    expect(snapEnhanceAmount(101, 100)).toBe(200);
    expect(snapEnhanceAmount(345, 100)).toBe(400);
  });

  test('+100 from an existing multiple of 100 advances to the next', () => {
    expect(snapEnhanceAmount(100, 100)).toBe(200);
    expect(snapEnhanceAmount(500, 100)).toBe(600);
  });

  test('-100 rounds down to the previous 100, clamped to one minimum', () => {
    expect(snapEnhanceAmount(1, -100)).toBe(1);
    expect(snapEnhanceAmount(99, -100)).toBe(1);
    expect(snapEnhanceAmount(101, -100)).toBe(100);
    expect(snapEnhanceAmount(250, -100)).toBe(200);
    expect(snapEnhanceAmount(1000, -100)).toBe(900);
  });

  test('-100 from an existing multiple of 100 steps down (clamped to one from 100)', () => {
    expect(snapEnhanceAmount(100, -100)).toBe(1);
    expect(snapEnhanceAmount(500, -100)).toBe(400);
  });

  test('regression: -100 from a multiple steps down instead of getting stuck', () => {
    expect(snapEnhanceAmount(300, -100)).toBe(200);
  });

  test('-100 from zero clamps to one', () => {
    expect(snapEnhanceAmount(0, -100)).toBe(1);
  });

  test('snap never produces 0 (minimum is one)', () => {
    expect(snapEnhanceAmount(0, -1)).toBe(1);
    expect(snapEnhanceAmount(1, -1)).toBe(1);
    expect(snapEnhanceAmount(1, -10)).toBe(1);
    expect(snapEnhanceAmount(10, -10)).toBe(1);
    expect(snapEnhanceAmount(1, -100)).toBe(1);
    expect(snapEnhanceAmount(100, -100)).toBe(1);
    expect(snapEnhanceAmount(0, -100)).toBe(1);
  });

  test('composing +10 then -1 lands on a round minus one, mirroring the Discord example', () => {
    expect(snapEnhanceAmount(41, 10)).toBe(50);
    expect(snapEnhanceAmount(50, -1)).toBe(49);
  });
});