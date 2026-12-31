import type { ArenaActor } from './scene';
import { isArenaFighter } from './fighter';

/** Cosmetic inertia only. Never changes combat timing, stats or damage. */
export function arenaWeight(actor: Pick<ArenaActor, 'scale' | 'kind' | 'weightScale'>) {
  const bulk = isArenaFighter({ kind: actor.kind, waiting: false })
    ? Math.max(0, (actor.weightScale ?? actor.scale) - 1)
    : 0;
  return {
    heavy: bulk > 0.35,
    duration: 1 + bulk * 1.6,
    displacement: 1 / (1 + bulk * 2.5),
    lift: 1 / (1 + bulk * 6),
  };
}
