import type { EnemyEntity, StoredStyle } from '../../../types/entity';
import type { KnownTechnique, Technique } from '../../../types/technique';
import type { Realm } from '../../../types/realm';
import { resolveStanceSlots } from '../../../util/resolveStanceSlots';
import { techniqueFromKnown } from '../../../util/techniqueFromKnown';

export function progenitorStyle(
  realm: Realm,
  style: Pick<StoredStyle, 'stances' | 'conditionalCycles'> & {
    techniqueOverrides?: Technique[];
  },
  knownTechniques: KnownTechnique[] = style.stances.flatMap((stance) =>
    stance.techniques.map((name) => ({ name })),
  ),
): Pick<
  EnemyEntity,
  'stances' | 'stanceRotation' | 'rotationOverrides' | 'playerStyleStances' | 'playerStyleCycles'
> {
  return {
    stances: style.stances.map((stance) => ({
      name: stance.name,
      techniques: resolveStanceSlots(stance.techniques, knownTechniques, realm).map(
        (known) =>
          style.techniqueOverrides?.find((technique) => technique.name === known.name) ??
          techniqueFromKnown(known),
      ),
    })),
    stanceRotation: [],
    rotationOverrides: [],
    playerStyleStances: style.stances,
    playerStyleCycles: style.conditionalCycles,
  };
}
