import type { Technique } from '../../../types/technique';
import type { TechniqueVfxSelection } from './techniqueVfx';

export type PresentationPriority = 0 | 1 | 2 | 3;

/** Retention is independent of effect size and whether a buff needs a separate cast. */
export function presentationPriority(
  technique: Technique | undefined,
  selections: readonly TechniqueVfxSelection[],
): PresentationPriority {
  if (
    technique?.vfxPriority === 'signature' ||
    selections.some((selection) => selection.definition.priority === 'signature')
  )
    return 0;
  if (
    technique?.vfxPriority === 'featured' ||
    (technique?.dropletCost ?? 0) > 0 ||
    (technique?.stanceRestriction === 'finisher' &&
      technique.effects.some((effect) => effect.kind === 'damage')) ||
    selections.some((selection) => selection.definition.priority === 'featured')
  )
    return 1;
  return selections.length ? 2 : 3;
}
