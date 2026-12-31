import { describe, expect, it } from 'vitest';
import { getLocationArt } from './getLocationArt';
import type { GameLocation } from '../types/location';

describe('location quest-state artwork', () => {
  const location: Pick<GameLocation, 'image' | 'locationArt' | 'locationArtOverride'> = {
    image: 'background.png',
    locationArt: 'workshop.jpg',
    locationArtOverride: [
      { condition: 'needleFairyDisappearedFlag', image: 'abandoned-workshop.jpg' },
      { condition: 'restored', image: 'restored-workshop.jpg' },
    ],
  };

  it('keeps the workshop intact until the disappearance and changes it afterwards', () => {
    expect(getLocationArt(location, {})).toBe('workshop.jpg');
    expect(getLocationArt(location, { needleFairyDisappearedFlag: 0 })).toBe('workshop.jpg');
    expect(getLocationArt(location, { needleFairyDisappearedFlag: 1 })).toBe(
      'abandoned-workshop.jpg',
    );
  });

  it('uses the last matching state and retains the background fallback', () => {
    expect(getLocationArt(location, { needleFairyDisappearedFlag: 1, restored: 1 })).toBe(
      'restored-workshop.jpg',
    );
    expect(getLocationArt({ image: 'background.png' }, {})).toBe('background.png');
  });
});
