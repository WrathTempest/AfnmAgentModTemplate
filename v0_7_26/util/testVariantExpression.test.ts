import { describe, expect, it } from 'vitest';
import { testVariantExpression } from './testVariantExpression';

describe('testVariantExpression', () => {
  it('returns parsed+truthy null for empty conditions (catch-all)', () => {
    const result = testVariantExpression('', {});
    expect(result.parsed).toBe(true);
    expect(result.truthy).toBe(null);
    expect(result.missing).toEqual([]);
  });

  it('evaluates numeric literals directly', () => {
    const result = testVariantExpression('42', {});
    expect(result.parsed).toBe(true);
    expect(result.truthy).toBe(true);
    expect(result.value).toBe(42);
  });

  it('reports zero numeric literals as falsy', () => {
    const result = testVariantExpression('0', {});
    expect(result.parsed).toBe(true);
    expect(result.truthy).toBe(false);
    expect(result.value).toBe(0);
  });

  it('evaluates comparison expressions against provided variables', () => {
    const result = testVariantExpression('hp * 100 < maxhp * 30', {
      hp: 20,
      maxhp: 100,
    });
    expect(result.parsed).toBe(true);
    expect(result.truthy).toBe(true);
    expect(result.missing).toEqual([]);
  });

  it('flags unresolved symbols as missing', () => {
    const result = testVariantExpression('hp * 100 < maxhp * 30', {});
    expect(result.parsed).toBe(true);
    expect(result.truthy).toBe(false); // both default to 0
    expect(result.missing).toContain('hp');
    expect(result.missing).toContain('maxhp');
  });

  it('offers "did you mean" suggestions for typos', () => {
    const result = testVariantExpression('mxahep', {
      maxhp: 100,
      maxbarrier: 50,
    });
    expect(result.missing).toContain('mxahep');
    expect(result.suggestions['mxahep']).toContain('maxhp');
  });

  it('captures parse errors cleanly', () => {
    const result = testVariantExpression('hp + ((', {});
    expect(result.parsed).toBe(false);
    expect(result.error).not.toBe(null);
  });

  it('handles boolean and/or operators after rewriting', () => {
    const result = testVariantExpression('hp < 50 && maxhp > 0', {
      hp: 20,
      maxhp: 100,
    });
    expect(result.parsed).toBe(true);
    expect(result.truthy).toBe(true);
  });

  it('handles dot-notation access against provided objects', () => {
    const result = testVariantExpression('target.hp', {
      target: { hp: 5 },
    });
    expect(result.parsed).toBe(true);
    expect(result.value).toBe(5);
  });

  it('reports both base and property of dot-access when object is missing', () => {
    const result = testVariantExpression('missing.prop', {});
    expect(result.missing).toContain('missing');
    expect(result.missing).toContain('prop');
  });
});
