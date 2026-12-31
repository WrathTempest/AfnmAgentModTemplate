import { describe, it, expect } from 'vitest';
import { parseNpcCondition } from './parseNpcCondition';
import { conditionFromStoredRule } from './storedRuleUtils';
import { ConditionalStoredRule } from '../types/entity';

describe('parseNpcCondition', () => {
  it('parses a simple flag condition and unflags the name', () => {
    const result = parseNpcCondition('Empowered_Blood < 2');
    expect(result).toEqual({ condition: 'Empowered Blood', check: '<', value: 2 });
  });

  it('parses a flag with greater-than', () => {
    const result = parseNpcCondition('Blood_Corruption > 3');
    expect(result).toEqual({ condition: 'Blood Corruption', check: '>', value: 3 });
  });

  it('parses equality check', () => {
    const result = parseNpcCondition('Some_Flag == 1');
    expect(result).toEqual({ condition: 'Some Flag', check: '==', value: 1 });
  });

  it('parses not-equal check', () => {
    const result = parseNpcCondition('Some_Flag != 0');
    expect(result).toEqual({ condition: 'Some Flag', check: '!=', value: 0 });
  });

  it('parses hp/maxhp as Health with percentage conversion', () => {
    const result = parseNpcCondition('hp/maxhp < 0.5');
    expect(result).toEqual({ condition: 'Health', check: '<', value: 50 });
  });

  it('parses toxicity/maxtoxicity as Toxicity', () => {
    const result = parseNpcCondition('toxicity/maxtoxicity > 0.3');
    expect(result).toEqual({ condition: 'Toxicity', check: '>', value: 30 });
  });

  it('parses barrier/maxbarrier as Barrier', () => {
    const result = parseNpcCondition('barrier/maxbarrier < 0.25');
    expect(result).toEqual({ condition: 'Barrier', check: '<', value: 25 });
  });

  it('parses qiDroplets as Qi Droplets', () => {
    const result = parseNpcCondition('qiDroplets > 5');
    expect(result).toEqual({ condition: 'Qi Droplets', check: '>', value: 5 });
  });

  it('parses target.X as Target: X with unflagged name', () => {
    const result = parseNpcCondition('target.Burning_Wounds > 0');
    expect(result).toEqual({ condition: 'Target: Burning Wounds', check: '>', value: 0 });
  });

  it('returns undefined for unparseable strings', () => {
    expect(parseNpcCondition('1')).toBeUndefined();
    expect(parseNpcCondition('')).toBeUndefined();
    expect(parseNpcCondition('just some text')).toBeUndefined();
  });

  it('handles whitespace variations', () => {
    const result = parseNpcCondition('  Empowered_Blood   <   2  ');
    expect(result).toEqual({ condition: 'Empowered Blood', check: '<', value: 2 });
  });

  it('handles decimal values', () => {
    const result = parseNpcCondition('hp/maxhp < 0.75');
    expect(result).toEqual({ condition: 'Health', check: '<', value: 75 });
  });
});

describe('parseNpcCondition round-trip verification', () => {
  const roundTrip = (input: string): string => {
    const parsed = parseNpcCondition(input);
    if (!parsed) throw new Error(`Failed to parse: ${input}`);
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [parsed],
    };
    return conditionFromStoredRule(rule);
  };

  it('round-trips a flag condition', () => {
    expect(roundTrip('Empowered_Blood < 2')).toBe('Empowered_Blood < 2');
  });

  it('round-trips hp/maxhp', () => {
    expect(roundTrip('hp/maxhp < 0.5')).toBe('hp/maxhp < 0.5');
  });

  it('round-trips toxicity/maxtoxicity', () => {
    expect(roundTrip('toxicity/maxtoxicity > 0.3')).toBe('toxicity/maxtoxicity > 0.3');
  });

  it('round-trips barrier/maxbarrier', () => {
    expect(roundTrip('barrier/maxbarrier < 0.25')).toBe('barrier/maxbarrier < 0.25');
  });

  it('round-trips qiDroplets', () => {
    expect(roundTrip('qiDroplets > 5')).toBe('qiDroplets > 5');
  });

  it('round-trips target.X', () => {
    expect(roundTrip('target.Burning_Wounds > 0')).toBe('target.Burning_Wounds > 0');
  });
});
