import { TechniqueElement, techniqueElements } from '../types/element';
import { AffinityFruitItem } from '../types/item';

/**
 * Given a list of affinity fruits and the player's current affinities, returns
 * how many stacks of each fruit should be consumed to maximise affinity gain
 * without exceeding the fruit's cap, together with the projected affinities
 * after consuming those stacks.
 *
 * Fruits are processed in ascending `max` order so lower-ceiling fruits are
 * consumed first — this prevents their gains from being wasted when higher-cap
 * fruits could push affinities further.
 *
 * The returned count for each fruit is capped at the fruit's available stacks.
 */
export function calcAffinityFruitsNeeded(
  fruits: AffinityFruitItem[],
  playerAffinities: Record<TechniqueElement, number>,
): {
  needed: Map<AffinityFruitItem, number>;
  projectedAffinities: Record<TechniqueElement, number>;
} {
  const sorted = [...fruits].sort((a, b) => a.max - b.max);
  const simAffinities = { ...playerAffinities };
  const needed = new Map<AffinityFruitItem, number>();

  for (const fruit of sorted) {
    let fruitsNeeded = 0;

    for (const element of techniqueElements) {
      const amountPerFruit = fruit.amounts[element];
      if (!amountPerFruit) continue;

      // If the player is already above this fruit's cap, treat their current
      // value as the effective ceiling so affinities are never reduced.
      const cap = Math.max(fruit.max, simAffinities[element]);
      const remaining = cap - simAffinities[element];
      if (remaining <= 0) continue;

      fruitsNeeded = Math.max(fruitsNeeded, Math.ceil(remaining / amountPerFruit));
    }

    const fruitsToUse = Math.min(fruitsNeeded, fruit.stacks);
    needed.set(fruit, fruitsToUse);

    // Advance the simulation by the stacks we'll consume
    for (const element of techniqueElements) {
      const amountPerFruit = fruit.amounts[element];
      if (!amountPerFruit) continue;

      const cap = Math.max(fruit.max, simAffinities[element]);
      simAffinities[element] = Math.min(simAffinities[element] + amountPerFruit * fruitsToUse, cap);
    }
  }

  return { needed, projectedAffinities: simAffinities };
}
