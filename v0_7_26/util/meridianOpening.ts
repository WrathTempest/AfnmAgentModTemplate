import { meridianCleansingNeedle } from '../data/items/breakthrough/meridianOpening';

export const MERIDIAN_NEEDLE_COUNT = 27;

export function getPlacedMeridianNeedleCount(
  meridianOpening: (string | undefined)[] | undefined,
): number {
  return (
    meridianOpening
      ?.slice(0, MERIDIAN_NEEDLE_COUNT)
      .filter((name) => name === meridianCleansingNeedle.name).length ?? 0
  );
}

export const isMeridianOpeningButtonDisabled = (
  meridianOpening: (string | undefined)[] | undefined,
): boolean => getPlacedMeridianNeedleCount(meridianOpening) !== MERIDIAN_NEEDLE_COUNT;
