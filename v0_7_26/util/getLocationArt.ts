import type { GameLocation } from '../types/location';
import { evalExp } from './evalExpNoFloor';

export function getLocationArt(
  location: Pick<GameLocation, 'image' | 'locationArt' | 'locationArtOverride'>,
  flags: Record<string, number>,
): string {
  const overrides = location.locationArtOverride;
  if (overrides) {
    for (let index = overrides.length - 1; index >= 0; index--) {
      if (evalExp(overrides[index].condition, flags)) return overrides[index].image;
    }
  }
  return location.locationArt ?? location.image;
}
