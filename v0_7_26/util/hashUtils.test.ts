import { describe, it, expect } from 'vitest';
import { TextStep } from '../types/event';
import { hashDialogueText, hashEventContent, shortHash } from './hashUtils';

describe('shortHash', () => {
  it('returns a string of the default length (6)', () => {
    const result = shortHash('hello');
    expect(typeof result).toBe('string');
    expect(result.length).toBe(6);
  });

  it('respects a custom length', () => {
    expect(shortHash('hello', 3).length).toBe(3);
    expect(shortHash('hello', 8).length).toBe(8);
    expect(shortHash('hello', 1).length).toBe(1);
  });

  it('is deterministic — same input always produces the same hash', () => {
    expect(shortHash('test')).toBe(shortHash('test'));
    expect(shortHash('cultivation', 8)).toBe(shortHash('cultivation', 8));
  });

  it('produces different hashes for different inputs', () => {
    expect(shortHash('hello')).not.toBe(shortHash('world'));
    expect(shortHash('abc')).not.toBe(shortHash('cba'));
  });

  it('handles empty string input without throwing', () => {
    const result = shortHash('');
    expect(typeof result).toBe('string');
    expect(result.length).toBe(6);
  });

  it('returns only lowercase base-36 characters and digits', () => {
    for (let i = 0; i < 20; i++) {
      const h = shortHash(`input-${i}`);
      expect(h).toMatch(/^[0-9a-z]+$/);
    }
  });
});

describe('hashEventContent', () => {
  it('returns a string of length 8', () => {
    const steps: TextStep[] = [{ kind: 'text', text: 'hello' }];
    expect(hashEventContent(steps).length).toBe(8);
  });

  it('is deterministic for the same steps', () => {
    const steps: TextStep[] = [{ kind: 'text', text: 'same content' }];
    expect(hashEventContent(steps)).toBe(hashEventContent(steps));
  });

  it('produces different hashes for different step structures', () => {
    const a = hashEventContent([{ kind: 'text', text: 'version 1' } as TextStep]);
    const b = hashEventContent([{ kind: 'text', text: 'version 2' } as TextStep]);
    expect(a).not.toBe(b);
  });

  it('handles empty step array', () => {
    const result = hashEventContent([]);
    expect(typeof result).toBe('string');
    expect(result.length).toBe(8);
  });
});

describe('hashDialogueText', () => {
  it('returns a string of length 6', () => {
    expect(hashDialogueText('hello').length).toBe(6);
  });

  it('is deterministic', () => {
    expect(hashDialogueText('greeting')).toBe(hashDialogueText('greeting'));
    expect(hashDialogueText('greeting', 'NPC')).toBe(hashDialogueText('greeting', 'NPC'));
  });

  it('produces different hashes when character is included vs excluded', () => {
    const withChar = hashDialogueText('hello', 'Elder');
    const withoutChar = hashDialogueText('hello');
    expect(withChar).not.toBe(withoutChar);
  });

  it('produces different hashes for different characters with the same text', () => {
    const charA = hashDialogueText('hello', 'Elder');
    const charB = hashDialogueText('hello', 'Guard');
    expect(charA).not.toBe(charB);
  });

  it('produces different hashes for different dialogue text', () => {
    expect(hashDialogueText('hello')).not.toBe(hashDialogueText('goodbye'));
  });
});
