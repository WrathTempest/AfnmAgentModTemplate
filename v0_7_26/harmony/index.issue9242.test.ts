import { describe, expect, it } from 'vitest';
import { inscriptionHarmony } from './inscription';
import { getUnlockedHarmonies, harmonyConfigs } from './index';

it('registers Inscribed Patterns when its module is imported first', () => {
  expect(harmonyConfigs.inscription).toBe(inscriptionHarmony);
});

describe('getUnlockedHarmonies formless fallback (#9242)', () => {
  it('falls back to Formless Way when no harmonies are unlocked', () => {
    expect(getUnlockedHarmonies({})).toEqual(['formless']);
  });

  it('still falls back when only irrelevant flags are set', () => {
    expect(
      getUnlockedHarmonies({
        someOtherFlag: 1,
        anotherFlag: 2,
      }),
    ).toEqual(['formless']);
  });
});
