import { AffinityFruitItem } from '../types/item';
import { TechniqueElement, techniqueElements } from '../types/element';
import { calcAffinityFruitsNeeded } from './calcAffinityFruitsNeeded';

export interface ConsumeAffinityFruitsResult {
  newAffinities: Record<TechniqueElement, number>;
  gainedAffinities: Partial<Record<TechniqueElement, number>>;
  fruitsToRemove: { fruit: AffinityFruitItem; stacks: number }[];
}

/**
 * Compute the effect of consuming every applicable affinity fruit in
 * `fruits`. Stops at each fruit's cap (or the player's existing affinity,
 * whichever is higher), so a large stack does not get entirely burned when
 * only a few fruits would carry the player to the cap.
 */
export function computeConsumeAllAffinityFruits(
  fruits: AffinityFruitItem[],
  playerAffinities: Record<TechniqueElement, number>,
): ConsumeAffinityFruitsResult {
  const { needed, projectedAffinities } = calcAffinityFruitsNeeded(fruits, playerAffinities);

  const gainedAffinities: Partial<Record<TechniqueElement, number>> = {};
  for (const element of techniqueElements) {
    const gain = projectedAffinities[element] - playerAffinities[element];
    if (gain > 0) {
      gainedAffinities[element] = gain;
    }
  }

  const fruitsToRemove: { fruit: AffinityFruitItem; stacks: number }[] = [];
  for (const [fruit, stacks] of needed.entries()) {
    if (stacks > 0) {
      fruitsToRemove.push({ fruit, stacks });
    }
  }

  return {
    newAffinities: projectedAffinities,
    gainedAffinities,
    fruitsToRemove,
  };
}
