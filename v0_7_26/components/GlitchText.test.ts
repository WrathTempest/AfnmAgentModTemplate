import { describe, expect, it } from 'vitest';
import { getDifferentGlitchSymbol } from './glitchTextUtils';

describe('glitch text utilities', () => {
  it('always chooses a different symbol', () => {
    expect(getDifferentGlitchSymbol('!', () => 0)).not.toBe('!');
  });
});
