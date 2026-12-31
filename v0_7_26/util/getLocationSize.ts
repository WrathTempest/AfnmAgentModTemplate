import type { GameLocation } from '../types/location';

export const locationSizes: Readonly<Record<GameLocation['size'], number>> = {
  large: 375,
  normal: 220,
  small: 130,
  tiny: 70,
};

export function getLocationSize(location: Pick<GameLocation, 'size'>): number {
  return locationSizes[location.size];
}

export function getLocationCenter(
  location: Pick<GameLocation, 'position' | 'size'>,
): { x: number; y: number } {
  const size = getLocationSize(location);
  return {
    x: location.position.x + size / 2,
    y: location.position.y + size / 2,
  };
}
